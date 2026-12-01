# 术力口日系电波动态图形MV生成智能体技能

- **全局追踪 ID (`run_id`)**: `lab-20261201-132419-116450578694-a18d88`
- **当前终态**: `completed`（实测结论: `repro_with_gotcha`）
- **原帖链接**: https://x.com/yygqdkqk/status/2127631116450578694
- **原帖作者**: [@yygqdkqk](https://x.com/yygqdkqk)
- **原帖标题/主题**: 术力口日系电波动态图形MV生成智能体技能
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-01T05:23:46.952Z` -> 结束 `2026-12-01T05:45:39.886Z`（耗时 **21.9 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `xyong934-gif/vocaloid-denpa-mv-skill`（github_repo）
- **提炼验证目标**: Clone the repository, install the skill, and verify that scripts/analyze_and_splice_audio.js and scripts/render_denpa_mv.js execute locally with Node.js v18+, Headless Chromium, and FFmpeg to process sample audio, generate keyframes, and render a 1080p MV.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.89 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.08 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.06 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.09 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.05 | PASS (NO) |

## 二、执行计划

# Hands-On Evaluation Plan: `xyong934-gif/vocaloid-denpa-mv-skill`

## Target Node & Container Environment
- **Execution Node**: `ubuntu_rtx5060` (NVIDIA GeForce RTX 5060 8GB)
- **Container Image**: `local/claude-tokyo:ubuntu24` (disposable container labeled `xrl.run_id=lab-20261201-132419-116450578694-a18d88`, `--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, mounted at `/work`)
- **Pre-installed / Self-Healed Tools**:
  - Pre-installed in image: Node.js (`v18.19.1`), Google Chrome (`157.0.8103.78`), Python 3, `curl`, `tar`, Noto CJK JP/SC fonts.
  - Self-healing inside disposable `/work`: fetch repository tarball via `curl` (image lacks `git`) and static Linux x86_64 GPL `ffmpeg`/`ffprobe` binary from `BtbN/FFmpeg-Builds` via `curl` + Python `tarfile`/`lzma` (image lacks `ffmpeg` and `xz`).

## Deployment & Verification Steps
1. **Repository & Skill Installation Check**:
   - Download and extract `xyong934-gif/vocaloid-denpa-mv-skill` into `/work/repo`.
   - Copy `skills/vocaloid-denpa-mv` to `/work/installed-skills/vocaloid-denpa-mv`.
   - Verify zero `package.json` / `node_modules` dependencies and inspect file layout.
2. **Audio Analysis & Beat-Locked Splicing (`analyze_and_splice_audio.js`)**:
   - Synthesize deterministic ground-truth stereo 44.1kHz WAV tracks: `song_156bpm.wav` (90.0s, 156.00 BPM, intro hook + verse + chorus drop + outro) and `song_15823bpm.wav` (30.0s, 158.23 BPM).
   - Run full-track BPM/spectrum/waveform analysis (`Test A`) and `158.23 BPM` precision check (`Test B` to verify actual `0.05` BPM step vs claimed `0.01` precision).
   - Run single-cut beat-locked equal-power crossfade splice (`Test C`, `0.00-4.615,27.692-83.077`, 30ms crossfade) outputting `final_audio_60s.wav` and `audio_analysis.json`, then verify duration, sample continuity around splice, and JSON schema.
3. **Browser Engine & Choreography Assembly (`denpa_sprite_engine.js`, `vocaloid_mg_engine.js`, `render.html`)**:
   - Generate a clean 800×800 chibi mascot image (`char_base.png`) on pure white background to exercise `makeCutout` (exterior BFS cutout) and `makeNeonSprite` (neon inversion).
   - Wire `render.html` implementing the HTTP protocol expected by `render_denpa_mv.js` (`/save_keyframes`, `/frames?count=`, `/done`) and choreograph all 14 distinct scenes (S00–S13), 6 typography styles, 9 dual-buffer transitions, micro-impact RGB glitch bursts, global HUD, and adaptive watermark.
