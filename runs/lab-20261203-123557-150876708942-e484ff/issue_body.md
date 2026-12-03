# Cline开源编程智能体，支持CLI与IDE扩展

- **全局追踪 ID (`run_id`)**: `lab-20261203-123557-150876708942-e484ff`
- **当前终态**: `completed`（实测结论: `repro_with_gotcha`）
- **原帖链接**: https://x.com/KOF97AI/status/2128341150876708942
- **原帖作者**: [@KOF97AI](https://x.com/KOF97AI)
- **原帖标题/主题**: Cline开源编程智能体，支持CLI与IDE扩展
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-03T04:35:21.481Z` -> 结束 `2026-12-03T05:56:50.549Z`（耗时 **81.5 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `cline/cline`（github_repo）
- **提炼验证目标**: Install the Cline CLI (`npm i -g cline`) or build from the cloned `cline/cline` repository, configure an LLM API key or local model endpoint, and verify headless CLI execution on a sample file-editing and bash-command task.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.90 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.30 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.07 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.04 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

# Hands-On Evaluation Plan: `cline/cline`

## Run Metadata
- **Run ID**: `lab-20261203-123557-150876708942-e484ff`
- **Target Repository**: `https://github.com/cline/cline`
- **Target Node**: `ubuntu_rtx5060` (NVIDIA GeForce RTX 5060, 8151 MiB VRAM, Driver `580.159.03`)
- **Final Container Image**: `local/claude-tokyo:ubuntu24` (switched from `node:22-slim` due to GitHub outbound timeouts; isolated with `--gpus all`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, ephemeral `--rm`)
- **Runtime Toolchain**: Node.js `v22.21.1` / npm `10.9.4` installed inside `/work/node22`, Ollama `0.40.19` with `qwen2.5:7b` (`q8_0` KV cache, flash attention) on `localhost:11434`, Cline CLI `3.0.76`, and `@cline/sdk` `0.2.2`.
- **Inference Isolation**: 100% self-contained local open-weights LLM inference inside the disposable container; zero personal API keys or AI login sessions mounted or passed.

## Executed Verification Steps
1. **Disposable Sandbox & Node 22 Setup**: Boot the isolated `local/claude-tokyo:ubuntu24` GPU container and install Node.js `v22.21.1` into `/work/node22`.
2. **Repository Verification**: Fetch `cline/cline` main archive, inspect `LICENSE` (Apache-2.0), verify multi-surface layout (`apps/cli`, `apps/vscode`, `apps/examples/desktop-app`, `sdk`, `docs`), check package metadata (`@cline/cli@3.0.76`, `claude-dev@4.1.28`, `@cline/sdk@0.2.2`), verify live GitHub API stats, and probe `cline.bot` connectivity.
3. **Cline CLI Installation & Unauthenticated Guard Check**: Run `npm i -g cline`, inspect `--help`, `auth --help`, `doctor`, and footprint, and verify unconfigured one-shot execution fails cleanly without hidden free model quota.
4. **Local Ollama Deployment on RTX 5060**: Download Ollama `0.40.19`, decompress `.tar.zst` using Node 22's built-in `zlib.createZstdDecompress()`, start local server on `localhost:11434`, pull and probe open-weights tool-calling models (`qwen3:4b`, `qwen2.5-coder:3b`, `qwen3-nothink`, and final `qwen2.5:7b` with `q8_0` KV cache).
5. **Headless CLI Verification**:
   - Check `cline auth --provider ollama ...` setup behavior vs direct `--provider ollama --model qwen2.5:7b` flags.
   - Test A (`--yolo -v`): Run Cline CLI headless against `/work/sample-project` (`calculator.js` + failing `test.js`) to test real file editing and bash command execution.
   - Test B (`--json --yolo`): Verify NDJSON structured event streaming and schema validity.
   - Test C (`history`): Inspect isolated `--data-dir` session storage and `cline history` behavior.
6. **`@cline/sdk` Programmatic Verification**: Install `@cline/sdk` in `/work/sdk-test`, inspect TypeScript declarations, and execute `verify-sdk.mjs` using `Agent`, `createTool`, and `agent.subscribe()` against local Ollama.
7. **Cleanup & Reporting**: Remove remote container and temporary directory, verify clean removal, and generate `execution.md` and `result.json` passing JSON and privacy checks.

## 三、执行过程与自愈记录

# `cline/cline` 实测执行日志

- **Run ID**: `lab-20261203-123557-150876708942-e484ff`
- **目标节点**: `ubuntu_rtx5060`（NVIDIA GeForce RTX 5060 8151 MiB，驱动 `580.159.03`）
- **隔离原则**: 所有构建、克隆、安装、本地模型推理与测试均在一次性 `--rm` 容器内完成；未向远端容器挂载或传递任何个人 API Key 或本地 AI 登录会话。

---

## 一、环境探测与容器自愈切换

1. 先检查远端节点 GPU 与可用镜像，并验证 GitHub API 仓库实时数据与 npm 注册表元数据：

```bash
curl -s https://api.github.com/repos/cline/cline | python3 -c "import sys,json; d=json.load(sys.stdin); print({k:d.get(k) for k in ['full_name','stargazers_count','forks_count','open_issues_count','pushed_at','default_branch']}); print('license:', (d.get('license') or {}).get('spdx_id'))"
```

```text
{'full_name': 'cline/cline', 'stargazers_count': 72039, 'forks_count': 8012, 'open_issues_count': 1831, 'pushed_at': '2026-12-03T02:56:19Z', 'default_branch': 'main'}
license: Apache-2.0
```

2. 最初按计划启动 `node:22-slim`（`--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --gpus all`）：
   - **自愈事件 1**：`apt-get` 默认使用 `/var/cache/apt/archives/partial` 触发 `Permission denied`（受 `--cap-drop=ALL` 限制），通过指定 `/tmp` 可写缓存与列表目录完成 `git`、`curl`、`ca-certificates`、`zstd`、`jq` 安装。
   - **自愈事件 2**：挂载 `/work` 宿主机目录权限在 `--cap-drop=ALL` 下不可写，在远端临时目录执行 `chmod 0777` 后解除。
   - **自愈事件 3（切换基础镜像）**：在 `node:22-slim` 内执行 `git clone --depth 1 https://github.com/cline/cline.git` 长时间停留在 `120K`，改用 `curl` 拉取源码归档也出现 `curl: (28) Connection timed out after 60000 milliseconds`。而在容器内探测项目主页时，也复现了原帖提及的官网连接问题：

```text
curl: (28) Operation timed out after 8001 milliseconds with 0 bytes received
HTTP/1.0 308 Permanent Redirect
curl: (35) Recv failure: Connection reset by peer
```

3. 验证 `local/claude-tokyo:ubuntu24` 可直连 GitHub 与 Node.js 官方分发站（HTTP 200/302/307），遂重建容器为 `local/claude-tokyo:ubuntu24`，并从官方下载安装 Node.js `v22.21.1`（`.tar.gz`，耗时 `51s`）：

```bash
curl -fsSL https://nodejs.org/dist/v22.21.1/node-v22.21.1-linux-x64.tar.gz -o /work/node22.tar.gz
mkdir -p /work/node22
tar -xzf /work/node22.tar.gz --strip-components=1 -C /work/node22
node -v && npm -v
```

```text
v22.21.1
10.9.4
NODE_INSTALL_SECONDS=51
```

---

## 二、仓库源码核验（`cline/cline`）

使用 `curl --http1.1`（自愈解决一次 HTTP/2 传输中断 `curl: (56)`）在 `4s` 内下载并解压 `cline/cline` 主分支源码包（40.2 MB 压缩包，解压后 `86M`），核验 Apache-2.0 协议、目录结构及各端版本号：

```bash
curl -fSL --http1.1 --retry 3 --retry-delay 2 -C - https://github.com/cline/cline/archive/refs/heads/main.tar.gz -o /work/cline-main.tar.gz
mkdir -p /work/cline-repo && tar -xzf /work/cline-main.tar.gz --strip-components=1 -C /work/cline-repo
du -sh /work/cline-repo && head -n 5 /work/cline-repo/LICENSE
ls -d /work/cline-repo/apps/cli /work/cline-repo/apps/vscode /work/cline-repo/apps/examples/desktop-app /work/cline-repo/sdk /work/cline-repo/docs
```

```text
REPO_FETCH_SECONDS=4
86M	/work/cline-repo
                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/
/work/cline-repo/apps/cli
/work/cline-repo/apps/examples/desktop-app
/work/cline-repo/apps/vscode
/work/cline-repo/docs
/work/cline-repo/sdk
```

核验核心包 `package.json`：
- 根工作区：`@cline/packages`（要求 Node `>=22`、Bun `1.4.2`）
- CLI：`@cline/cli` `3.0.76`（`Apache-2.0`，Node `>=22`）
- VS Code 扩展：`claude-dev` `4.1.28`（`Apache-2.0`）
- SDK：`@cline/sdk`、`@cline/core`、`@cline/agents`、`@cline/llms`、`@cline/shared`、`@cline/ui` 均为 `0.2.2`（`Apache-2.0`，Node `>=22`）

---

## 三、全局安装 Cline CLI 与未授权校验

执行 `npm i -g cline` 并检查版本、磁盘体积、`doctor` 输出及未配置 Key 时的默认行为：

```bash
npm i -g cline
cline --version
du -sh /work/node22/lib/node_modules/cline
cline doctor
cline --data-dir /work/cline-unauth --yolo -t 20 "say hi"
```

```text
added 310 packages in 3m
NPM_INSTALL_EXIT=0 INSTALL_SECONDS=204
3.0.76
409M	/work/node22/lib/node_modules/cline
--- cline doctor ---
cli version 3.0.76
core version n/a
hub url none
hub healthy no
--- unauth test ---
error: Unauthorized: Please make sure you're using the latest version of Cline and re-authenticate your Cline account.
UNAUTH_EXIT=1
```

实测证实：Cline 客户端本身开源免费，但默认 `cline` 提供商不带隐藏免费额度，未配置认证或本地模型时直接以退出码 `1` 拒绝执行。

---

## 四、容器内自建本地推理服务（Ollama + RTX 5060）

1. 在无系统级 `zstd` 命令的 `local/claude-tokyo:ubuntu24` 容器内，下载 Ollama `0.40.19`（`1.6G`，耗时 `34s`），利用 Node 22 内置 `zlib.createZstdDecompress()` 管道解压为 `2.5G`（耗时 `7s`），启动本地服务于 `localhost:11434`：

```text
DOWNLOAD_SECONDS=34
EXTRACT_SECONDS=7
Warning: client version is 0.40.19
2.5G	/work/ollama
local service ready on try 2 (HTTP 200)
```

2. 显存与本地模型选型自愈记录：
   - 宿主机 RTX 5060 总显存 `8151 MiB`，测试期间约 `5.3 GiB` 被宿主机外部进程占用，容器可用空闲显存约 `2265–2383 MiB`，导致 4B–7B 模型均为 CPU/GPU 混合分层加载。
   - 最初拉取 `qwen3:4b`（`2.5 GB`，拉取耗时 `137s`）：16K 上下文下仅加载 `9/37` 层到 GPU（`52%/48% CPU/GPU`，单次工具探针 `65.48s`）；调至 8K 上下文后提升至 `31%/69% CPU/GPU`（`21.3 t/s`）。但在 Cline CLI 传入 `--thinking none`（`thinking=off`）时，Ollama `qwen3:4b` 模板仍强制注入思考链并输出数千 token `[thinking]`，两次分别在 `300s` 和 `420s` 超时中止（第 2 轮中止）。
   - 随后尝试拉取非思考模型 `qwen2.5-coder:3b`（`1.9 GB`，拉取耗时 `182s`）：虽未超时，但在 Cline 复杂工具提示下输出 Markdown 围栏 JSON 文本而非原生 `<tool_call>`，并陷入 `submit_and_exit` 重复循环。
   - 尝试通过自定义 Modelfile `qwen3-nothink` 预闭合空思考块，单轮探针 `14.15s` 通过（`eval_count=232`），但接入 Cline 完整 Agent 提示后仍在第 2 轮触发思考链并于 `240s` 超时。
   - 最终拉取非思考 7B 工具模型 `qwen2.5:7b`（`4.7 GB`，拉取耗时 `239s`）：期间发现开启 `q4_0` KV 缓存量化会导致 Qwen2.5 输出乱码，自愈切回 `q8_0` KV 缓存后，工具调用探针 `4.26s` 成功返回标准结构化 `tool_calls`（`eval_count=21`）。

```text
PROBE_Q8_SEC= 4.26 eval_count= 21 tool_calls= [{'id': 'call_b0gwfh6c', 'function': {'index': 0, 'name': 'get_weather', 'arguments': {'city': 'Tokyo'}}}] content= ''
NAME          ID              SIZE      PROCESSOR          CONTEXT    RUNNER      UNTIL
qwen2.5:7b    845dbda0ea48    1.7 GB    26%/74% CPU/GPU    8192       llamacpp    4 minutes from now
```

---

## 五、Cline CLI 无头模式实测（Headless）

### 1. 配置本地提供商（实测 Gotcha）

执行快捷配置命令 `cline auth` 对接 Ollama 时报错（要求必须传 API Key）：

```bash
cline auth --data-dir /work/cline-data --provider ollama --modelid qwen2.5:7b --baseurl http://localhost:11434
```

```text
error: auth quick setup requires --apikey <key>
AUTH_EXIT=1
```

绕过方式：无需 `cline auth`，直接在每次运行 `cline` 时传入 `--provider ollama --model qwen2.5:7b` 即可直连本地 `localhost:11434`。

### 2. Test A：无头文件编辑与终端命令执行（`--yolo -v`）

构造示例项目 `/work/sample-project`（`calculator.js` 中 `multiply(a, b)` 故意写成 `return a + b;`，`test.js` 断言 `multiply(6, 7) === 42`），基线执行退出码为 `1`（`AssertionError: 13 !== 42`）。

随后以 `qwen2.5:7b` 执行无头修复与扩展任务（注意若通过脚本管道调用 `cline` 需重定向标准输入为空设备，否则 `cline` 会把后续脚本行当成管道输入读取）：

```bash
cline --data-dir /work/cline-data --cwd /work/sample-project --provider ollama --model qwen2.5:7b --yolo -v -t 240 \
  "Run 'node test.js' to inspect the failing test, fix the bug in calculator.js, add a new exported power(base, exp) function to calculator.js with a corresponding test in test.js, and run 'node test.js' again to verify all tests pass."
```

实测结果：
- Cline CLI 完整驱动了多轮工具链：`run_commands`（执行 `node test.js` 拿到报错）、`read_files`（读取两个文件）、`editor`（写入修改）、再次 `run_commands`。
- **7B 本地模型实测限制**：`qwen2.5:7b` 在调用 `editor` 时将 `read_files` 输出中的行号前缀（如 `16 | function power...`）一并复制进代码正文，导致 `SyntaxError: Unexpected token 'return'`，在 15 轮迭代、`241s` 后触发超时退出（`TEST_A_EXIT=1`），独立验证 `node test.js` 仍失败（`INDEP_TEST_EXIT=1`）。
- 额外补充一次单点修复测试（仅修复 `multiply`），`8s` 后返回 `error: Model returned empty response`（`FOCUSED_EDIT_EXIT=1`）。

### 3. Test B：结构化 NDJSON 流式输出（`--json --yolo`）

恢复干净的 `calculator.js` 后，运行只读任务验证 `--json` 输出通道：

```bash
cline --data-dir /work/cline-data --cwd /work/sample-project --provider ollama --model qwen2.5:7b --json --yolo -t 90 \
  "Read /work/sample-project/calculator.js and list its exported function names only. Do not edit any files." > /work/json-clean.ndjson
```

```text
CLEAN_JSON_EXIT=0 CLEAN_JSON_SECONDS=39
CLEAN_NDJSON_LINES: 195
CLEAN_EVENT_TYPES: {'agent_event': 194, 'run_result': 1} BAD_LINES: 0
TAIL: {"ts":"2026-12-03T05:53:53.177Z","type":"agent_event","event":{"type":"done","reason":"completed","text":"Submission recorded (verified): Read and verified the content of calculator.js. The functions add, subtract, and multiply are correctly defined and export
TAIL: {"ts":"2026-12-03T05:53:53.181Z","type":"run_result","finishReason":"completed","iterations":3,"usage":{"inputTokens":8689,"outputTokens":369,"cacheReadTokens":0,"cacheWriteTokens":0,"totalCost":0}
```

共输出 `195` 行 NDJSON，逐行 JSON 解析 `0` 报错，`3` 轮迭代耗时 `39s` 正常完成（输入 `8,689` / 输出 `369` tokens，总花费 `$0`）。

### 4. Test C：会话历史与状态持久化

检查 `/work/cline-data/sessions/` 目录可见每次会话均已落盘 `.json` 与 `.messages.json` 文件，但执行 `cline --data-dir /work/cline-data history` 仍输出 `No history found.`（退出码 `0`）。

---

## 六、`@cline/sdk` 编程调用实测

1. 在 `/work/sdk-test` 安装 `@cline/sdk`（实测版本 `0.2.2`，耗时 `65s`，安装 308 个依赖包）：

```bash
npm init -y && npm install @cline/sdk
```

2. **文档差异发现**：仓库 `sdk/README.md` 示例写的是构造参数 `onEvent` 与返回值 `result.text`，但检查实际安装的 `@cline/agents/dist/agent-runtime.d.ts` 与 `@cline/shared/dist/agent.d.ts` 后发现，实际 API 为 `agent.subscribe((event) => ...)` 和 `result.outputText`。

3. 编写 `/work/sdk-test/verify-sdk.mjs`，通过 `Agent` 与 `createTool` 注册自定义工具 `compute_project_tag` 并连接本地 Ollama `qwen2.5:7b`：

```bash
node /work/sdk-test/verify-sdk.mjs
```

```json
{
  "elapsedSec": 5.33,
  "toolInvoked": true,
  "receivedInput": {
    "count": 6,
    "name": "cline"
  },
  "status": "completed",
  "iterations": 2,
  "outputText": "The exact returned tag from calling compute_project_tag with the name 'cline' and count 6 is CLINE-42.",
  "usage": {
    "inputTokens": 452,
    "outputTokens": 54,
    "cacheReadTokens": 0,
    "cacheWriteTokens": 0,
    "reasoningTokenCount": 0,
    "totalCost": 0
  },
  "eventCounts": {
    "run-started": 1,
    "message-added": 4,
    "turn-started": 2,
    "tool-call-delta": 1,
    "usage-updated": 2,
    "assistant-message": 2,
    "tool-started": 1,
    "tool-finished": 1,
    "turn-finished": 2,
    "assistant-text-delta": 26,
    "run-finished": 1
  }
}
SDK_RUN_EXIT=0 SDK_WALL_SECONDS=6
```

`@cline/sdk` 仅用 `5.33s`（2 轮迭代、452 输入 / 54 输出 tokens）即完成自定义工具调用与流式事件回调，准确返回 `CLINE-42`。

---

## 七、远端资源清理

测试结束后已删除远端一次性容器与临时工作目录并复核为空：

```text
CONTAINER ID   IMAGE     COMMAND   CREATED   STATUS    PORTS     NAMES
ls: 无法访问 '/tmp/xrl-lab-20261203-123557-150876708942-e484ff': 没有那个文件或目录
```

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261203-123557-150876708942-e484ff/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: Cline 是一个采用 Apache-2.0 协议的多端开源编程智能体平台，将同一套支持文件编辑、终端命令执行和工具调用的智能体内核同时提供为 VS Code/JetBrains 插件、桌面应用、CLI 命令行和 TypeScript SDK。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 实测核验了 cline/cline 仓库结构、Apache-2.0 协议、72,039 star 与 cline.bot 偶发连接重置现象，并完成了 cline@3.0.76 CLI、@cline/sdk@0.2.2 与自建本地 Ollama 推理的端到端测试。未配置 Key 时 Cline CLI 默认快速失败（退出码 1），接入本地 qwen2.5:7b 后，--json 无头只读任务在 39 秒内完成（195 行合法 NDJSON），@cline/sdk 自定义工具调用在 5.33 秒内完成；但在端到端无头代码编辑任务中暴露出 cline auth 对 Ollama 仍强制要求 --apikey、本地 7B 模型易把行号前缀写入编辑器以及 SDK README 与 0.2.2 实际 API 存在命名差异等实战坑点。

### 实测亮点
- 开源客户端与多端架构属实：仓库包含 apps/cli (3.0.76)、apps/vscode (4.1.28)、apps/examples/desktop-app、sdk (@cline/sdk 0.2.2) 及 docs，全部核心包采用 Apache-2.0 许可且明确要求 Node >= 22。
- 费用口径与未授权校验一致：默认 cline 提供商在无凭据时立即以退出码 1 报错退出（Unauthorized），不内置免费模型额度；同时可通过 --provider ollama 原生接口（/api/chat 映射 num_ctx）零成本接入本地开源模型。
- CLI 结构化流式输出与 SDK 编程体验流畅：cline --json 在 39 秒内稳定输出 195 行合法 NDJSON（0 解析错误，含完整 token 用量）；@cline/sdk 自定义工具 createTool + Agent 在 5.33 秒内完成 2 轮调用并准确返回 CLINE-42。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| GitHub Stars / Forks / License | 71,979 stars / 7,982 forks / Apache-2.0 | 72,039 stars / 8,012 forks / Apache-2.0 | Live GitHub API verified on 2026-12-03 |
| Cline CLI Global Install (`npm i -g cline`) | Installable via npm i -g cline | v3.0.76 installed in 204s, 409 MB on disk (310 packages) | Measured inside local/claude-tokyo:ubuntu24 with Node v22.21.1 |
| Unauthenticated CLI Guard Check | Client is free; runtime requires user API key or local model | exit 1 with Unauthorized error on empty --data-dir | Confirms no bundled free inference quota |
| Headless CLI NDJSON (`--json --yolo`) | Headless terminal and JSON streaming mode | exit 0 in 39s, 195 NDJSON lines (0 invalid), 3 iterations, 8689 in / 369 out tokens | Read-only verification on calculator.js using local Ollama qwen2.5:7b |
| Headless CLI File-Edit + Bash (`--yolo -v`) | Edits code and runs bash commands headlessly | 15 iterations in 241s (timed out at 240s, exit 1); invoked run_commands, read_files, editor | Local 7B model copied read_files line-number prefixes ('16 | ') into editor new_text causing SyntaxError; focused retry returned empty response in 8s |
| `@cline/sdk` Install & Custom Tool Run | Programmatic Agent + custom tool SDK via npm install @cline/sdk | v0.2.2 installed in 65s; verify-sdk.mjs exit 0 in 5.33s, 2 iterations, 452 in / 54 out tokens | Custom tool compute_project_tag executed and returned CLINE-42 across 11 streaming event types |
| Local GPU Inference Footprint (RTX 5060) | Supports local inference model endpoints | Ollama 0.40.19 + qwen2.5:7b (q8_0 KV): 4.26s tool probe, 26%/74% CPU/GPU split, 6695/8151 MiB total host VRAM used | Host GPU had ~5.3 GiB occupied externally, leaving ~2.3 GiB free for container layer offload |

### 自愈修复记录
- node:22-slim 容器内 apt-get 因 --cap-drop=ALL 无法写入 /var/cache/apt/archives/partial，且挂载 /work 权限不可写: 将 apt 缓存和列表目录重定向至 /tmp 可写目录完成基础工具安装，并放开临时工作目录写权限 -> 成功诊断，但随后因直连 GitHub 超时决定切换基础镜像
- node:22-slim 容器内 git clone 与 curl 拉取 GitHub 源码均发生 60 秒超时: 将一次性容器切换为具备稳定东京出网通道的 local/claude-tokyo:ubuntu24，从 Node.js 官方下载 v22.21.1 二进制压缩包至 /work/node22，并使用 curl --http1.1 --retry 3 拉取源码归档 -> Node v22.21.1 在 51 秒内就绪，cline/cline 源码在 4 秒内完整下载解压
- local/claude-tokyo:ubuntu24 未预装 zstd，无法直接解压 Ollama 的 .tar.zst 发行包: 使用 Node 22 内置 zlib.createZstdDecompress() 编写流式解压管道配合系统 tar 完成解压 -> 2.5 GB Ollama 0.40.19 在 7 秒内无损解压并正常启动
- qwen3:4b 与 qwen3-nothink 在 8GB 显存受限下仍触发长思考链超时，qwen2.5-coder:3b 陷入工具格式循环，q4_0 KV 缓存导致 Qwen2.5 输出乱码: 停止思考模型并拉取非思考工具模型 qwen2.5:7b，同时将 Ollama KV 缓存类型从 q4_0 恢复为 q8_0 -> qwen2.5:7b 工具调用探针在 4.26 秒内恢复正常结构化输出，--json 与 @cline/sdk 验证全部通过

### 上手提醒 / 踩坑点
- 项目官网 cline.bot 实测确有连接异常：http 访问 8 秒超时，https 返回 308 后触发 Connection reset by peer，安装与集成应以 GitHub 仓库及各子包 README 为准。
- Node.js 版本硬性要求 >= 22：Ubuntu 默认或旧版镜像（如 Node 18）无法满足 @cline/cli@3.0.76 与 @cline/sdk@0.2.2 的 engines.node 约束，且全局安装 Cline CLI 会下载约 409 MB 平台二进制与依赖。
- cline auth 快捷配置与本地 Ollama 的 UX 坑点：执行 `cline auth --provider ollama --modelid ... --baseurl ...` 会报错 `error: auth quick setup requires --apikey <key>`，实际需跳过 auth 直接在每次运行命令中传 `--provider ollama --model <id>`；此外脚本管道中调用 `cline` 时若未关闭标准输入，CLI 会将后续脚本内容当作管道输入吞入。
- 本地中小参数模型搭配 Cline 完整系统提示存在明显稳定性门槛：qwen3:4b 在传入 `--thinking none` 时仍被 Ollama 模板触发超长思考链超时；qwen2.5-coder:3b 输出 Markdown JSON 而非结构化工具调用；q4_0 KV 缓存量化会导致 Qwen2.5 输出乱码；即便换用 qwen2.5:7b（q8_0 KV），也因把 read_files 的 `行号 | ` 前缀直接粘贴进 editor 导致语法错误。
- 文档与隔离历史细节差异：`sdk/README.md` 示例中的 `onEvent` 与 `result.text` 在实际 `@cline/sdk@0.2.2` 中对应为 `agent.subscribe(...)` 与 `result.outputText`；CLI 传入 `--data-dir` 虽会在 `sessions/` 落盘会话 JSON，但 `cline --data-dir ... history` 仍返回 `No history found.`。

### 拟引用推文草稿
> 想用开源编程助手又不被订阅绑死，Cline 做齐了插件、CLI 和 SDK，接本地模型 5.33 秒就能跑通工具调用。不过得用 Node 22+，配 Ollama 时 auth 会强索 key，7B 模型改代码还易把行号贴进去报错。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/19
