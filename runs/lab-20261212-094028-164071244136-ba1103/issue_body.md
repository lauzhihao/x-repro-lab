# 立体书纸艺风格网页与三维场景生成Agent技能

- **全局追踪 ID (`run_id`)**: `lab-20261212-094028-164071244136-ba1103`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/ai_fengshou/status/2131560164071244136
- **原帖作者**: [@ai_fengshou](https://x.com/ai_fengshou)
- **原帖标题/主题**: 立体书纸艺风格网页与三维场景生成Agent技能
- **执行节点**: `prompt_cli`
- **SLA 计时**: 决定引用 `2026-12-12T01:39:49.291Z` -> 结束 `2026-12-12T02:00:28.892Z`（耗时 **20.7 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `xikhar/papercraft`（github_repo）
- **提炼验证目标**: Install the xikhar/papercraft skill, invoke it via a compatible agent CLI on a sample prompt to generate a pop-up papercraft web page or three.js scene, and verify that the generated code runs and renders locally.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.87 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.22 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.13 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.08 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

# Execution Plan: `xikhar/papercraft` Hands-On Evaluation (`lab-20261212-094028-164071244136-ba1103`)

## Target & Environment
- **Repository**: `xikhar/papercraft` (MIT License, 4,429 GitHub stars, skill version `0.7.0`)
- **Route**: `prompt_cli` on local macOS (strictly headless CLI; no GUI windows or macOS focus stealing)
- **Tools**: Node `v22.21.1` / `npx`, `git`, `uv` + isolated Python 3.12 virtualenv (`work/.venv` with `playwright`, `numpy`, `pillow`), `ffmpeg`/`ffprobe`, headless Chrome, Claude Code CLI (`2.1.341`) with `codex-cli` (`0.174.0`) fallback
- **Isolation**: Project-scoped `npx skills add` inside `work/skill-install-test` (no global skill install); Python packages isolated in `work/.venv`; screenshots saved to `out/screenshots/`

## Deployment & Verification Steps
1. **Clone & Project-Local Skill Install**:
   - Clone `https://github.com/xikhar/papercraft.git` into `work/papercraft` and record clone time, commit SHA, and file/size summary.
   - Initialize `work/skill-install-test` with `git init`, run `npx --yes skills add xikhar/papercraft --list`, and install locally for `claude-code` (`--agent claude-code -y --copy`), verifying `.claude/skills/papercraft/` contents and `npx --yes skills list`.
2. **Isolated Python Environment & Deterministic Tests**:
   - Create `work/.venv` via `uv venv --python 3.12` and install `playwright`, `numpy`, `pillow`.
   - Run `node tests/unit.mjs` and `work/.venv/bin/python tests/cutouts.py`.
3. **Headless Browser Template, WASD Walk, Reel MP4 & Full `tests/browser.py`**:
   - Run `scripts/capture.py` on `skills/papercraft/assets` (`templates/popup-3d/index.html`) for `overview`, `midrise`, `wasd_walk:hold=KeyW+KeyD,1.5`, and `--size reel "reel_clip:video=3,30,KeyW,3.2" --audio`.
   - Run full `tests/browser.py --keep work/captures/browser-suite` to verify 3D moods (`overview`, `dusk`, `night`), `measure.py` look gates, hero card-clipping check, 2D template, `structures.html`, WebCodecs vs PNG video frames/colour calibration, hero-less film mood/lamps/time-stills, and MP4 audio LUFS/peak levels.
4. **Agent CLI Invocation with Installed `papercraft` Skill**:
   - Run `claude -p --no-session-persistence --permission-mode bypassPermissions` inside `work/skill-install-test` (fallback to `codex exec` if needed) to build an original Three.js pop-up papercraft diorama (`./mars-dome/`: `"a dome on Mars as a paper diorama, with a rover that pops up"`).
5. **Render, Measure & Visually Inspect Generated Scene**:
   - Run `capture.py` (`overview`, `midrise`) and `measure.py` on `./mars-dome/`, copy representative screenshots to `out/screenshots/`, and inspect them visually.
6. **Produce Final Artifacts**:
   - Write `out/execution.md` (in Chinese) and `out/result.json`, validate JSON schema, and verify no sensitive fields or stray processes remain.

## Expected Observable Behavior
- `npx skills add xikhar/papercraft` installs the full `papercraft` skill cleanly into `.claude/skills/papercraft/`.
- `tests/unit.mjs`, `tests/cutouts.py`, and `tests/browser.py` pass with zero page errors and zero hero clipping.
- Both the bundled countryside template (including WASD movement and 9:16 Reel MP4 + audio) and the newly generated Mars dome diorama render with layered cardstock silhouettes, soft coloured shadows, and tilt-shift macro focus.

## 三、执行过程与自愈记录

# `xikhar/papercraft` 动手实测执行记录 (`lab-20261212-094028-164071244136-ba1103`)

## 1. 测试环境与路线说明
- **测试节点与路线**：本地 macOS（`prompt_cli` 无头模式，不启动任何桌面 GUI 窗口）。
- **基础工具链**：Node `v22.21.1`、`npm`/`npx`、`git`、`ffmpeg`/`ffprobe`、本地 Chrome（无头模式）、`uv` + 隔离 Python 3.12 虚拟环境（`work/.venv`）、Claude Code `2.1.341`、Codex CLI `0.174.0`。
- **仓库元信息**：`xikhar/papercraft`，MIT 开源协议，实测 GitHub Star 数为 `4,429`，默认分支 `main`，技能版本 `0.7.0`。

---

## 2. 仓库克隆与 `npx skills add` 安装验证

### 2.1 克隆仓库
```bash
git clone https://github.com/xikhar/papercraft.git /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/papercraft
```
实际输出摘要：
- 耗时：`145.98s`（exit code `0`）
- 最新提交：`30e9aaf`（`papercraft 0.7.0: films and dioramas without a hero, light over time, cutouts and reliefs, felt-piano music, colour-true video with sound, a wider gallery`）
- 仓库体积与文件数：`13M`，工作区共 `47` 个文件（含 5 个自带场景图集、16 张风格参考图、`assets/lib/`、`assets/templates/popup-3d` 与 `popup-2d`、`scripts/` 等）。

### 2.2 项目级 `npx skills add` 安装检查
在独立临时项目 `work/skill-install-test` 中执行：
```bash
cd /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/skill-install-test
git init -q
npx --yes skills add xikhar/papercraft --list
npx --yes skills add xikhar/papercraft --agent claude-code -y --copy
npx --yes skills list
```
实际结果：
- `--list` 成功识别 1 个技能：`papercraft`。
- 安装耗时：`194.22s`（exit code `0`），完整复制 `66` 个文件（总计 `6.3M`）至 `./.claude/skills/papercraft/`（包含 `SKILL.md`、`references/`、`assets/`、`scripts/`）。
- `npx --yes skills list` 输出：`papercraft ./.claude/skills/papercraft (Agents: Claude Code, Source: xikhar/papercraft)`。

---

## 3. 隔离 Python 环境构建与官方单元测试

### 3.1 自愈事件 1：PyPI 镜像切换
默认 PyPI 下载 `playwright==1.66.0`（46.59 MiB）速率降至约 6–20 KB/s（停留在 `7.94 MiB/46.59 MiB`）。取消该下载后改用公共镜像源：
```bash
uv venv --clear --python 3.12 /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/.venv
uv pip install --python /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/.venv/bin/python \
  -i https://pypi.tuna.tsinghua.edu.cn/simple playwright numpy pillow
```
结果：`1.19s` 完成解析并下载 4 个包（`playwright==1.66.0`、`numpy==2.5.5`、`pillow==13.0.0`、`greenlet==3.5.6`），`43ms` 完成安装。

### 3.2 引擎无关单元测试（`tests/unit.mjs`）
```bash
cd /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/papercraft
node tests/unit.mjs
```
实际输出摘要（耗时 `0.46s`，exit code `0`）：
```text
=== 1. paperkit-2d.js === (4 PASS)
=== 2. paper-motion.js === (7 PASS)
=== 3. paper-sound.js === (5 PASS)
=== 4. paper-music.js === (1 PASS)
ALL 17 UNIT TESTS PASSED!
```

### 3.3 抠图拆分测试（`tests/cutouts.py`）
```bash
/tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/.venv/bin/python tests/cutouts.py
```
实际输出摘要（耗时 `12.20s`，exit code `0`）：
- 覆盖洋红（PNG/JPG）、绿、蓝、白底及透明底抠图与去溢色测试，共 `cutouts: 28/28 checks passed`。

---

## 4. 自带 3D/2D 模板、WASD 移动、9:16 视频音频导出与全量浏览器测试

### 4.1 3D 模板（秋天村子）渲染与 WASD 移动实测
```bash
/tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/.venv/bin/python \
  /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/papercraft/skills/papercraft/scripts/capture.py \
  /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/papercraft/skills/papercraft/assets \
  --page templates/popup-3d/index.html \
  --out /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/captures/template-3d \
  overview midrise "wasd_walk:hold=KeyW+KeyD,1.5"
```
实际输出：
```text
[capture&size=1600x900] build 5119 ms, pieces 425, 1005 prints 4319 ms (12.4 Mpx) | frame 1600x900, fovY 26.0, mag 1.00, print x1.00
  hero: no card cuts into another, standing or walking
  -> .../overview.png  (363 standing cards in frame)
  -> .../midrise.png  (359 standing cards in frame)
wasd_walk: hero at [20.19, 0, -4.13]
  -> .../wasd_walk.png  (348 standing cards in frame)
```
视觉核验截图：
- 默认总览：[01-template-3d-overview.png](/tmp/xrl-lab-20261212-094028-164071244136-ba1103/out/screenshots/01-template-3d-overview.png)
- WASD 行走后（角色移动至麦田处 `[20.19, 0, -4.13]`）：[02-template-3d-wasd-walk.png](/tmp/xrl-lab-20261212-094028-164071244136-ba1103/out/screenshots/02-template-3d-wasd-walk.png)

### 4.2 9:16 竖屏 Reel MP4 + 程序化纸声导出实测
```bash
/tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/.venv/bin/python \
  /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/papercraft/skills/papercraft/scripts/capture.py \
  /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/papercraft/skills/papercraft/assets \
  --page templates/popup-3d/index.html --size reel \
  --out /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/captures/template-3d-reel \
  overview "reel_clip:video=3,30,KeyW,3.2" --audio
```
实际输出与 `ffprobe` 校验：
```text
[capture&size=1080x1920] build 7050 ms, pieces 522, 1229 prints 6147 ms (20.5 Mpx) | frame 1080x1920, fovY 34.3, mag 1.33, print x1.33
  -> .../overview.png  (218 standing cards in frame)
reel_clip: 90 frames through WebCodecs (quantizer) in 9.62 s (9 fps); the encoder wrote limited-range bt709 (patches off by 2.0)
  audio paper: peak -37.5 dBFS, rms -60.1 dBFS, <1.5kHz 86.9%, <2.5kHz 99.5%
reel_clip: -> .../reel_clip.mp4  [h264 1080x1920 yuv420p 3.00 s + aac 48000 Hz 2 ch, 6.07 MB]
```
`ffprobe` 确认：`h264` `1080x1920` `yuv420p` `30/1` 精确 `90` 帧，音频 `aac` `48000 Hz` 立体声，总时长 `3.000000`s，文件大小 `6,364,813` 字节。
竖屏构图截图：[04-template-3d-reel-9x16.png](/tmp/xrl-lab-20261212-094028-164071244136-ba1103/out/screenshots/04-template-3d-reel-9x16.png)。

### 4.3 官方全量浏览器端到端套件（`tests/browser.py`）
```bash
/tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/.venv/bin/python -I -B \
  /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/papercraft/tests/browser.py \
  --keep /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/captures/browser-suite
```
实际输出摘要（耗时 `276.77s`，exit code `0`）：
- **3D 模板三时段（day / dusk / night）**：全部通过外观门控（`measure.py`），零页面错误，零主角纸片穿模。黄昏截图：[03-template-3d-dusk.png](/tmp/xrl-lab-20261212-094028-164071244136-ba1103/out/screenshots/03-template-3d-dusk.png)。
- **9:16 竖屏、结构示例页与 2D 模板**：`1080x1920`、`structures.html`、`templates/popup-2d/index.html` 均无报错通过。2D 模板截图：[05-template-2d-overview.png](/tmp/xrl-lab-20261212-094028-164071244136-ba1103/out/screenshots/05-template-2d-overview.png)。
- **WebCodecs 快速路径 vs PNG 无损路径视频色彩校验**：两路均逐帧步进精确，灰阶误差 `1.0`、色彩误差 `2.0`（快速路径）/ `1.0`（PNG 路径），远低于阈值 `(5, 8)`。
- **无主角短片模式与音画混合**：`H.mixMood` 昼夜过渡亮度 `182 -> 48`，夜光窗片亮度 `157 -> 237`，`time=` 静帧与视频帧平均差异仅 `0.85` 级；含配乐混音精准对齐 `-16.0 LUFS`（峰值 `-14.1 dBFS`），`--loop` 模式结尾不淡出（`-18.1 dB` vs 默认淡出 `-30.2 dB`）。
- 汇总：`browser: 34/34 checks passed`。

---

## 5. 真实 Agent CLI 调用技能从零生成火星立体书场景

### 5.1 自愈事件 2：Claude Code CLI 余额不足回退至 Codex CLI
先在 `work/skill-install-test` 调用 `claude -p --no-session-persistence --permission-mode bypassPermissions ...`：
- 结果：`claude rc=1 time=3.52s`，返回 `Failed to authenticate. API Error: 403 Insufficient account balance`。
- 回退方案：使用 `npx --yes skills add /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/papercraft --agent codex -y --copy` 将技能安装到 `./.agents/skills/papercraft`，并调用 Codex CLI：
```bash
codex exec --ephemeral --sandbox workspace-write \
  -C /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/skill-install-test \
  "Use the installed papercraft skill in .agents/skills/papercraft/ ... to build a self-contained three.js pop-up papercraft diorama in ./mars-dome/: 'a dome on Mars as a paper diorama, with a rover that pops up'..."
```
实际输出：
- 耗时：`320.75s`（exit code `0`，消耗 `98,787` tokens）。
- 生成产物：`./mars-dome/index.html`（`56` 行）、`./mars-dome/scene.js`（`423` 行）、复制的 `harness.js` 与 `lib/`（6 个核心模块），纯代码绘制，未使用任何生图模型。

### 5.2 生成场景的无头渲染与 `measure.py` 量化评估
```bash
/tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/.venv/bin/python \
  /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/papercraft/skills/papercraft/scripts/capture.py \
  /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/skill-install-test/mars-dome \
  --page index.html \
  --out /tmp/xrl-lab-20261212-094028-164071244136-ba1103/work/captures/mars-dome \
  overview midrise
```
实际输出（一次成功，零页面报错，耗时 `15.55s`）：
```text
[capture&size=1600x900] build 687 ms, pieces 112, 83 prints 310 ms (1.8 Mpx) | frame 1600x900, fovY 29.0, mag 1.00, print x1.37
  -> .../overview.png  (100 standing cards in frame)
  -> .../midrise.png  (100 standing cards in frame)
```
`measure.py` 量化对比：
- **自带 3D 模板（`template-3d/overview.png`）**：`20 PASS, 0 WARN`（`lumaP50=0.500`、`clipPct=0.00`、`satMean=0.671`、`focusHeight=0.56`、`dofSpread=4.20`、`printDetail=0.079`、`localContrast=0.083`、`barePct=47.2`）。
- **Agent 生成火星穹顶（`mars-dome/overview.png`）**：`17 PASS, 3 WARN`（`lumaP50=0.591`、`clipPct=0.00`、`satMean=0.611`、`focusHeight=0.68`、`dofSpread=3.24`；3 项提示为 `printDetail=0.055 < 0.06`、`localContrast=0.070 < 0.072`、`barePct=72.4 > 58`，反映出火星荒漠背景留白相对村庄模板更多，且单轮生成未做迭代加密）。
- 视觉检查截图：
  - 总览（7 层切片纸艺穹顶、气闸门、折纸太阳能板、六轮漫游车及车辙/螺旋尘埃）：[06-agent-mars-dome-overview.png](/tmp/xrl-lab-20261212-094028-164071244136-ba1103/out/screenshots/06-agent-mars-dome-overview.png)
  - 半折叠状态（`midrise`）：[07-agent-mars-dome-midrise.png](/tmp/xrl-lab-20261212-094028-164071244136-ba1103/out/screenshots/07-agent-mars-dome-midrise.png)

### 实测截图

![01-template-3d-overview.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261212-094028-164071244136-ba1103/screenshots/01-template-3d-overview.png?raw=1)
![02-template-3d-wasd-walk.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261212-094028-164071244136-ba1103/screenshots/02-template-3d-wasd-walk.png?raw=1)
![03-template-3d-dusk.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261212-094028-164071244136-ba1103/screenshots/03-template-3d-dusk.png?raw=1)
![04-template-3d-reel-9x16.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261212-094028-164071244136-ba1103/screenshots/04-template-3d-reel-9x16.png?raw=1)
![05-template-2d-overview.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261212-094028-164071244136-ba1103/screenshots/05-template-2d-overview.png?raw=1)
![06-agent-mars-dome-overview.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261212-094028-164071244136-ba1103/screenshots/06-agent-mars-dome-overview.png?raw=1)
![07-agent-mars-dome-midrise.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261212-094028-164071244136-ba1103/screenshots/07-agent-mars-dome-midrise.png?raw=1)

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261212-094028-164071244136-ba1103/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 这是一个面向 Claude Code、Codex、Cursor 等 Agent 的 MIT 开源技能包，不依赖生图模型即可纯靠代码生成立体书纸艺风格的 Three.js 三维场景、Canvas 2D 网页、交互小游戏及带程序化配乐的 MP4 视频。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 实测通过 npx skills add xikhar/papercraft 可一键将技能完整安装到本地 Agent 目录；自带秋天村庄 3D/2D 模板、WASD 行走控制、9:16 竖屏 MP4 与音频导出在本地无头 Chrome 下全部跑通，官方 17 项单元测试、28 项抠图测试与 34 项端到端浏览器测试均 100% 通过。进一步使用 Codex CLI 真实调用已安装技能从零生成火星穹顶与漫游车立体书场景，首次运行即零报错成功渲染（build 687 ms，112 个部件），measure.py 给出 17/20 项达标。

### 实测亮点
- 官方测试与本地渲染全绿：tests/unit.mjs 17/17（0.46s）、tests/cutouts.py 28/28（12.20s）、tests/browser.py 34/34（276.77s）全部零报错通过。
- 自带 3D 模板开箱表现扎实：1600x900 构建耗时 5119 ms（425 个部件、1005 次程序化贴图绘制、363 张立起纸片），WASD 移动实测可用，9:16 Reel（1080x1920）90 帧 MP4 通过 WebCodecs 9.62s 编码并混入 48kHz 程序化纸声。
- 真实 Agent CLI 单轮生成即可运行：Codex CLI 耗时 320.75s（98,787 tokens）纯代码生成 423 行火星穹顶与六轮漫游车场景，capture.py 首次即以 687 ms 构建并零报错输出 100 张立起纸片。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| GitHub Stars & License | MIT 开源，4400 多星 | 4429 stars, MIT License (commit 30e9aaf, v0.7.0) | Verified via gh repo view |
| npx skills add Install | npx skills add xikhar/papercraft 一行装好 | rc=0 in 194.22s (66 files, 6.3 MB copied to .claude/skills/papercraft) | Tested project-scoped with --agent claude-code -y --copy |
| Unit & Cutout Test Suites | node tests/unit.mjs & python tests/cutouts.py | unit.mjs 17/17 PASS (0.46s); cutouts.py 28/28 PASS (12.20s) | Executed on local Node v22.21.1 and Python 3.12 venv |
| Browser End-to-End Test Suite | tests/browser.py (~3 min) | 34/34 checks PASS in 276.77s | Covers 3D day/dusk/night look gates, 9:16 Reel, 2D template, WebCodecs vs PNG colour accuracy, film H.mixMood, and -16.0 LUFS audio mix |
| 3D Countryside Template (1600x900 & WASD) | 自带秋天村子模板可跑并用 WASD 走动 | build 5119 ms, 425 pieces, 1005 prints, 363 standing cards; measure.py 20/20 PASS; KeyW+KeyD moved hero to [20.19, 0, -4.13] | Zero page errors and zero hero card clipping |
| 9:16 Reel MP4 + Audio Capture | capture.py --size reel 导出竖屏 MP4 与声音 | 1080x1920, 90 frames encoded via WebCodecs in 9.62s (9 fps), 6.07 MB H.264 + 48kHz stereo AAC (3.00s) | Paper sound peak -37.5 dBFS, 86.9% energy below 1.5 kHz |
| Agent CLI Generated Mars Diorama | Agent 调用 skill 纯代码生成定制立体书场景 | Codex CLI 320.75s (98,787 tokens) -> 423-line scene.js; capture.py build 687 ms, 112 pieces, 100 standing cards; measure.py 17 PASS, 3 WARN | 3 warnings reflect open Martian desert ground (barePct 72.4%, printDetail 0.055, localContrast 0.070) in single-shot generation |

### 自愈修复记录
- Default PyPI download of playwright==1.66.0 stalled at ~6-20 KB/s (7.94/46.59 MiB after ~4 min): Cancelled stalled install and re-ran uv pip install against public Tsinghua PyPI mirror (https://pypi.tuna.tsinghua.edu.cn/simple) -> Resolved: installed playwright, numpy, pillow, and greenlet in 1.19s
- claude -p failed with rc=1 (API Error: 403 Insufficient account balance): Installed the cloned papercraft skill for Codex (--agent codex) and invoked codex exec --ephemeral --sandbox workspace-write -> Resolved: Codex CLI completed in 320.75s and generated a valid, error-free Mars dome diorama

### 上手提醒 / 踩坑点
- HTML 模板与生成场景的 importmap 默认从 jsdelivr CDN 加载 three@0.187.0，纯离线浏览器环境无法直接运行，需提前本地化 Three.js。
- 仅在网页中预览无需 Python，但若要使用 capture.py / measure.py 截图、录制 MP4 与质量检查，需额外安装 Python 3 + Playwright + Chrome + numpy + Pillow + ffmpeg。
- Agent 单轮生成（未跑 measure-and-critique 迭代）在空旷题材（如火星荒漠）下容易出现 barePct 偏高（72.4% vs 门限 <=58%），需按技能文档提示补充前景/中景碎石与细节纹理。

### 拟引用推文草稿
> 给看腻渐变圆角的前端：装进 Codex，不用生图模型就能纯代码折出立体书风 3D 场景和视频。自带模板 9.6 秒导出带纸声 MP4，一轮也能生成 100 张纸片的火星漫游车；注意默认走 CDN 拉 Three.js 离线跑不了，空旷地形得补碎石。
> 
> 完整实测数据和踩坑记录放评论区。