4. **Storyboard & Full 1080p Rendering (`render_denpa_mv.js`)**:
   - Render 4×4 16-panel storyboard (`--keyframes` -> `storyboard_16.png`).
   - Render full 60s 1080p MP4 with GPU passthrough (`h264_nvenc` auto-detected on RTX 5060) and verify via `ffprobe` and 4-frame decoded QA image (`qa_encoded_4.png`).
   - Test CPU-only container without GPU passthrough to verify `pickEncoder` auto-detection behavior and `--encoder libx264` 5-second fallback render speed/output.
5. **Visual QA & Cleanup**:
   - Inspect `storyboard_16.png` and `qa_encoded_4.png` locally.
   - Clean up remote `/tmp/xrl-lab-20261201-132419-116450578694-a18d88` and verify no containers remain.

## Expected Observable Behavior
- Zero `npm install` needed; both Node CLI scripts and Headless Chromium canvas engines execute cleanly inside the sandbox.
- `analyze_and_splice_audio.js` produces beat-locked spliced WAV (~59.97s) with zero clipping and full 24-band Goertzel + 64-point waveform JSON.
- `render_denpa_mv.js` renders crisp `1920x1080` storyboard and full 60s `h264_nvenc` MP4, while exposing real-world setup caveats (no starter `render.html` template, BPM step quantization, and CPU-only `h264_nvenc` auto-detect issue when FFmpeg binary advertises `h264_nvenc`).

## 三、执行过程与自愈记录

# 实操评估日志：`xyong934-gif/vocaloid-denpa-mv-skill`

## 1. 评估环境与隔离配置
- **目标节点**：`ubuntu_rtx5060`（NVIDIA GeForce RTX 5060 8GB，宿主机驱动 `580.159.03`）
- **一次性容器**：`local/claude-tokyo:ubuntu24`（已预装 Node.js `v18.19.1`、Google Chrome `157.0.8103.78`、Python 3、`curl`、`tar` 与 Noto CJK 日文/简繁字体）
- **容器安全约束**：`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`，工作目录挂载于 `/work`。

---

## 2. 仓库获取、零依赖校验与环境自愈（Self-Healing）

1. **检查基础工具并确认自愈需求**：容器内缺少 `git`、`ffmpeg`、`xz`，且以非 root 权限运行。
2. **自愈 #1（无 `git`）**：通过 `curl` 下载主分支归档并解压至 `/work/repo`，再按 README 指引将 `skills/vocaloid-denpa-mv` 复制至 `/work/installed-skills/vocaloid-denpa-mv`，确认仓库无任何 `package.json` 或 `node_modules`（纯零 npm 依赖）。
3. **自愈 #2（无 `ffmpeg` / `xz`）**：下载 BtbN 静态 Linux x86_64 GPL 构建包 `ffmpeg-master-latest-linux64-gpl.tar.xz`，利用 Python 内置 `tarfile` + `lzma` 解压出 `/work/bin/ffmpeg` 与 `/work/bin/ffprobe`。

```bash
curl -fsSL https://github.com/xyong934-gif/vocaloid-denpa-mv-skill/archive/refs/heads/main.tar.gz -o /work/repo.tar.gz
mkdir -p /work/repo && tar -xzf /work/repo.tar.gz --strip-components=1 -C /work/repo
cp -r /work/repo/skills/vocaloid-denpa-mv /work/installed-skills/vocaloid-denpa-mv
find /work/repo -name "package.json" -o -name "node_modules"
```

关键实测输出：
```text
missing: git
missing: ffmpeg
missing: xz
Extracted ffmpeg
Extracted ffprobe
ffmpeg version N-129410-g7deb6639f9-20261130 Copyright (c) 2000-2026 the FFmpeg developers
 V....D libx264              libx264 H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10 (codec h264)
 V....D h264_nvenc           NVIDIA NVENC H.264 encoder (codec h264)
```

