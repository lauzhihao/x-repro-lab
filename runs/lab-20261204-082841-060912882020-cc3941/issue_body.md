# 面向AI编程代理的网页设计与反套路规则引擎

- **全局追踪 ID (`run_id`)**: `lab-20261204-082841-060912882020-cc3941`
- **当前终态**: `completed`（实测结论: `repro_with_gotcha`）
- **原帖链接**: https://x.com/joganicpe/status/2128645060912882020
- **原帖作者**: [@joganicpe](https://x.com/joganicpe)
- **原帖标题/主题**: 面向AI编程代理的网页设计与反套路规则引擎
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-04T00:28:04.927Z` -> 结束 `2026-12-04T00:35:21.838Z`（耗时 **7.3 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `mocasus/unprompted`（github_repo）
- **提炼验证目标**: Clone mocasus/unprompted, execute the Node.js CLI tools (slop-audit, unprompted fix, contrast-check) and archetype exporters against sample web/Tailwind v4 files, and verify the 5-tool Stdio MCP server responds to tool calls.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.99 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.91 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.06 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.06 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

# Hands-On Evaluation Plan: `mocasus/unprompted`

## 1. Execution Environment
- **Target Node**: `ubuntu_rtx5060` (SSH `ubuntu-rtx5060`)
- **Container Image**: Official `node:22-slim` (Node.js v22.23.5, npm 10.9.9, satisfies Node.js 20+ requirement)
- **Container Isolation**: Disposable container `xrl-lab-20261204-082841-060912882020-cc3941` with `--rm`, `--label xrl.run_id=lab-20261204-082841-060912882020-cc3941`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, mounting `/tmp/xrl-lab-20261204-082841-060912882020-cc3941:/work`.
- **Additional Tooling**: Install `git` inside the ephemeral container (`apt-get update && apt-get install -y git`) if needed for `git clone` and `npx github:mocasus/unprompted`.

## 2. Deployment & Test Steps
1. **Repository Clone & Inspection**:
   - Clone `https://github.com/mocasus/unprompted` into `/work/unprompted` inside the container.
   - Verify zero runtime dependencies in `package.json`, inspect `bin/` / `src/` / `scripts/` / `test/`, and run the project's built-in tests (`npm test` or `node --test`).
2. **CLI Installer & Archetype Exporters**:
   - Test `npx --yes github:mocasus/unprompted` (or local CLI entrypoint) in a fresh sample workspace `/work/sample-app`.
   - Export/scaffold all 6 claimed WCAG-verified archetypes (`atelier`, `ledger`, `press`, `instrument`, `nordic`, `brutalist`) into CSS custom properties, Tailwind CSS v4 `@theme`, and shadcn/ui tokens, checking output structure and timing.
3. **Deterministic Quality & Accessibility Gates**:
   - Create realistic "AI slop" sample HTML/CSS/Tailwind v4 files (containing purple-pink neon gradients, blur glow orbs, identical rounded-2xl cards, low-contrast grey text, and un-reflowed narrow-screen tables) as well as clean/fixed counterparts.
   - Run `slop-audit` (claimed 25-rule scanner) before and after `unprompted fix` (deterministic auto-fixer), verifying rule detection counts, line-level diagnostics, and exit codes.
   - Run `contrast-check` (claimed hue-preserving WCAG 2.2 solver) on failing and passing color pairs to verify mathematical contrast resolution and hue preservation.
4. **Stdio MCP Server Verification**:
   - Start the Stdio MCP server and send JSON-RPC 2.0 `initialize`, `tools/list`, and `tools/call` requests across all 5 exposed tools, verifying protocol compliance and real tool responses.
5. **Cleanup**:
   - Remove temporary remote container and `/tmp/xrl-lab-20261204-082841-060912882020-cc3941` on the remote host after collecting outputs.

## 3. Expected Observable Behavior
- Zero npm dependency installation overhead (`0` dependencies).
- Built-in tests pass under Node 22.
- All 6 archetypes export valid CSS custom properties, Tailwind CSS v4 `@theme` blocks, and shadcn/ui tokens.
- `slop-audit` flags anti-patterns with rule IDs and line numbers; `unprompted fix` deterministically repairs fixable patterns; `contrast-check` solves low-contrast pairs to WCAG 2.2 thresholds while preserving hue.
- Stdio MCP server advertises 5 tools via `tools/list` and returns structured results for `tools/call`.

## 三、执行过程与自愈记录

# `mocasus/unprompted` 实测执行日志

- **执行节点**：`ubuntu_rtx5060`（`ubuntu-rtx5060` 宿主机上的隔离一次性 Docker 容器）
- **运行镜像**：`node:22-slim`（Node.js `v22.23.5`，npm `10.9.9`）
- **安全隔离**：`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`，挂载临时工作目录 `/work`

---

## 1. 环境准备与自愈过程

### 1.1 SSH Agent 与镜像工具探测
初次通过 `ssh ubuntu-rtx5060` 连接时，因终端沙箱无法访问 1Password SSH Agent 导致 `sign_and_send_pubkey: communication with agent failed` 与 `Too many authentication failures`（退出码 `255`）。自愈方案为显式指定 `-o BatchMode=yes -o IdentityAgent=none` 使用本地密钥，随后正常连接。

经检查，节点上 `local/claude-tokyo:ubuntu24` 仅预装 Node `v18.19.1`（低于仓库要求的 `Node.js >= 20.0.0`），而 `node:22-slim` 具备 Node `v22.23.5`（无 `git`），且可直接访问 GitHub。

```bash
docker run --rm ... node:22-slim sh -c 'node -v && npm -v && which git || echo no-git'
# v22.23.5
# 10.9.9
# no-git
```

### 1.2 容器权限与代码拉取自愈
在 `--cap-drop=ALL` 容器内尝试 `apt-get` 安装 `git` 时，因丢弃了 `CAP_SETUID`/`CAP_DAC_OVERRIDE` 导致 `_apt` 与缓存目录写入受限；同时容器内默认 `root` 无法向宿主机普通用户创建的挂载目录写入文件（`EACCES`）。

自愈方案：
1. 使用 `--user $(id -u):$(id -g) -e HOME=/tmp -e npm_config_cache=/tmp/.npm` 启动一次性容器，使容器进程 UID 与挂载目录属主一致。
2. 利用 Node.js 内置 `fetch` 下载 `https://github.com/mocasus/unprompted/archive/refs/heads/main.tar.gz`（2,828,768 字节）并用系统 `tar` 解压至 `/work/unprompted`。

```bash
docker exec xrl-lab-20261204-082841-060912882020-cc3941 sh -c '
  node -e "const fs=require(\"fs\"); fetch(\"https://github.com/mocasus/unprompted/archive/refs/heads/main.tar.gz\").then(async r=>{fs.writeFileSync(\"/work/unprompted.tar.gz\", Buffer.from(await r.arrayBuffer())); console.log(\"downloaded\", fs.statSync(\"/work/unprompted.tar.gz\").size);})" &&
  mkdir -p /work/unprompted && tar -xzf /work/unprompted.tar.gz --strip-components=1 -C /work/unprompted
'
# downloaded 2828768
```

---

## 2. 仓库结构检查与内置测试套件

检查 `package.json` 确认：`unprompted-ai@3.2.0`，MIT 协议，`engines.node >= 20.0.0`，运行时零依赖（无 `dependencies` / `devDependencies`），共提供 5 个 `bin` 入口（`unprompted-ai`、`unprompted`、`slop-audit`、`unprompted-contrast`、`unprompted-mcp`）。

执行内置测试套件（耗时约 `105 ms`）：

```bash
cd /work/unprompted && npm test
```

实际输出：

```text
/unprompted v3.2.0 — running full verification suite...

  [PASS] All 21 plugin, skill, and registry manifests are locked in sync with package.json version
  [PASS] All 7 modular skills contain valid agentskills.io frontmatter and standalone unprompted.md is synced
  [PASS] All native plugin manifests parse cleanly as valid JSON
  [PASS] WCAG 2.2 contrast-check.mjs evaluates pairs, solves accessible hex fixes, and passes tokens.css
  [PASS] DESIGN.md presets pass structural & contrast validation, and reference extractor produces valid DESIGN.md
  [PASS] Reference HTML patterns and clean TSX fixture score 100/100 (Grade A) and emit PASS Delivery Gate
  [PASS] Bad AI slop TSX fixture triggers all 25 rule IDs and deterministic auto-fixer cleans safe defects
  [PASS] Tailwind v4 @theme and shadcn/ui token exporters render valid tokens for all 6 archetypes
  [PASS] Per-element JSX <Sparkles /> and mixed labeled/unlabeled <input> detection works without false negatives
  [PASS] Zero-dependency 5-tool Stdio MCP server handles initialize, tools/list, and tools/call over JSON-RPC
  [PASS] Installer, doctor diagnostics, mode persistence, and clean removal work end-to-end
  [PASS] Live GitHub Pages studio (docs/) passes 100/100 Slop Audit, CSS token contrast, and DESIGN.md validation
  [PASS] PNG brand marks and all 10 Retina WebP comparison/showcase assets exist with valid binary headers

All 13 tests passed.
```

---

## 3. `npx` 入口与软链接调用实测（发现实际 Gotcha）

1. 在无 `git` 的 `node:22-slim` 容器中运行帖子宣称的一行命令 `npx --yes github:mocasus/unprompted --help`，因 `npm` 需要调用 `git` 报错退出（exit code `254`）：
```text
npm error code ENOENT
npm error syscall spawn git
```
2. 进一步使用本地路径和 tarball URL 运行 `npx --yes /work/unprompted --help`、`npx --yes https://codeload.github.com/mocasus/unprompted/tar.gz/main --help` 以及手动软链接 `/tmp/test-bin/unprompted --help`，发现均**静默退出码 0、没有任何输出**。检查 `cli/index.mjs`、`slop-audit.mjs`、`contrast-check.mjs`、`design-spec.mjs`、`mcp/server.mjs` 末尾代码后定位原因：

```js
const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
```

由于 `npx` / `npm link` / `node_modules/.bin/*` 会通过符号链接调用脚本，`process.argv[1]` 为软链接路径，未使用 `fs.realpathSync(process.argv[1])` 解析真实路径，导致 `invokedDirectly` 恒为 `false`。直接使用 `node /work/unprompted/cli/index.mjs` 则工作完全正常。

---

## 4. 安装器与 6 套行业审美主题（Archetype）导出验证

### 4.1 写入项目规则与 `doctor` 检查
在 `/work/sample-app` 目录测试为 Claude Code 与 Cursor 安装全部 7 个 skill 与全局 token：

```bash
node /work/unprompted/cli/index.mjs --target /work/sample-app --agents claude,cursor --skills all --mode during --with-tokens
node /work/unprompted/cli/index.mjs doctor
```

输出生成了 `.agents/skills/*`、`.claude/skills/*`、`AGENTS.md`、`CLAUDE.md`、`.cursor/rules/unprompted.mdc`、`.unpromptedrc.json` 及 `styles/unprompted-tokens.css`。

### 4.2 6 套主题导出 CSS / Tailwind v4 `@theme` / shadcn/ui
遍历全部 6 套预设（`atelier`、`ledger`、`press`、`instrument`、`nordic`、`brutalist`），分别生成 `DESIGN.md`、`tokens.css`、`tailwind-theme.css`、`shadcn-theme.css`，并执行 `validate-design`：

```bash
for a in atelier ledger press instrument nordic brutalist; do
  mkdir -p /work/archetype-test/$a && cd /work/archetype-test/$a
  node /work/unprompted/cli/index.mjs init-design --archetype $a --with-tokens
  node /work/unprompted/cli/index.mjs init-design --archetype $a --with-tokens --format tailwind
  node /work/unprompted/cli/index.mjs init-design --archetype $a --with-tokens --format shadcn
  node /work/unprompted/cli/index.mjs validate-design /work/archetype-test/$a/DESIGN.md
done
```

6 套主题的 `validate-design` 均返回 `PASS`，每套验证 7 组前景/背景对比度（最低 `5.18:1`，主文字 `15.78:1`–`18.44:1`）。示例 `atelier/tailwind-theme.css` 片段：

```css
@import "tailwindcss";

@theme {
  --color-canvas: #f6f3ec;
  --color-surface: #fcfbf8;
  ...
  --color-accent: #a83e1f;
  --color-accent-fg: #fcfbf8;
  --font-display: "Newsreader", "Instrument Serif", Georgia, serif;
```

同时测试 `extract-design` 从 `reference-patterns.html` 提取设计规范并验证通过（7 组对比度 `PASS`）。

---

## 5. `slop-audit` 25 条规则扫描、`unprompted fix` 与 `contrast-check` 实测

确认 `skills/unprompted/scripts/slop-audit.mjs` 内含 `25` 个独立 `SLOP-*` 规则 ID。

### 5.1 扫描对比与自动修复
1. 自建包含紫粉渐变、发光球（`blur-3xl`）、`<Sparkles />`、三张 `rounded-2xl shadow-xl` 卡片、无 `<label>` 输入框及 `0.0001ms` 虚假性能声明的 `custom-slop.tsx`，运行 `audit` 后准确检出 `4 error(s), 5 warning(s)`，总分 `32 / 100 (Grade F)`，逐行标注了 `SLOP-VIS-001`、`SLOP-SVG-001`、`SLOP-COL-001`、`SLOP-COL-003`、`SLOP-CPY-001`、`SLOP-CPY-004`、`SLOP-A11Y-002`、`SLOP-LAY-001`。
2. 对官方测试样本 `bad-ai-slop.tsx` 运行 `audit` 得 `0/100 Grade F`（覆盖全部 25 条规则），运行 `fix` 后应用了 `11` 处确定性修复（覆盖 6 类安全规则：`SLOP-COD-001` 清理横幅注释、`SLOP-CPY-002` 去除装饰 emoji、`SLOP-MOB-002` 将 `h-screen` 改为 `min-h-dvh`、`SLOP-A11Y-001` 为 `outline-none` 补全 `focus-visible:outline-2 focus-visible:outline-offset-2`、`SLOP-MOT-001` 替换 `transition-all` 为 `transition-colors`、`SLOP-MOT-002` 移除 `hover:scale-105`），而视觉结构类问题（紫粉渐变、发光球、三连卡片、缺少 `<label>`）有意留待代理或开发者重构；`clean-crafted-ui.tsx` 得分 `100/100 Grade A (PASS)`。

```text
/unprompted fix — APPLIED: 11 fix(es) across 1/1 file(s).
  [fixed] audit-test/bad-ai-slop.tsx (11 change(s): SLOP-COD-001, SLOP-CPY-002, SLOP-MOB-002, SLOP-A11Y-001, SLOP-MOT-001, SLOP-MOT-002)
```

### 5.2 WCAG 2.2 `contrast-check` 色相保持算解器
实测三组低对比度配对及一整份 `tokens.css`：

```text
Contrast #9ca3af on #ffffff: 2.54:1 | AA: FAIL | AAA: FAIL
  Suggested AA hex  : #6d7687 (4.57:1)
  Suggested AAA hex : #525966 (7.05:1)

Contrast #78736b on #f7f5f0: 4.32:1 | AA: FAIL | AAA: FAIL
  Suggested AA hex  : #746f68 (4.57:1)
  Suggested AAA hex : #56524d (7.11:1)

Contrast #a855f7 on #1e1b4b: 4.04:1 | AA: FAIL | AAA: FAIL
  Suggested AA hex  : #af64f8 (4.57:1)
  Suggested AAA hex : #ca96fa (7.05:1)
```

校验 `atelier/tokens.css` 全部 5 组 token 均返回 `[PASS]`（退出码 `0`）。

---

## 6. 5 工具 Stdio MCP Server 验证

以子进程方式启动 `node /work/unprompted/cli/index.mjs mcp`，连续发送 7 条 JSON-RPC 2.0 消息（`initialize`、`notifications/initialized`、`tools/list` 及全部 5 个工具的 `tools/call`）：

```text
MCP exit code: 0 responses: 7
id=1 initialize: {"name":"unprompted-mcp","version":"3.2.0"}
id=2 tools/list: ['unprompted_audit','unprompted_contrast','unprompted_validate_design','unprompted_init_design','unprompted_fix']
id=3 isError=false len=3387 preview={ "preset": "atelier", "format": "tailwind", ... }
id=4 isError=false len=1686 preview={ "valid": true, "missingSections": [], "tokensFound": 8, ... }
id=5 isError=false len=233 preview={ "fg": "#78736b", "bg": "#f7f5f0", "ratio": 4.32, ... }
id=6 isError=false len=1017 preview={ "domain": "all", "filesScanned": 1, "score": 76, "grade": "C", ... }
id=7 isError=false len=292 preview={ "changed": true, "changesCount": 1, "appliedRules": ["SLOP-MOT-001","SLOP-MOT-002","SLOP-A11Y-001","SLOP-MOB-002"], ... }
```

5 个 MCP 工具全部正确响应、零报错退出。

---

## 7. 环境清理

测试结束后已销毁远程容器 `xrl-lab-20261204-082841-060912882020-cc3941` 并删除远程 `/tmp/xrl-lab-20261204-082841-060912882020-cc3941` 临时目录，确认无残留容器。

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261204-082841-060912882020-cc3941/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 这是一个面向 AI 编程代理的零依赖设计规范与代码质检套件，通过行业预设主题、25 条反 AI 套路规则扫描、自动修复及 MCP 工具减少 AI 生成页面的廉价感与无障碍返工。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在 Node.js v22.23.5 隔离容器中实测了 mocasus/unprompted v3.2.0：项目完全零第三方依赖，13 项内置测试耗时 105ms 全部通过，6 套主题导出 CSS/Tailwind v4/shadcn 均通过 WCAG 2.2 校验，25 条规则扫描、确定性修复与 5 工具 Stdio MCP 服务均可正常工作。但实测发现 `npx` 或软链接调用所有 bin 入口会因未使用 `fs.realpathSync` 而静默退出（且 `npx github:...` 依赖 `git`），需通过 `node` 直接执行入口脚本。

### 实测亮点
- 运行时与开发期均零 npm 依赖，13 项完整自检套件仅需 105ms 即可在 Node.js v22.23.5 上全量通过。
- 6 套行业主题（atelier/ledger/press/instrument/nordic/brutalist）均可一键导出 CSS 变量、Tailwind v4 `@theme` 和 shadcn/ui 变量，且全部 7 组配色对通过 WCAG 2.2 校验（5.18:1 至 18.44:1）。
- 对比度算解器能保持色相将低对比颜色精确调整至 AA/AAA 阈值，5 工具 Stdio MCP 服务（audit/contrast/validate_design/init_design/fix）JSON-RPC 2.0 响应完整稳定。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| npm runtime dependencies | 0 dependencies | 0 dependencies (package.json has no dependencies/devDependencies) | Verified in unprompted-ai@3.2.0 |
| slop-audit rule count | 25-rule scanner | 25 unique SLOP-* rule IDs | Counted directly in skills/unprompted/scripts/slop-audit.mjs |
| Built-in test suite | All verification tests pass on Node 20+ | 13/13 passed in 105ms on Node v22.23.5 | Executed via npm test |
| Archetype exporters & WCAG validation | 6 WCAG-verified archetypes into CSS, Tailwind v4 @theme, and shadcn/ui | 6/6 archetypes exported all 3 formats and passed validate-design (5.18:1 to 18.44:1) | Tested atelier, ledger, press, instrument, nordic, brutalist |
| Stdio MCP server tools | 5-tool Stdio MCP server | 5 tools listed and called cleanly over JSON-RPC 2.0 (7/7 messages succeeded, exit 0) | unprompted_audit, unprompted_contrast, unprompted_validate_design, unprompted_init_design, unprompted_fix |

### 自愈修复记录
- SSH 默认尝试 1Password Agent Socket 导致沙箱内认证失败（Too many authentication failures）: 在 SSH 命令中添加 `-o BatchMode=yes -o IdentityAgent=none` 直接使用本地密钥连接 -> 成功连接 ubuntu-rtx5060 并调度 Docker 容器
- local/claude-tokyo:ubuntu24 仅含 Node v18.19.1（低于要求的 20+），而 node:22-slim 无 git 且 --cap-drop=ALL 下 apt-get 因权限受限无法安装 git: 改用官方 node:22-slim（v22.23.5）并以 `--user $(id -u):$(id -g)` 启动，通过 Node.js 内置 fetch 下载 GitHub main.tar.gz 并用系统 tar 解压 -> 成功拉取并运行完整仓库、测试套件及全部 CLI/MCP 功能

### 上手提醒 / 踩坑点
- v3.2.0 的 5 个 CLI/MCP 入口脚本均使用 `path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))` 判断直接执行而未解析软链接（缺少 `fs.realpathSync`），导致通过 `npx`、`npm link` 或 `node_modules/.bin/*` 软链接运行会直接静默退出 0 且无任何输出；必须用 `node cli/index.mjs` 等直接路径执行。
- 按照帖子说明直接运行 `npx github:mocasus/unprompted` 时，npm 会调用系统 `git`，在精简容器（如 `node:22-slim`）未安装 `git` 时会报 `ENOENT: spawn git` 退出码 254。
- `unprompted fix` 仅确定性修复 6 类安全模式（横幅注释、装饰 emoji、`h-screen`、`outline-none`、`transition-all`、`hover:scale-105`），不会自动重写紫粉渐变、发光球或三连卡片等布局与视觉缺陷，修复后仍需代理按 `audit` 提示重构。

### 拟引用推文草稿
> 写前端前给 AI 编程代理挂上这套规则真能少返工，零依赖装起来毫无负担，6 套主题过 WCAG 校验配 25 条扫描直接治好廉价 AI 味。不过 v3.2.0 用 npx 软链接会静默退出，得改用 node 直接跑入口脚本。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/22
