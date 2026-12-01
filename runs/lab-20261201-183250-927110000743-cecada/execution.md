# `wheresryan22/anatomy` 实测执行日志

- **Run ID**: `lab-20261201-183250-927110000743-cecada`
- **执行路线**: `prompt_cli`（本地 macOS 无头 CLI 模式，未打开任何桌面 GUI 窗口）
- **基础环境**: Node.js `v22.21.1`、npm `10.9.4`、git `2.50.1`、Claude Code `2.1.332`、Codex CLI `0.171.0`、Google Chrome（无头模式）

---

## 1. 环境预检与 Skill 安装测试（`npx skills add`）

在独立临时目录 `/tmp/xrl-lab-20261201-183250-927110000743-cecada/work/project-test` 中初始化空仓库并执行项目级安装（避免污染全局目录）：

```sh
git init -q
npx --yes skills add wheresryan22/anatomy -a claude-code -y
```

- **退出码**: `0`，耗时 **5 秒**
- **实际输出摘要**:
```text
◇  Source: https://github.com/wheresryan22/anatomy.git
◇  Found 1 skill
●  Skill: anatomy
✓ anatomy (copied) → ./.claude/skills/anatomy
ELAPSED_SEC=5
27M	.claude/skills/anatomy
FILE_COUNT=173
```
- **体积明细与零依赖校验**:
  - 总占用 `27M`（173 个文件），其中 `examples/` 占 `25M`、`kit/` `724K`、`scripts/` `424K`、`references/` `320K`、`SKILL.md` `36K`（README 估算为“约 10 MB”，实际完整复制含示例 HTML 与 PDF 后为 27 MB）。
  - 目录内无 `package.json` 或 `node_modules`，运行时纯依赖 Node.js 内置模块。
  - 通过 `npm view skills@1.9.1 engines` 确认 `skills` CLI 本身要求 `{ node: '>=22.20.0' }`，高于 `anatomy` 自身声明的 `Node.js >= 20.10`。

---

## 2. 上游仓库克隆、示例重编译与确定性校验

克隆 `https://github.com/wheresryan22/anatomy.git`（`--depth 1`，commit `1482e8469b0a9e0d8cc18ea2740a01423d29ae80`，耗时 **3 秒**，完整仓库占用 `40M`）。

按仓库 CI 流程重建全部 7 个无框架示例的 Dark 与 Light 版本，并与 Git 历史对比：

```sh
node examples/dial-indicator/build.mjs && node examples/dial-indicator/build.mjs --light
node examples/desk-computer/build.mjs && node examples/desk-computer/build.mjs --light
node examples/push-button/build.mjs && node examples/push-button/build.mjs --light
node examples/ripple-tank/build.mjs && node examples/ripple-tank/build.mjs --light
node examples/arcade-cabinet/build.mjs && node examples/arcade-cabinet/build.mjs --light
node examples/raptor-engine/build.mjs && node examples/raptor-engine/build.mjs --light
node examples/turning-dial/build.mjs && node examples/turning-dial/build.mjs --light
node examples/turning-dial/build.mjs --light --verify
node examples/turning-dial/stress.mjs --light
git status --short && git diff --stat --exit-code
```

- **退出码**: 全部 `0`
- **实测耗时与产物规模**:
  - `dial-indicator` (dark/light): `0.09s` / `0.10s`
  - `desk-computer` (dark/light): `0.08s` / `0.08s`
  - `push-button` (dark/light): `0.08s` / `0.08s`
  - `ripple-tank` (dark/light): `0.24s` / `0.24s`（`494 KB`，238 layers）
  - `arcade-cabinet` (dark/light): `5.11s` / `5.20s`（`985 KB`，349 items，15 cables）
  - `raptor-engine` (dark/light): `77.38s` / `77.16s`（`1574 KB`，478 items）
  - `turning-dial` (dark/light/verify/stress): `3.76s` / `3.80s` / `3.91s` / `6.63s`（`turning-stress-light.html`: `1200 KB`，380 parts，40 routes，18 groups，5101 planes）
  - `git diff --stat --exit-code` 无任何差异（`BYTE_IDENTICAL=true`），验证了 Node 22 下的逐字节可复现构建能力。

---

## 3. 几何审计、无头 Chrome 验证脚本与单元测试

### 3.1 `--audit` 几何穿透与深度序审计
```sh
node examples/arcade-cabinet/build.mjs --audit
node examples/raptor-engine/build.mjs --audit
```
- `arcade-cabinet --audit`: 退出码 `0`，总耗时 **21.77s**（审计内核 `7.8s`）：`15 tubes · 243 solids · 349 items · 1 depth states · 1290 overlaps · 1290 order rules`，`audit passed`（所有错误计数为 `0`）。
- `raptor-engine --audit`: 退出码 `0`，总耗时 **347.77s**（审计内核 `269.0s`）：`80 tubes · 267 solids · 478 items · 1119 depth states · 1707703 overlaps · 4292 order rules`，`audit passed`（35 个标为 `free` 的可拆解自由端外，全部错误计数为 `0`）。