---

## 3. 音频节奏分析与单刀无痕拼接测试（`analyze_and_splice_audio.js`）

使用 Python 标准库（`wave`、`math`、`struct`）生成两段确定性 44.1kHz 立体声测试音轨：
- `/work/audio/song_156bpm.wav`（`90.00s`，精确 `156.00 BPM`：前 4.615s 轻柔八音盒冷开场，4.615–27.692s 主歌底鼓+方波旋律，27.692–83.077s 高能 Future Bass 副歌，末尾淡出）
- `/work/audio/song_15823bpm.wav`（`30.00s`，精确 `158.23 BPM`，用于验证宣称的 `0.01 BPM` 检测精度）

执行三组测试：

```bash
# Test A: 90s 全曲分析
time node /work/installed-skills/vocaloid-denpa-mv/scripts/analyze_and_splice_audio.js \
  --ffmpeg /work/bin/ffmpeg --input /work/audio/song_156bpm.wav \
  --out-json /work/audio/analysis_full.json --fps 30

# Test B: 158.23 BPM 精度验证
node /work/installed-skills/vocaloid-denpa-mv/scripts/analyze_and_splice_audio.js \
  --ffmpeg /work/bin/ffmpeg --input /work/audio/song_15823bpm.wav \
  --out-json /work/audio/analysis_15823.json --fps 30

# Test C: 单刀整拍 30ms 等功率交叉淡化拼接（60s 版）
time node /work/installed-skills/vocaloid-denpa-mv/scripts/analyze_and_splice_audio.js \
  --ffmpeg /work/bin/ffmpeg --input /work/audio/song_156bpm.wav \
  --segments "0.00-4.615,27.692-83.077" --crossfade 0.03 \
  --out-wav /work/project/final_audio_60s.wav \
  --out-json /work/project/audio_analysis.json --fps 30
```

实测结果：
```text
=== Test A: Full-track 156.00 BPM ===
Duration: 90.000s | Frames: 2700 @ 30fps | BPM: 155.85 | 1 Beat: 0.3850s | Phase: 0.3560s
real    0m0.365s

=== Test B: 158.23 BPM precision ===
Duration: 30.000s | Frames: 900 @ 30fps | BPM: 158.20 | 1 Beat: 0.3793s | Phase: 0.3760s

=== Test C: Single-cut 60s equal-power splice ===
Spliced 2 segment(s) with 30ms equal-power crossfade -> /work/project/final_audio_60s.wav (59.970s)
Duration: 59.970s | Frames: 1800 @ 30fps | BPM: 155.85 | 1 Beat: 0.3850s | Phase: 0.3160s
real    0m0.357s

WAV: channels=2, sampwidth=2, rate=44100, frames=2644678, dur=59.9700s, peak=0.6187, splice_max_step=0.0506
JSON: size_MB=0.98, duration=59.97, bpm=155.85, beatSec=0.38499, barSec=1.53994, phase=0.316, fps=30, totalFrames=1800, rms_len=1800, bands_dim=24, wave_dim=64
RMS range=[0.063, 1], Bass range=[0.011, 1], Onset range=[0, 1]
```

**发现**：
- 脚本执行极快（`0.36s` 完成 90s 解码、BPM 搜索、24 频段 Goertzel 频谱、64 点波形与 30ms 等功率拼接），拼接点无爆音/无削波（`peak=0.6187`，接缝处最大单采样阶跃 `0.0506`）。
- 源码中 BPM 遍历步长为 `bpm += 0.05`，因此 `158.23 BPM` 实测被量化为 `158.20 BPM`（`156.00 BPM` 实测 `155.85 BPM`），实际分辨率为 `0.05 BPM` 而非文档宣称的 `0.01 BPM`。

---

## 4. 前端引擎组装、16 格分镜渲染与故障排查（`render_denpa_mv.js`）

