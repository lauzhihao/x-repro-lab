# 立体纸雕风格互动网页与动画生成 Agent 技能包

- **全局追踪 ID (`run_id`)**: `lab-20261210-133419-544782061884-d1db2c`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/dotey/status/2130896544782061884
- **原帖作者**: [@dotey](https://x.com/dotey)
- **原帖标题/主题**: 立体纸雕风格互动网页与动画生成 Agent 技能包
- **执行节点**: `prompt_cli`
- **SLA 计时**: 决定引用 `2026-12-10T05:33:42.244Z` -> 结束 `2026-12-10T05:47:55.856Z`（耗时 **14.2 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `xikhar/papercraft`（github_repo）
- **提炼验证目标**: Install the xikhar/papercraft skill into a local coding agent, prompt it to generate a sample pop-up papercraft three.js scene or web page using the bundled paperkit-2d.js, paperkit-3d.js, and paper-motion.js libraries, and verify that the generated scene renders and exports stills or MP4 clips via capture.py.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.87 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.11 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.11 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.10 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

# Evaluation Plan: `xikhar/papercraft`

## 1. Execution Environment & Tools
- **Mode**: `prompt_cli` / `mac_headless` (strictly local macOS CLI/headless; no GUI windows opened, no remote containers needed, no global home-directory modifications).
- **Local Toolchain**:
  - Node.js `v22.21.1` + `npx` (for `npx skills add` and `tests/unit.mjs`)
  - `uv` with isolated Python 3.12 virtual environment (`/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/.venv`) containing `playwright`, `numpy`, and `pillow`
  - System Google Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`) launched headlessly via Playwright `channel='chrome'`
  - Homebrew `ffmpeg` 9.1 / `ffprobe` (for MP4 encoding, calibration check, frame extraction, and `ebur128` audio LUFS verification)

## 2. Deployment & Test Steps
1. **Skill Installation UX (`npx skills add xikhar/papercraft`)**:
   - Create isolated project folder `/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/install-test`.
   - Run `npx -y skills add xikhar/papercraft --list` and `npx -y skills add xikhar/papercraft -a claude-code --copy -y` (project-scoped, never `-g`).
   - Verify directory layout, file count, and disk footprint.
2. **Repository Clone & Official Test Suites**:
   - Clone `https://github.com/xikhar/papercraft.git` into `/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/papercraft`.
   - Provision isolated Python 3.12 venv via `uv`.
   - Execute `node tests/unit.mjs`, `python -I -B tests/cutouts.py`, and `python -I -B tests/browser.py --keep ...`.
3. **Original Pop-Up Scene Creation, Critique Loop, & Multi-Format Video Export**:
   - Follow `SKILL.md` and the `popup-3d` harness/template conventions to build a coastal lighthouse & harbour town pop-up diorama (`/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/demo-harbour/`) using `paperkit-2d.js`, `paperkit-3d.js`, `paper-motion.js`, `paper-life.js`, `paper-sound.js`, and `paper-music.js`.
   - Run `capture.py` for stills (`overview`, `midrise`, `key`, `mood=dusk`) and `measure.py` for objective look-gate checks (`storybook` and `dusk` profiles).
   - Inspect rendered stills visually and iteratively tune `scene.js`, generating an A/B sheet via `ab_sheet.py` if iterated.
   - Export 9:16 vertical Reel (`1080x1920`, 30fps, 6s, `--audio --verify-frames 5`) and 16:9 1080p (`1920x1080`, 60fps, 4s, `--audio`) MP4 clips, verifying streams/frame counts/color space via `ffprobe` and integrated LUFS via `ffmpeg`.
4. **Artifact Collection**:
   - Save screenshots to `/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/screenshots/`.
   - Write `/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/execution.md` and `/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/result.json`.

## 3. Expected Observable Behavior
- `npx skills add` installs `skills/papercraft/` cleanly into project scope without errors.
- All three upstream test suites pass cleanly in headless Chrome + Node + Python 3.12.
- The original `demo-harbour` scene renders with zero page errors, clears `measure.py` look gates, and exports color-calibrated 30fps 9:16 and 60fps 16:9 MP4 videos with procedural foley + felt-piano audio.

## 三、执行过程与自愈记录

# `xikhar/papercraft` 实战评测执行日志

## 1. 环境检查与基线准备（macOS Headless CLI）
在本地 macOS 无界面环境（`mac_headless`）检查 Node.js、Python、FFmpeg、Git、GitHub CLI 与浏览器依赖：

```bash
which node npx python3 ffmpeg git gh; node -v; python3 --version; ffmpeg -version | head -n 1
ls -la "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```
实际输出：
- Node.js `v22.21.1`、`npx` 可用
- 系统 `/usr/bin/python3` 为 `Python 3.9.6`，且未预装 `playwright`、`numpy`、`Pillow`
- Homebrew `ffmpeg version 9.1`、`git`、`gh` 可用
- 本机已安装 `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`（供 Playwright `channel='chrome'` 无头模式调用）

## 2. 验证 `npx skills add xikhar/papercraft` 安装体验
在隔离目录 `/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/install-test` 测试项目级安装（不使用 `-g`，避免污染用户目录）：

```bash
cd /tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/install-test
npx -y skills add xikhar/papercraft --list
/usr/bin/time -p npx -y skills add xikhar/papercraft -a claude-code --copy -y
find . -maxdepth 4 | sort
du -sh .claude/skills/papercraft && find .claude/skills/papercraft -type f | wc -l
```
实测结果：
- `--list` 正常识别到 `papercraft` 技能包并输出说明。
- `npx -y skills add xikhar/papercraft -a claude-code --copy -y` 退出码 `0`，耗时 **`13.19s`**（user `1.35s`, sys `0.56s`）。
- 完整复制 **66 个文件**至 `.claude/skills/papercraft`（总大小 **`6.3M`**），包含 `SKILL.md`、`references/`、`assets/`（`lib/`、`examples/`、`templates/`、`gallery/`、`lights.json`）与 `scripts/`，同时生成 `skills-lock.json`。

## 3. 克隆仓库、配置 Python 3.12 隔离环境并运行官方测试集
### 3.1 克隆仓库与环境自愈
```bash
cd /tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work
git clone https://github.com/xikhar/papercraft.git papercraft
cd papercraft && git rev-parse HEAD && du -sh .
uv venv --python 3.12 /tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/.venv
uv pip install --python /tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/.venv/bin/python playwright numpy pillow
```
实测结果：
- Commit：`30e9aaff8aa244e2237f3ea8921952dcd2e8cda8`，完整仓库体积 `13M`。
- 在隔离 `.venv` 中安装 `playwright==1.65.3`、`numpy==2.5.5`、`pillow==13.0.0`（解决系统 Python 3.9.6 缺依赖的问题）。

### 3.2 运行三大官方测试套件
```bash
/usr/bin/time -p node tests/unit.mjs
/usr/bin/time -p /tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/.venv/bin/python -I -B tests/cutouts.py
/usr/bin/time -p /tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/.venv/bin/python -I -B tests/browser.py --keep /tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/browser-test-out
```
实测结果（全部退出码 `0`）：
- `tests/unit.mjs`：**17/17 通过**，耗时 **`0.46s`**（覆盖 `paperkit-2d.js`、`paper-motion.js`、`paper-sound.js`、`paper-music.js`）。
- `tests/cutouts.py`：**28/28 通过**，耗时 **`14.98s`**（验证绿/蓝/紫红/JPG/白底抠图去溢色、孔洞保留及透明通道保持）。
- `tests/browser.py`：**34/34 通过**，耗时 **`134.56s`**（覆盖 3D 模板 day/dusk/night 质量门禁与主角卡片不穿模检查、9:16 `1080x1920` 渲染、2D 模板与 `structures.html`、WebCodecs 与 PNG 两条视频路径的色准与步进校准、`H.mixMood` 昼夜切换、发光遮罩、`--audio` `-16.0 LUFS` 混音与 `--loop` 尾音检查）。
- 模板参考截图已保存至 [template-3d-overview.png](file:///tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/screenshots/template-3d-overview.png)。

## 4. 按 Skill 规范从零构建原创海港灯塔立体书场景与验收迭代
遵循 `SKILL.md` 与 `popup-3d` 架构，在 [demo-harbour/](file:///tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/demo-harbour/) 复制 `lib/`、`lights.json`、`harness.js`，编写原创 [index.html](file:///tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/demo-harbour/index.html) 与 [scene.js](file:///tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/demo-harbour/scene.js)，打造 **海岸灯塔与海港小镇立体书微缩世界**：
- **核心结构**：八角条纹灯塔（`prismFold` + 发光灯室 `crossCard` + 锥形塔顶）、5 座港湾木屋（`boxFold` + 百叶窗 + 发光窗格 + 烟囱）、开放式木桩码头（`platform` + 镂空栈桥桩基）、海湾帆船、交叉松树（`crossCard`）、层叠海岬山丘（`layeredCard`）与海滨礁石/灌木/木桶群组。
- **动态与配乐**：`autoOpen: false` + `H.cue` / `H.fold` 分层折起编排，`glideSchedule` + `polarCameraPos`（经 `checkContinuity` 校验零跳变），`createLife` 生成海鸥群、烟囱螺旋纸烟、海风花瓣与云影，配合 64 bpm 海岸毡音钢琴配乐（`renderScoreOffline`）与温暖纸张翻折声效（`FLAP_PRESETS.warm`）。

### 4.1 初版（v1）抓取与 `measure.py` 评测
首次运行发现海船摇晃回调误写了 `b.handle.hinge.p` 导致 `PAGE ERROR`，修正为 `b.handle.p` 后完成首轮抓帧与指标评测：

```bash
$VENV_PY -I -B "$PC_DIR/skills/papercraft/scripts/capture.py" "$DEMO" overview midrise key mood=dusk
$VENV_PY -I -B "$PC_DIR/skills/papercraft/scripts/measure.py" "$DEMO/frames/overview.png" --json "$DEMO/measure_v1.json"
$VENV_PY -I -B "$PC_DIR/skills/papercraft/scripts/measure.py" "$DEMO/frames/mood-dusk.png" --profile dusk
```
v1 关键输出：
- 构建耗时：`1922 ms`，`126` 组构件、`356` 张贴图绘制（`1609 ms`, `6.2 Mpx`），画面内立起卡片 **`175`** 张。
- `measure.py`（`overview.png`）：**16 PASS, 4 WARN**（`warmthLR=-0.108`, `printDetail=0.048`, `localContrast=0.068`, `barePct=62.2`）。
- 视觉检查 v1 发现 4 个可改进点：① 灯塔塔尖略微顶出 16:9 画框上沿；② 码头正立面是实心木块而非镂空桩基；③ 小屋墙面与前景广场留白偏多、第三阶暗部对比不足；④ `midrise`（`0.8s`）时尚未触发小镇与灯塔展开。

### 4.2 调优迭代（v2）与 `ab_sheet.py` 对比图验证
针对上述问题对 `scene.js` 进行调优（降低塔身高度保留顶部留白、改写开放式拱形桩基码头、增加小屋角石与百叶窗、提高各印刷层暗部对比与海港前景群组密度、并将展开 cue 提前至 `0.15s..0.72s`），重跑抓帧与 `ab_sheet.py`：

```bash
$VENV_PY -I -B "$PC_DIR/skills/papercraft/scripts/capture.py" "$DEMO" overview midrise key mood=dusk
$VENV_PY -I -B "$PC_DIR/skills/papercraft/scripts/measure.py" "$DEMO/frames/overview.png" --json "$DEMO/measure_v2.json"
$VENV_PY -I -B "$PC_DIR/skills/papercraft/scripts/measure.py" "$DEMO/frames/mood-dusk.png" --profile dusk
$VENV_PY -I -B "$PC_DIR/skills/papercraft/scripts/ab_sheet.py" "$DEMO/frames/overview_v1.png" "$DEMO/frames/overview.png" --out "$DEMO/frames/ab_sheet.png" --reveal --crop 0.2,0.05,0.22,0.4 --crop 0.35,0.52,0.28,0.32
```
v2 实测结果：
- 构建耗时：`2233 ms`，`150` 组构件、`407` 张贴图绘制（`1907 ms`, `6.6 Mpx`），画面内立起卡片 **`199`** 张，抓帧 4 张共耗时 **`17.09s`**。
- `measure.py`（`overview.png`）：**19 PASS, 1 WARN** —— `printDetail` 由 `0.048` 升至 **`0.063`**（PASS），`localContrast` 由 `0.068` 升至 **`0.077`**（PASS），`barePct` 由 `62.2%` 降至 **`57.8%`**（PASS），`toothRms=0.0153`、`clipPct=0.00%`、`focusHeight=0.75`、`peakBlur=1.17`；唯一 WARN 为 `warmthLR=-0.117`（因海湾蓝绿海水位于画面左侧 1/3，符合 `measure.py` 自身提示）。
- `measure.py`（`mood-dusk.png`, `--profile dusk`）：**19 PASS, 0 WARN**（`printDetail=0.057`, `localContrast=0.072`, `clipPct=0.39%`）。
- 视觉对比图 [demo-harbour-ab-sheet.png](file:///tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/screenshots/demo-harbour-ab-sheet.png) 与成图 [demo-harbour-overview.png](file:///tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/screenshots/demo-harbour-overview.png)、[demo-harbour-midrise.png](file:///tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/screenshots/demo-harbour-midrise.png)、[demo-harbour-dusk.png](file:///tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/screenshots/demo-harbour-dusk.png) 均无网页报错，灯塔、镂空木码头与半折起状态均清晰真实。

## 5. 多画幅（9:16 Reel 与 16:9 60fps）带音轨视频导出与验证
首次导出时因 `scene.js` 向 `flapVoicing` 传入字符串 `'warm'` 而非 `FLAP_PRESETS.warm` 对象，触发 `paper-sound.js` 离线合成报错；改为传入 `FLAP_PRESETS.warm` 后成功导出两条视频：

```bash
$VENV_PY -I -B "$PC_DIR/skills/papercraft/scripts/capture.py" "$DEMO" --size reel "harbour-reel:timeline=6,30" --audio --verify-frames 5
$VENV_PY -I -B "$PC_DIR/skills/papercraft/scripts/capture.py" "$DEMO" --size 1080p "harbour-60fps:timeline=4,60" --audio
```
实测输出与 `ffprobe` / `ffmpeg -af ebur128` 校验结果：
1. **9:16 竖屏 Reel（`harbour-reel.mp4`）**：
   - WebCodecs 编码 `180` 帧仅用 **`4.95s`（`36 fps`）**，总命令耗时 **`20.49s`**；色卡校准误差 `2.0`，`--verify-frames 5` 抽检通过。
   - `ffprobe`：`h264 (High)`, `1080x1920`, `yuv420p`, `bt709`（limited range `tv`），`30/1 fps`, `nb_frames=180`, `duration=6.000000s`, 音频 `aac (LC) 48000 Hz stereo`, 文件体积 `11.50 MB`。
   - 音频质检：纸张音效 `<1.5kHz` 占比 `85.8%`，音乐为主导（纸张峰值低 18 dB），`ebur128` 实测响度 **`-16.0 LUFS`**，峰值 `-3.4 dB`（零削波）。
   - 抽帧检查 [demo-harbour-reel-frame.png](file:///tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/screenshots/demo-harbour-reel-frame.png)：竖屏景深焦点带精准落在码头、灯塔与小屋群，底部留有柔和虚化前景。
2. **16:9 1080p 60fps 视频（`harbour-60fps.mp4`）**：
   - WebCodecs 编码 `240` 帧用时 **`6.39s`（`38 fps`）**，总命令耗时 **`18.97s`**；色卡校准误差 **`0.3`**。
   - 音频自动质检检测到开场纸张声 `<1.5kHz` 为 `75.6%`（偏亮），自动应用温和低通滤波，最终混音 **`-16.0 LUFS`**，峰值 `-4.1 dB`。
   - `ffprobe`：`h264 (High)`, `1920x1080`, `yuv420p`, `bt709`, `60/1 fps`, `nb_frames=240`, `duration=4.000000s`, 音频 `aac (LC) 48000 Hz stereo`, 文件体积 `13.01 MB`。

### 实测截图

![demo-harbour-ab-sheet.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261210-133419-544782061884-d1db2c/screenshots/demo-harbour-ab-sheet.png?raw=1)
![demo-harbour-dusk.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261210-133419-544782061884-d1db2c/screenshots/demo-harbour-dusk.png?raw=1)
![demo-harbour-midrise.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261210-133419-544782061884-d1db2c/screenshots/demo-harbour-midrise.png?raw=1)
![demo-harbour-overview.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261210-133419-544782061884-d1db2c/screenshots/demo-harbour-overview.png?raw=1)
![demo-harbour-reel-frame.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261210-133419-544782061884-d1db2c/screenshots/demo-harbour-reel-frame.png?raw=1)
![template-3d-overview.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261210-133419-544782061884-d1db2c/screenshots/template-3d-overview.png?raw=1)

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261210-133419-544782061884-d1db2c/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 这是一个面向编程 Agent 的开源技能包，内置 Three.js/Canvas 立体书渲染管线、纸张声学与音乐合成库以及无头质检导出脚本，可让 AI 仅用纯代码直接生成可交互的儿童立体纸雕网页、小游戏和色准对齐的高帧率视频。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在本地 macOS 无头环境中完成了从 npx skills add 安装到跑通官方全套单测/抠图/浏览器集成测试，并按 SKILL.md 规范从零编写原创海岸灯塔海港立体书场景、执行 measure.py 指标调优与 ab_sheet.py 对比验收，最终导出带程序化纸声与配乐的 9:16 30fps 与 16:9 60fps MP4 视频。全流程不依赖任何 AI 生图或视频大模型即可稳定运行，所有色准、帧率、音频响度与视觉门禁均通过实测验证。

### 实测亮点
- 安装与自包含体验优秀：npx skills add xikhar/papercraft 耗时 13.19s 复制 66 个文件（6.3M）；内置 unit.mjs（17/17，0.46s）、cutouts.py（28/28，14.98s）与 browser.py（34/34，134.56s）全部通过。
- 纯代码材质与自动化度量闭环有效：原创海港灯塔场景（150 组构件、199 张立起卡片）构建仅 2.23s；通过 measure.py 定位到 printDetail（0.048->0.063）、localContrast（0.068->0.077）与 barePct（62.2%->57.8%）短板并配合 ab_sheet.py 完成视觉迭代，dusk 模式达到 19/19 全 PASS。
- WebCodecs 色卡校准与音视频混音管线高效可靠：9:16 1080x1920 30fps（180 帧）WebCodecs 编码耗时 4.95s（36 fps），16:9 1920x1080 60fps（240 帧）耗时 6.39s（38 fps），色卡校准误差仅 0.3~2.0，程序化纸声与毡音钢琴自动混音精确收敛至 -16.0 LUFS。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| Skill Installation (npx skills add) | Run npx skills add xikhar/papercraft | 13.19s, exit 0, 66 files (6.3M) | Tested with --copy -a claude-code -y in isolated project directory |
| Upstream Test Suites | unit.mjs, cutouts.py, browser.py included | unit.mjs 17/17 (0.46s); cutouts.py 28/28 (14.98s); browser.py 34/34 (134.56s) | Executed with isolated Python 3.12 venv + Chrome headless |
| Custom Diorama Build & Look Gates | Procedural cardstock scene + measure.py critique loop | 2233 ms build (150 pieces, 199 standing cards); overview 19/20 PASS, dusk 19/19 PASS | Only overview WARN was warmthLR (-0.117) due to cool sea water on left third |
| Video Export & Color Calibration | 60fps MP4 & multi-size Reel export with calibration patch | 1080x1920@30fps 180f in 4.95s (patch err 2.0); 1920x1080@60fps 240f in 6.39s (patch err 0.3) | Both verified via ffprobe as H.264 High yuv420p bt709 with exact frame counts |
| Procedural Audio Mix | Procedural paper foley + felt-piano mix | -16.0 LUFS integrated, max_volume -3.4 dB (Reel) / -4.1 dB (60fps) | Verified via ffmpeg ebur128 & volumedetect; automatic low-pass triggered on bright 75.6% <1.5kHz stem |

### 自愈修复记录
- macOS system Python 3.9.6 lacked playwright, numpy, and Pillow required by capture.py, measure.py, and tests/browser.py.: Provisioned an isolated Python 3.12 virtual environment under the sandbox work directory via uv and installed playwright==1.65.3, numpy==2.5.5, and pillow==13.0.0. -> All upstream test suites (79/79 checks total) and custom scene captures/exports ran cleanly without modifying system Python.

### 上手提醒 / 踩坑点
- macOS 系统自带 Python 3.9.6 缺少 playwright、numpy 与 Pillow，需使用独立 Python 3.12 虚拟环境安装这些依赖，且 capture.py 需本机已安装 Chrome（或自行执行 playwright install chromium）。
- harness.js 的 createHarness({ flapVoicing }) 期望传入从 lib/paper-sound.js 导入的 FLAP_PRESETS.warm 对象，若按常规习惯传入字符串 'warm'，在普通抓图时不会暴露，但在 capture.py --audio 离线混音阶段会抛出 TypeError: Cannot read properties of undefined (reading 'map')。
- measure.py 默认假设左 1/3 光源侧更暖（warmthLR >= -0.1），对于左侧大面积分布冷色调海水或雪地的构图会报轻微 WARN，需结合场景实际与 key-only 视图判断。
- 模板 index.html 默认从 jsDelivr CDN 加载 three@0.187.0，完全离线环境下需将 three.module.js 本地化到 importmap 中。

### 拟引用推文草稿
> 给编程工具装上它，不用生图就能纯代码写出立体纸雕互动网页！13.19 秒装好，导出 60 帧带纸声视频仅 6.39 秒。记得备好 Chrome 和 playwright，音效别传字符串得传 FLAP_PRESETS.warm 对象，不然混音报错。
> 
> 完整实测数据和踩坑记录放评论区。