### 3.2 内置 Chrome 校验脚本（参考示例）
```sh
node scripts/lines.mjs examples/dial-indicator/dial-indicator-light.html
node scripts/lines.mjs examples/raptor-engine/raptor-engine-light.html
node scripts/capture.mjs examples/dial-indicator/dial-indicator-light.html --out .../example-dial-light.png
node scripts/capture.mjs examples/raptor-engine/raptor-engine-light.html --out .../example-raptor-light.png
node scripts/drive.mjs examples/dial-indicator/dial-indicator-light.html '[["wait",800],["move",".iso-plate",0.75,0.5],["wait",500],["key","ArrowRight"],["wait",500],["shot",".../example-dial-drive.png"]]'
node scripts/drive.mjs examples/raptor-engine/raptor-engine-light.html --no-webgl '[["wait",800],["shot",".../example-raptor-nowebgl.png"]]'
```
- **实际输出**:
  - `lines.mjs`（`dial-indicator`）: `line ends: 0 of 367 ends on 23 lines float`, `console: clean`
  - `lines.mjs`（`raptor-engine`）: `line ends: 0 of 372 ends on 118 lines float`, `console: clean`
  - `capture.mjs`（`raptor-engine-light`）: `clip 230,64 980x1016 · readout "taking apart" · scrolls sideways: no`, `console: clean`
  - `drive.mjs --no-webgl`（`raptor-engine-light`）: 禁用 WebGL 后仍可渲染 SVG 降级图，`readout "1,630 kg · cold"`, `console: clean`

### 3.3 单元测试（裸 Node vs CI 临时测试依赖）
1. **裸运行 `node --test scripts/*.test.mjs`**:
   - 退出码 `1`，耗时 `59s`：**270 tests / 264 pass / 6 fail**。
   - 失败项中 5 个为 React 组件测试文件（报错 `Cannot find module 'esbuild'`，因仓库本身不附带 `node_modules`），另有 1 个时序测试 `scripts/drive-async-until.test.mjs` 超时失败（`15150ms`, `null !== 1`）。
2. **按 CI 方式安装临时开发测试依赖**（临时目录安装 `react@19.3.0`、`react-dom@19.3.0`、`typescript@5.9.3`、`esbuild@0.28.2`，测试完即销毁）:
   - 依赖安装耗时 `7s`（added 6 packages）。
   - 单元测试退出码 `0`，耗时 **51s**：**290 tests / 290 pass / 0 fail**。

---

## 4. 真实 Agent CLI 调用 `/anatomy` 生成交互式令牌桶图解

### 4.1 首次尝试与自愈切换（Self-Healing）
1. 在 `work/project-test` 中调用 `claude -p "/anatomy explain how a token bucket rate limiter works, interactive..."`：
   - 退出码 `1`，耗时 `2s`。
   - `claude-run.json` 返回 `api_error_status: 403`，`result: "Failed to authenticate. API Error: 403 Insufficient account balance"`。
2. **自愈事件**: 按计划切换至仓库官方支持的另一 Agent CLI（Codex CLI `0.171.0`），新建隔离目录 `work/project-test-codex`，执行 `npx --yes skills add wheresryan22/anatomy -a codex -y`（耗时 **6s**，安装至 `.agents/skills/anatomy`），使用官方提示的 `-s danger-full-access`（放行 headless Chrome 检查）非交互调用 `$anatomy`：

```sh
codex exec -c approval_policy="never" -s danger-full-access --ephemeral --json \
  -o /tmp/xrl-lab-20261201-183250-927110000743-cecada/work/codex-last.md \
  '$anatomy explain how a token bucket rate limiter works, interactive. Build it as a Figure-tier standalone HTML page (both dark and light themes) with a Node build script in this workspace using the installed anatomy skill (.agents/skills/anatomy), run scripts/lines.mjs and scripts/capture.mjs to verify it, and list the generated file paths and interactive controls.'
```

- **退出码**: `0`
- **实际耗时**: **1392 秒（约 23.2 分钟）**
- **遥测统计**: 共执行 **100 次命令调用**，产出 `output_tokens: 35,538`（累计上下文 `input_tokens: 11,024,632`，其中缓存命中 `10,885,504`）。
- **生成文件**（位于 `work/project-test-codex/token-bucket/`）:
  - `build.mjs`（137 行）、`machine.mjs`（287 行）、`simulation.mjs`（286 行）、`style.css`（253 行）、`typefaces.css`（203 行），共计 **1,166 行**
  - 离线单页 HTML：`token-bucket.html`（`613,703 bytes` / 约 599 KB）、`token-bucket-light.html`（`613,705 bytes` / 约 599 KB）

---

## 5. 对生成产物的独立复测、交互验证与视觉检查