1. **组装工程**：复制 `denpa_sprite_engine.js`、`vocaloid_mg_engine.js` 及仓库自带 4 张 `assets/*.png` 至 `/work/project/`；使用无头 Chrome 生成 800×800 纯白底粗黑线萌物基准图 `char_base.png`；依据 `render_denpa_mv.js` 源码中约定的 HTTP 协议（`/save_keyframes`、`/frames?count=`、`/done`）编写 `render.html`，完整串联 14 幕分镜（S00–S13）、6 式动态文字、9 种双缓冲转场、微故障脉冲、全局 HUD 及自适应水印（`@DenpaLabTest`）。
   - **注意点**：仓库未提供 `render.html` / `timeline.js` 示例模板，且 `SKILL.md` 未记录上述 HTTP 帧流协议，必须直接阅读 `render_denpa_mv.js` 源码才能自行对接。
2. **Test 1 — 16 格分镜抽检（`--keyframes`）**：

```bash
time node /work/installed-skills/vocaloid-denpa-mv/scripts/render_denpa_mv.js \
  --workdir /work/project --audio /work/project/final_audio_60s.wav \
  --ffmpeg /work/bin/ffmpeg --keyframes
```

实测输出：
```text
Renderer listening on http://[REDACTED_IP]/?mode=keyframes
Saved storyboard -> /work/project/storyboard_16.png
-rw-r--r-- 1 claude claude 1.6M Dec  1 05:31 /work/project/storyboard_16.png
real    0m0.756s
width=1920
height=1080
```

3. **遇到并定位的三个关键工程问题及自愈过程**：
   - **问题 1（跨容器 `.chrome_prof/SingletonLock` 死锁挂起）**：Test 1 在容器内创建 `/work/project/.chrome_prof/SingletonLock`（指向旧容器主机名）后直接 `chrome.kill()` 未清理。新容器启动 Test 2 时 Chrome 检测到锁属于另一台主机立即退出（`The profile appears to be in use by another Google Chrome process ... on another computer`），但 `render_denpa_mv.js` 过滤了 Chrome stderr 且未监听 `chrome.on('exit')`，导致主进程永久挂起（300 秒后被人工中止）。**自愈**：每次调用 `render_denpa_mv.js` 前执行 `rm -rf /work/project/.chrome_prof`。
   - **问题 2（`ffmpeg-master-latest` 与宿主机驱动 NVENC API 版本不匹配 + `pickEncoder` 盲选）**：`ffmpeg-master-latest` 要求 NVENC API `13.1`（驱动 >= 610.00），而 RTX 5060 宿主机驱动仅提供 `13.0`（`Driver does not support the required nvenc API version. Required: 13.1 Found: 13.0`），`pickEncoder()` 仅凭 `ffmpeg -encoders` 字符串包含 `h264_nvenc` 即盲选，导致 FFmpeg 秒退及 Node 未捕获 `write EPIPE` 崩溃。**自愈 #3**：改用 BtbN `ffmpeg-n8.1-latest-linux64-gpl-8.1.tar.xz`（`n8.1.3`），单秒 `testsrc` 验证 `h264_nvenc` 在 RTX 5060 上成功（0.34s）。
   - **问题 3（`--pids-limit=256` 下 Chrome + FFmpeg 线程池超限）**：Google Chrome 157 启动后占用约 185 个线程；宿主机核心数较多，FFmpeg 默认按宿主机核心数开辟编码/滤镜线程池（+70 余线程），在 `pids-limit=256` 容器内触发 `Error while opening encoder`（对 `h264_nvenc` 与 `libx264` 均触发）。**自愈 #4**：在 `/work/bin/` 创建 `taskset -c 0-3` 包装脚本 `chrome_cap` 与 `ffmpeg_n81_cap` 限制进程可见 CPU 亲和性，控制总线程数在安全上限内。

---

## 5. 全片 60 秒 1080p NVENC 渲染与 CPU-only 回退测试

