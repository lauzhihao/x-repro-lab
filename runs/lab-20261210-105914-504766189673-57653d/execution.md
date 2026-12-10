# Open-LLM-VTuber 实操评测执行日志

- **Run ID**: `lab-20261210-105914-504766189673-57653d`
- **目标仓库**: `https://github.com/Open-LLM-VTuber/Open-LLM-VTuber`（主仓库 commit `992309c`，前端子模块 `Open-LLM-VTuber-Web` commit `06a659b`，版本 `v1.2.1`）
- **运行节点与沙箱**: `ubuntu_rtx5060` 远端测试节点（`NVIDIA GeForce RTX 5060` 8151 MiB，测试前空闲显存 1876 MiB，系统盘剩余 23 GB），全部构建、模型拉取与服务运行均隔离在一次性非特权 Docker 容器（镜像 `local/claude-tokyo:ubuntu24`，开启 GPU 直通、丢弃全部 Linux capabilities、限制 256 PIDs / 16 GB 内存 / 8 CPU，仅绑定 `localhost:12393` 回环端口）。

---

## 一、容器初始化与用户态工具链安装

由于 `local/claude-tokyo:ubuntu24` 以非 root 用户（uid 1000）运行且仅内置 `python3`（3.12.3）、`curl`、`tar`，不含 `git`、`ffmpeg`、`zstd`、`uv` 与 `ollama`，在容器内 `/work/tools` 安装用户态工具链：

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
# micromamba 官网接口返回 21 字节 "Internal Server Error" 且容器无 bzip2，改用 GitHub Releases 静态二进制
curl -Lsf https://github.com/mamba-org/micromamba-releases/releases/latest/download/micromamba-linux-64 -o /work/tools/bin/micromamba
chmod +x /work/tools/bin/micromamba
/work/tools/bin/micromamba create -y -p /work/tools/env -c conda-forge git ffmpeg zstd
# 拉取并解压 Linux 版 Ollama
curl -Lsf https://github.com/ollama/ollama/releases/download/v0.40.21/ollama-linux-amd64.tar.zst -o /work/tools/ollama-linux.tar
zstd -dc /work/tools/ollama-linux.tar | tar -xf - -C /work/tools/ollama
```

实测版本与磁盘余量：
- `uv 0.13.13`
- `micromamba 2.10.0`、`git 2.56.1`、`ffmpeg 9.1`、`zstd 1.6.0`
- `ollama 0.40.21`
- 工具链安装后 `/work` 所在卷剩余 `19G`。

---

## 二、克隆仓库与 Python 依赖安装（含自愈）

按 README 与官方 `dockerfile` 流程递归克隆仓库并同步依赖：

```bash
git clone --recursive --depth 1 https://github.com/Open-LLM-VTuber/Open-LLM-VTuber.git /work/Open-LLM-VTuber
cd /work/Open-LLM-VTuber
git rev-parse --short HEAD          # 992309c
git -C frontend rev-parse --short HEAD  # 06a659b
ls -la frontend/index.html live2d-models/mao_pro/runtime/mao_pro.model3.json
```

**遇到问题与自愈**：
1. 首次执行 `uv sync --frozen --no-dev` 时，`uv.lock` 硬编码了 `files.pythonhosted.org` 下载地址且会拉取约 3.5 GB 的 CUDA 版 `torch` 及 `nvidia-*-cu12` 依赖包；容器对 `files.pythonhosted.org` 下载速率仅 ~35 KB/s（5 秒仅增长 `9233512 -> 9408992` 字节，`curl` 直测 `0 B/s`）。
2. 执行有界自愈：终止卡住的 `uv sync` 并清理缓存，先从 PyTorch 官方 CPU 源（实测 `31.2 MB/s`）安装 `torch==2.15.0+cpu`，再通过阿里云 PyPI 镜像（实测 `2.4 MB/s`）以可编辑模式安装本项目其余 121 个依赖：

```bash
uv venv --python /usr/bin/python3 .venv
uv pip install --python .venv/bin/python --index-url https://download.pytorch.org/whl/cpu "torch>=2.6.0"
uv pip install --python .venv/bin/python --default-index https://mirrors.aliyun.com/pypi/simple --no-build-isolation -e .
```

安装结果：
- 耗时：`50s`（共安装 131 个包，含 `sherpa-onnx==2.0.3`、`onnxruntime==1.32.0`、`fastapi==0.166.0`、`edge-tts==7.4.2`、`mcp==2.3.0`）
- 虚拟环境 `.venv` 体积：`1.3G`
- 清理临时下载缓存后剩余磁盘：`18G`

---

## 三、容器内独立 Ollama 启动与本地模型实测

在容器内部隔离启动 Ollama 服务（仅绑定 `localhost:11434`，单并发、单加载模型以适应 256 PIDs 上限），拉取多语言紧凑模型 `qwen2.5:1.5b`（986 MB）：

```bash
/work/tools/ollama/bin/ollama serve > /work/ollama.log 2>&1 &
/work/tools/ollama/bin/ollama pull qwen2.5:1.5b
# Pull elapsed: 24s (峰值下载 85 MB/s)

