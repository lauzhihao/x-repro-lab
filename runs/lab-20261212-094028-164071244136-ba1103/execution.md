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