1. **Test 2 — 全片 60 秒（1800 帧 @ 30fps）1080p `h264_nvenc` 渲染**：

```bash
rm -rf /work/project/.chrome_prof
time node /work/installed-skills/vocaloid-denpa-mv/scripts/render_denpa_mv.js \
  --workdir /work/project --audio /work/project/final_audio_60s.wav \
  --chrome /work/bin/chrome_cap --ffmpeg /work/bin/ffmpeg_n81_cap \
  --output /work/project/denpa_vocaloid_1080p_final.mp4
```

实测输出与 `ffprobe` 校验：
```text
Rendering 1080p Vocaloid Denpa MV: 1800 frames (59.97s @ 30fps) via h264_nvenc
Renderer listening on http://[REDACTED_IP]/?mode=render&frames=1800
Progress: 150/1800 (8.3%) | 5.8s | 25.8 fps
...
Progress: 1800/1800 (100.0%) | 62.7s | 28.7 fps
All frames streamed! Finalizing MP4...
FFmpeg finished (code 0) in 63.8s -> /work/project/denpa_vocaloid_1080p_final.mp4 (83.54 MB)
real    1m3.894s
codec_name=h264
width=1920
height=1080
pix_fmt=yuv420p
r_frame_rate=30/1
codec_name=aac
sample_rate=44100
channels=2
duration=59.970000
size=87600750
bit_rate=11685942
```

2. **Test 3 — 无 GPU 容器 `pickEncoder` 自动检测复现与 `--encoder libx264` 5 秒对比**：

```bash
# 不传 --encoder（无 GPU 容器）
node /work/installed-skills/vocaloid-denpa-mv/scripts/render_denpa_mv.js \
  --workdir /work/project --audio /work/project/final_audio_60s.wav \
  --chrome /work/bin/chrome_cap --ffmpeg /work/bin/ffmpeg_n81_cap \
  --frames 150 --output /work/project/denpa_test_cpu_auto.mp4

# 显式指定 --encoder libx264（无 GPU 容器，独立容器实例）
time node /work/installed-skills/vocaloid-denpa-mv/scripts/render_denpa_mv.js \
  --workdir /work/project --audio /work/project/final_audio_60s.wav \
  --chrome /work/bin/chrome_cap --ffmpeg /work/bin/ffmpeg_n81_cap \
  --encoder libx264 --frames 150 --output /work/project/denpa_test_5s_x264.mp4
```

实测输出：
- 无 `--encoder` 时在无 GPU Linux 容器下必然触发 `Error: write EPIPE`（退出码 `1`，因静态 FFmpeg 的 `-encoders` 列表始终包含 `h264_nvenc`）；且 Node 崩溃退出时未清理子进程 Chrome（曾遗留孤儿 Chrome 进程）。
- 显式传入 `--encoder libx264` 后 5 秒（150 帧）正常完成：
```text
Rendering 1080p Vocaloid Denpa MV: 150 frames (59.97s @ 30fps) via libx264
Progress: 150/150 (100.0%) | 7.0s | 21.3 fps
FFmpeg finished (code 0) in 8.5s -> /work/project/denpa_test_5s_x264.mp4 (3.03 MB)
real    0m8.559s
duration=5.000000
size=3177724
```

---

## 6. 视觉质检与环境清理