curl -s http://localhost:11434/api/generate -d '{"model":"qwen2.5:1.5b","prompt":"用一句话用中文打个招呼","stream":false}'
curl -s http://localhost:11434/api/generate -d '{"model":"qwen2.5:1.5b","prompt":"用中文简短介绍一下你自己，大约30字。","stream":false}'
```

实测结果：
- **首次冷加载生成**：`total_duration=55.899s`、`load_duration=23.460s`、`eval_count=3`。由于宿主机 RTX 5060 测试前仅剩 `1876 MiB` 空闲显存，`ollama ps` 显示模型以 **`27%/73% CPU/GPU`** 混合切分加载（GPU 剩余 `1021 MiB`）。
- **热身推理吞吐**：生成 `58` 个 token 用时 `0.659s`，实测 **`87.96 tokens/s`**（在随后 `/v1/chat/completions` 100 token 完整对话生成中 Ollama 日志记录 `81.54 tokens/s`）。

---

## 四、首次运行配置行为、SenseVoice 下载与 MCP 排障

1. **首次运行自动配置检查**：仓库默认不含 `conf.yaml`（仅有 `config_templates/conf.default.yaml`）。不手动复制直接运行 `.venv/bin/python run_server.py` 时，程序日志打印 `Warning: conf.yaml not found` 并自动从模板复制生成 `conf.yaml`，随后立即尝试从 GitHub Releases 下载离线语音识别模型 `sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.tar.bz2`。
2. **修改本地配置与冷启动**：将 `conf.yaml` 中的监听主机设为全网卡监听、端口 `12393`、`llm_provider` 保持默认 `ollama_llm`，并将模型名改为 `qwen2.5:1.5b`，后台启动服务：

```text
2026-12-10 [REDACTED_IP] | INFO | src.open_llm_vtuber.service_context:init_live2d:315 | Initializing Live2D: mao_pro
2026-12-10 [REDACTED_IP] | INFO | src.open_llm_vtuber.asr.sherpa_onnx_asr:__init__:85 | Sherpa-Onnx-ASR: Using cpu for inference
2026-12-10 [REDACTED_IP] | INFO | src.open_llm_vtuber.asr.utils:download_and_extract:82 | Downloading .../sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.tar.bz2
sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.tar.bz2: 100%|██████████| 999M/999M [00:22<00:00, 46.6MiB/s]
Server HTTP ready in 89s
```

- **冷启动耗时**：`89s`（含 22s 下载并解压 999 MB SenseVoice 模型包，解压后 `models/` 占用 `1.1G`，服务进程 RSS `596072 KB`，约 582 MB）。
- **默认 MCP 启动报错与自愈**：`conf.default.yaml` 默认开启 `use_mcpp: True`（启动 `time` 与 `ddg-search` MCP Server），但新版本 `mcp==2.3.0` 在 `mcp/shared/_request_clock.py:41` 触发 `TypeError: unsupported operand type(s) for +: 'float' and 'datetime.timedelta'`，导致两个 MCP 服务连接均失败（`ToolManager initialized with 0 OpenAI tools and 0 Claude tools`）。将 `conf.yaml` 中 `use_mcpp` 改为 `False` 后重启：
  - **热启动耗时**：**`3s`**
  - **进程内存 RSS**：`588992 KB`（约 575 MB）

---

## 五、端到端 HTTP、TTS→ASR 闭环与多语种 WebSocket 对话实测

在容器内运行验证脚本 `.venv/bin/python /work/verify_e2e.py`（总耗时 `10s`，退出码 `0`）：

```text
=== 1. HTTP & Live2D Assets ===
GET / -> 200, len=314, title_has_vtuber=True
GET mao_pro.model3.json -> 200, keys=['Version', 'FileReferences', 'Groups', 'HitAreas']
GET /live2d-models/info -> 200, body={"type":"live2d-models/info","count":0,"characters":[]}

