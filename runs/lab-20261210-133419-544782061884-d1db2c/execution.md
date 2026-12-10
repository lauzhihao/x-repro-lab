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