- 从成品 MP4 抽取 `2.0s`、`8.8s`、`19.5s`、`51.0s` 四个代表帧拼接成 `qa_encoded_4.png`，连同 `storyboard_16.png` 下载至本地检查：
  - [storyboard_16.png](file:///tmp/xrl-lab-20261201-132419-116450578694-a18d88/out/screenshots/storyboard_16.png)
  - [qa_encoded_4.png](file:///tmp/xrl-lab-20261201-132419-116450578694-a18d88/out/screenshots/qa_encoded_4.png)
- **视觉检查结论**：
  - `makeCutout` 外边缘 BFS 抠图精准去除了纯白背景，白色角色躯体 100% 不透明；
  - `makeNeonSprite` 自动生成的霓虹反相精灵在暗背景中轮廓清晰、粉腮与蓝耳成功映射为品红与电光青；
  - 日文/中文动态文字（含 `tategaki` 竖排与抖动描边）无缺字乱码，无长时间糊屏；
  - 自适应水印 `@DenpaLabTest` 在浅色底自动呈深色描边、在暗色霓虹与底部电影黑边上自动反白，清晰可读；第 12 幕四爪扒黑边与 Wink 眼位对齐准确，编码成品无花屏或块效应。
- **远端清理**：已删除远端 `/tmp/xrl-lab-20261201-132419-116450578694-a18d88` 并通过 `docker ps -a --filter label=xrl.run_id=lab-20261201-132419-116450578694-a18d88` 确认无残留容器。

### 实测截图

![qa_encoded_4.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261201-132419-116450578694-a18d88/screenshots/qa_encoded_4.png?raw=1)
![storyboard_16.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261201-132419-116450578694-a18d88/screenshots/storyboard_16.png?raw=1)

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261201-132419-116450578694-a18d88/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 一套零 npm 依赖的 Agent Skill 与浏览器 Canvas/FFmpeg 渲染管线，帮助创作者将单张萌物角色图编排成 1080p 高密日系电波（Vocaloid Denpa）动态图形 MV，包含音频节拍检测与单刀无痕拼接、角色自动抠图与霓虹反相、6 种动态文字、9 种双缓冲转场及 16 格分镜抽检。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在远端 RTX 5060 容器环境中完成了仓库零依赖部署、音频节拍分析与单刀 30ms 等功率拼接、800x800 角色自动抠图及全 14 幕 1080p MV 渲染验证。16 格分镜 0.76s 出图，全长 59.97s（1800 帧 @ 30fps）1080p 成片通过 h264_nvenc 在 63.8s 内渲染完成（28.7 fps，83.54 MB），画面锐利且自适应水印与 CJK 字体正常。但实测发现四个明显工程坑：仓库未附带 render.html 模板及帧流协议文档、无 GPU 或驱动不匹配时 pickEncoder 盲选 h264_nvenc 直接 EPIPE 崩溃、Chrome 残留 SingletonLock 跨容器会导致静默挂起，以及 BPM 搜索实际步长为 0.05 而非宣称的 0.01。

### 实测亮点
- 真正零 npm 依赖：Node 端纯靠原生模块与 FFmpeg CLI 运作，90s 音频 BPM 检测及单刀 30ms 等功率拼接均在 0.36s 内完成，接缝平滑无削波（peak=0.6187，最大采样阶跃 0.0506）。
- 浏览器引擎特效完整且高密：外边缘 BFS 抠图完整保留白色躯体，自动霓虹反相、12fps 沸腾线、24 频段频谱、3D 线框隧道、3x3 九宫格、四爪扒黑边 Wink 及自适应水印均在 16 格分镜（0.756s）和解码成品中视觉验证通过。
- 吞吐接近实时：经 CPU 亲和性封装并选用适配驱动的 FFmpeg 8.1 后，RTX 5060 上 1800 帧 1080p 渲染仅耗时 63.8s（28.7 fps），CPU libx264 模式在 5 秒片段上亦达到 21.3 fps。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| npm_dependencies | Zero npm install | 0 package.json / 0 node_modules | Verified across full repository tree. |
| audio_analyze_and_splice_runtime | Fast local CLI analysis + equal-power splice | 0.365s (90s full track) / 0.357s (59.97s single-cut splice) | Outputs 10.58 MB 44.1kHz stereo WAV and 0.98 MB audio_analysis.json (24-band Goertzel + 64-pt waveform). |
| bpm_detection_precision | 0.01 BPM precision | 0.05 BPM quantization step (158.23 BPM -> 158.20 BPM; 156.00 BPM -> 155.85 BPM) | Loop in analyze_and_splice_audio.js increments by 0.05 BPM. |
| storyboard_16_render_time | 16-panel storyboard QA preview (--keyframes) | 0.756s (1920x1080 PNG, 1.6 MB) | Covers all 14 scenes across 59.97s. |
| full_1080p_nvenc_render | 1080p MV export with auto-detected h264_nvenc | 63.8s total (28.7 fps) for 1800 frames / 59.97s -> 83.54 MB MP4 | Verified h264 yuv420p 1920x1080 30fps + AAC 44.1kHz stereo via ffprobe; required FFmpeg n8.1 (NVENC API 13.0) and taskset CPU-affinity wrapper. |
| cpu_libx264_fallback_5s | Cross-platform CPU libx264 fallback | 8.559s (21.3 fps) for 150 frames / 5.00s -> 3.03 MB MP4 | Requires explicit --encoder libx264 on Linux when FFmpeg binary lists h264_nvenc without usable GPU. |

### 自愈修复记录
- Container image lacked git, ffmpeg, and xz while running non-root with dropped capabilities.: Fetched repository archive via curl and extracted static BtbN FFmpeg/FFprobe builds using Python tarfile+lzma into /work/bin. -> Audio CLI and media inspection tools became available inside the disposable sandbox.
- FFmpeg master build required NVENC API 13.1 (driver >= 610.00), failing on RTX 5060 host driver exposing NVENC 13.0.: Fetched BtbN ffmpeg-n8.1-latest build (n8.1.3) which supports NVENC API 13.0. -> h264_nvenc initialized and encoded cleanly on RTX 5060.
- Stale .chrome_prof/SingletonLock from container A caused Chrome to exit immediately in container B while render_denpa_mv.js hung silently.: Cleared /work/project/.chrome_prof prior to each render_denpa_mv.js invocation. -> Headless Chrome launched reliably for all subsequent runs.
- Chrome (~185 threads) plus FFmpeg host-scaled thread pools exceeded container pids-limit=256 and aborted encoder initialization.: Wrapped chrome and ffmpeg binaries with taskset -c 0-3 wrappers in /work/bin. -> Total threads stayed within limit; full 1800-frame NVENC render and 150-frame libx264 render both completed cleanly.

### 上手提醒 / 踩坑点
- 仓库缺少 render.html / timeline.js 脚手架文件，且 SKILL.md 未说明 render_denpa_mv.js 的 HTTP 通信协议（/save_keyframes、/frames?count=、/done），需阅读源码自行编写前端胶水代码。
- render_denpa_mv.js 的 pickEncoder() 仅检查 ffmpeg -encoders 文本是否包含 h264_nvenc，未探测实际硬件可用性或驱动 API 版本；在无 GPU 的 Linux 容器或驱动较旧（如 580 系列搭配要求 NVENC 13.1 的最新版 FFmpeg）时，若不手动指定 --encoder libx264 会直接抛出 write EPIPE 崩溃并遗留孤儿 Chrome 进程。
- render_denpa_mv.js 将 Chrome user-data-dir 固定在工作目录 .chrome_prof 且退出时不清理；跨容器或异常中断后残留的 SingletonLock 会导致 Chrome 立即退出，而脚本过滤了 stderr 且未监听 exit 事件，表现为永久静默挂起。
- 在受限 PID 上限（256）的容器中，Chrome 157 约占 185 个线程，FFmpeg 默认按宿主机总核数创建线程池会突破上限导致编码器初始化失败，需通过 taskset 限制可见核心数。

### 拟引用推文草稿
> 做术力口 MV 安利这套零依赖技能，单张图就能自动抠图卡点出 1080p 电波片。RTX 5060 1分钟片仅63.8s、0.76s出分镜；不过缺 render.html 得自补，无 GPU 记得切 libx264 防崩。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/12