### 5.1 独立重编译与结构检查
```sh
node token-bucket/build.mjs --audit
```
- **退出码**: `0`，耗时 **5.70s**
- **审计输出**:
```text
audit · 0 tubes · 80 solids · 80 items · 21 depth states · 7752 overlaps · 384 order rules · 2.9 s
audit passed
fixed DOM order through full gate stroke: 0 problems
```
- **DOM/离线依赖检查**: 两个 HTML 均包含 `842` 个 `<path>`、`221` 个 `<circle>`、`139` 个 `<g>`、`15` 个 `<svg>`，无任何外部 CDN `<script>` 或 `<link>` 依赖（仅正文中有一处 RFC 3290 超链接）。

### 5.2 独立运行 `lines.mjs` 与 `capture.mjs`
```sh
node .agents/skills/anatomy/scripts/lines.mjs token-bucket/token-bucket-light.html --out .../generated-lines-light.png
node .agents/skills/anatomy/scripts/lines.mjs token-bucket/token-bucket.html --out .../generated-lines-dark.png
node .agents/skills/anatomy/scripts/capture.mjs token-bucket/token-bucket-light.html --out .../generated-light-desktop.png
node .agents/skills/anatomy/scripts/capture.mjs token-bucket/token-bucket.html --out .../generated-dark-desktop.png
node .agents/skills/anatomy/scripts/capture.mjs token-bucket/token-bucket-light.html --width 390 --out .../generated-light-phone.png
node .agents/skills/anatomy/scripts/capture.mjs token-bucket/token-bucket-light.html --select "main.shell" --out .../generated-light-full.png
```
- **实测结果**:
  - `lines.mjs`（Light / Dark）: 均输出 `line ends: 0 of 720 ends on 75 lines float`, `console: clean`
  - `capture.mjs`（桌面 1440px Light / Dark）: `clip 132,314 795x493 · readout "8 / 8 tokens" · scrolls sideways: no`, `console: clean`
  - `capture.mjs`（手机 390px Light）: `clip 16,267 358x292 · readout "8 / 8 tokens" · scrolls sideways: no`, `console: clean`
  - `capture.mjs`（整页 `main.shell`）: `clip 132,72 1176x989 · readout "8 / 8 tokens" · scrolls sideways: no`, `console: clean`

### 5.3 无头 Chrome 指针与键盘交互实测（`drive.mjs`）
运行交互脚本验证初始态 -> 点击 `#burst`（突发 12 次请求）-> 等待 2.2 秒自动补充 -> `#reset` -> 键盘 `Space` 与 `KeyB`：
```text
eval: {"balance":"8","readout":"8 / 8 tokens","visibleCoins":8}
eval: {"afterBurstBalance":"0","admitted":"08","rejected":"04","status":"Burst","visibleCoins":0}
shot .../generated-light-pointer.png · readout "0 / 8 tokens"
eval: {"afterRefillBalance":"2","readout":"2 / 8 tokens","visibleCoins":2}
eval: {"afterSpaceBalance":"7","admitted":"01"}
eval: {"afterKeyBBalance":"0","admitted":"08","rejected":"05","visibleCoins":0}
shot .../generated-light-keys.png · readout "0 / 8 tokens"
console: clean
```
- 从满桶（8 枚令牌）突发 12 个请求，准确放行 8 个、拒绝 4 个，物理铜币堆叠同步清空；等待 2.2 秒后按默认 `1 token/s` 速率自动补充回 2 枚；重置后键盘 `Space` 消耗 1 枚、`KeyB` 触发突发消耗剩余 7 枚并拒绝 5 个，全程控制台 0 报错。

### 5.4 截图视觉检查记录
已通过图像读取直接检查以下截图：
- `/tmp/xrl-lab-20261201-183250-927110000743-cecada/out/screenshots/generated-light-desktop.png`
- `/tmp/xrl-lab-20261201-183250-927110000743-cecada/out/screenshots/generated-dark-desktop.png`
- `/tmp/xrl-lab-20261201-183250-927110000743-cecada/out/screenshots/generated-light-phone.png`
- `/tmp/xrl-lab-20261201-183250-927110000743-cecada/out/screenshots/generated-light-pointer.png`
- `/tmp/xrl-lab-20261201-183250-927110000743-cecada/out/screenshots/generated-light-full.png`
- `/tmp/xrl-lab-20261201-183250-927110000743-cecada/out/screenshots/example-raptor-light.png`

**视觉检查结论**:
- `generated-light-desktop.png` 与 `generated-dark-desktop.png` 构图居中、比例协调，底座倒角、角部螺钉、导轨刻尺、滚花旋钮、滑块闸门以及三立柱限位笼内的 8 枚铜色令牌具有明确的等距四阶明暗立体感；`FIG. 01`、`Token dispenser`、提示语及右下角实时读数 `8 / 8 tokens` 排版清晰。
- `generated-light-pointer.png` 在令牌耗尽后，三立柱限位笼的前后遮挡关系依然正确（后柱在底座前、前环与立柱无缝衔接），未出现错层或悬浮断线。
- `generated-light-phone.png` 在 390px 移动端宽度下完整自适应无溢出。
- `generated-light-full.png` 展示整页包含控制面板（剩余块、速率下拉框、请求/突发按钮、放行/拒绝计数器）与 16 秒阶梯历史折线图，整体呈工程手册质感。