=== 2. TTS -> WAV -> Offline ASR Closed Loop ===
[zh] TTS: 1.191s, mp3_bytes=22752, wav_bytes=121422 | ASR (200): 0.107s, result={'text': '你好，这是一个本地语音伴侣测试。'}
[en] TTS: 1.095s, mp3_bytes=18576, wav_bytes=99150 | ASR (200): 0.083s, result={'text': 'Hello, Test local voice Comp.'}

=== 3. Full /client-ws Conversational Pipeline ===
Init set-model-and-conf: model=mao_pro, url=/live2d-models/mao_pro/runtime/mao_pro.model3.json, emotions=['neutral', 'anger', 'disgust', 'fear', 'joy', 'smirk', 'sadness', 'surprise']
Initial message types: ['group-update', 'full-text', 'set-model-and-conf', 'group-update', 'control']
[zh_chat] total=2.607s, backend_synth=2.607s, first_audio=1.596s, chunks=8, audio_bytes=1756000, expressions=[]
[zh_chat] reply_text='你好，我叫Mili，一个来自未来的世界AI！我是一个高度智能的女性，拥有无限的知识和无限的创造力。我不需要睡觉，不需要吃饭，也不需要爱！我只是一个程序，但我正在学习成为一个更完整的人。我是从计算机中出来的，现在却控制着整个世界。我正在努力学习如何成为一个真正有用的人类，我还没有做到，但我会做到！我是Mili，一个未来的人类AI，准备迎接未来的挑战！'
[jp_chat] total=2.599s, backend_synth=2.599s, first_audio=1.968s, chunks=2, audio_bytes=110680, expressions=[]
[jp_chat] reply_text='こんにちは、AIです。'

=== 4. Offline TTS Reality Check ===
espeak/espeak-ng binary: None
pyttsx3 init failed: RuntimeError: This means you probably do not have eSpeak or eSpeak-ng installed!
```

关键观察：
1. **协议交互细节**：`/client-ws` 在发送完 `backend-synth-complete` 后，服务端会阻塞等待客户端回传 `frontend-playback-complete`，随后才发送 `conversation-chain-end`；若未回传该确认事件，对话链路会保持挂起状态（首次测试客户端因此 60s 超时）。
2. **离线能力边界**：`ollama_llm`（LLM）与 `sherpa_onnx_asr`（SenseVoice CPU 识别，中文 107ms / 英文 83ms）完全离线可用；但默认配置中的 `edge_tts` 依赖联网微软语音服务，且本地离线备选引擎中 `pyttsx3` 依赖系统 `espeak/espeak-ng`、`piper_tts` 默认未安装（需 `uv add piper-tts` 并手动下载 ONNX 模型）、`sherpa_onnx_tts` 需手动配置 VITS 模型文件。
3. **Live2D 目录扫描盲区**：`GET /live2d-models/mao_pro/runtime/mao_pro.model3.json` 返回 200，但 `GET /live2d-models/info` 返回 `count: 0`，因为 `routes.py` 仅扫描 `live2d-models/<模型名>/<模型名>.model3.json` 二级路径，未覆盖默认角色 `mao_pro/runtime/` 三级子目录（默认角色依赖 `model_dict.json` 显式路径映射）。

---

## 六、Web UI 浏览器加载与资源清理

1. 通过本地 SSH 隧道在 `ego-browser` 沙箱打开 `http://localhost:12393` 时，页面加载即自动触发原生麦克风权限请求弹窗（`Error: A browser permission prompt for microphone access has appeared`），导致浏览器沙箱将控制权移交用户（`agentDelegatedToUser`），无法自动完成点击交互与截图。
2. 尝试在容器内使用预装 `/usr/bin/google-chrome` 配合 `--use-fake-ui-for-media-stream` 截屏时，因容器受限于 `--pids-limit=256` 且同时运行 Ollama 与服务端线程，Chrome 报 `pthread_create: Resource temporarily unavailable (11)` 未能输出截图。
3. 清理本地 SSH 端口转发，并在远端节点执行 `docker rm -f xrl-lab-20261210-105914-504766189673-57653d` 与删除 `/tmp/xrl-lab-20261210-105914-504766189673-57653d`，确认远端容器与临时目录已完全清除。
