# 从零构建编码 Agent 的 15 关中文教程与教材

- **全局追踪 ID (`run_id`)**: `lab-20261130-053549-118385500502-5fa351`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/hgg1668/status/2127152118385500502
- **原帖作者**: [@hgg1668](https://x.com/hgg1668)
- **原帖标题/主题**: 从零构建编码 Agent 的 15 关中文教程与教材
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-11-29T21:35:15.679Z` -> 结束 `2026-11-29T21:56:01.248Z`（耗时 **20.8 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `hahhforest/pi-textbook`（github_repo）
- **提炼验证目标**: Clone hahhforest/pi-textbook, install dependencies with npm install, run npm run dev to verify the local textbook website starts and serves properly, and optionally verify the linked course code repository (hahhforest/pi branch course/build-your-own-pi) checkpoint tests.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.81 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.06 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.04 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.05 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

# Execution Plan (`lab-20261130-053549-118385500502-5fa351`)

## Target Repositories
1. **`hahhforest/pi-textbook`**: Executable Chinese engineering textbook website ("动手学 Pi") built with `vinext` / Next.js / Vite / TypeScript.
2. **`hahhforest/pi` (branch `course/build-your-own-pi`)**: Companion 15-checkpoint executable course codebase (`packages/pi-course`) with `checkpoint` and `practice` CLI helpers.

## Execution Environment & Route Adjustment
- **Route**: `mac_headless` (adjusted from `ubuntu_rtx5060`).
- **Justification**: On `ubuntu_rtx5060`, outbound HTTPS to `github.com` port 443 timed out inside both `node:22-slim` and `local/claude-tokyo:ubuntu24` containers. Checking `orin_64g` showed Node `v12.22.9`, which is below the required `>=22.13.0` / `>=22.19.0` engine constraints. Neither repository requires GPU, and `mac_headless` provides Node `v22.21.1`, npm `10.9.4`, git `2.50.1`, and reliable GitHub/npm connectivity. All execution on `mac_headless` is strictly CLI/headless inside `/tmp/xrl-lab-20261130-053549-118385500502-5fa351/work`.

## Exact Deployment & Test Steps
1. **Cleanup Remote Sandbox**:
   - Remove the unused disposable container and scratch directory on `ubuntu_rtx5060`.
2. **Textbook Repo (`hahhforest/pi-textbook`)**:
   - Clone into `/tmp/xrl-lab-20261130-053549-118385500502-5fa351/work/pi-textbook`, record commit SHA, chapter count, and disk usage.
   - Run `npm install` and record installation duration and package count.
   - Run static verification, tests, and production build:
     - `npm run content:build`
     - `npm run learning:verify`
     - `npm run typecheck`
     - `npm run workshop:verify`
     - `npm run build`
     - `node --test tests/rendered-html.test.mjs`
   - Start `npm run dev` headlessly, wait for listening localhost port, measure cold-start time, and probe `/`, `/learn/prologue`, `/learn/provider-adapter`, and `/learn/eval-capstone` with `curl` for HTTP 200 and expected Chinese textbook HTML content; stop the dev server cleanly afterward.
3. **Course Code Repo (`hahhforest/pi`, branch `course/build-your-own-pi`)**:
   - Clone into `/tmp/xrl-lab-20261130-053549-118385500502-5fa351/work/pi-course` (sibling to `pi-textbook`).
   - Inspect commit history (`course(00)`..`course(14)` from base `8479bd84`) and `course-v1/*` / `pi-course-v1` tags.
   - Run `npm install`, `npm run check -w @pi/course`, and `npm test -w @pi/course`.
   - Test learner workflow: `npm run checkpoint -w @pi/course -- 00|05|14` and `npm run practice -w @pi/course -- 05 ../pi-practice-05`. Inspect generated practice directory (confirm no `.git`, inspect `LEARNING.md`, test running focused tests).
   - Run cross-repo `npm run history:verify` from `pi-textbook`.
4. **Cleanup & Reporting**:
   - Confirm no stray background processes remain.
   - Write `execution.md` and `result.json` to `/tmp/xrl-lab-20261130-053549-118385500502-5fa351/out/`.

## Expected Observable Behavior
- Both repos clone cleanly from GitHub with all 15 checkpoints (`00`–`14`) present.
- `pi-textbook` installs, passes content/learning/workshop/typecheck/rendered-HTML checks, builds, and serves HTTP 200 textbook pages locally via `npm run dev`.
- `@pi/course` compiles and passes its checkpoint test suite; `practice` generates a clean non-git exercise directory with `LEARNING.md`; `history:verify` confirms commit history matches the textbook manifest.

## 三、执行过程与自愈记录

# 《动手学 Pi》（`hahhforest/pi-textbook` 与 `hahhforest/pi`）实操评测执行日志

## 一、环境探针与执行路由切换（自愈记录）

1. **首选远端节点探测与限制**：
   - 最初按计划在 `ubuntu_rtx5060` 远端节点创建了隔离 `node:22-slim` 容器，并通过临时目录配置 `apt-get` 安装了 `git 2.39.5`、`ca-certificates` 和 `curl 7.88.1`（由于容器启用 `--cap-drop=ALL`，默认包缓存目录权限受限，改用 `/tmp/apt` 目录完成安装）。
   - SSH 连接过程中曾遇到本地密钥代理锁定报错（`communication with agent failed` / `Too many authentication failures`），通过显式指定密钥认证选项绕过代理后恢复正常连接。
   - 在远端容器内执行 `git clone https://github.com/hahhforest/pi-textbook.git` 时两次出现连接 `github.com:443` 超时（分别卡住 >180s 与 30s 超时退出码 `124`），改测 `local/claude-tokyo:ubuntu24` 镜像亦出现 `curl: (28) Connection timed out after 8002 milliseconds`。
   - 探测备选节点 `orin_64g` 发现其 Node.js 版本为 `v12.22.9`，低于两个仓库要求的 `>=22.13.0` / `>=22.19.0`。
2. **切换至 `mac_headless`**：
   - 本项目为纯 TypeScript / Next.js（`vinext`）教学项目与课程代码，无需 GPU。本地 `mac_headless` 环境具备 `Node v22.21.1`、`npm 10.9.4`、`git 2.50.1`，且 GitHub 与 npm 直连探测均在 1 秒左右返回 `HTTP 200`。
   - 随后彻底清理了 `ubuntu_rtx5060` 上的临时容器与目录，在 `/tmp/xrl-lab-20261130-053549-118385500502-5fa351/work` 下以纯 CLI/无头模式完成全流程实测。

```bash
$ node -v && npm -v && git --version
v22.21.1
10.9.4
git version 2.50.1 (Apple Git-155)
```

---

## 二、教材仓库 `hahhforest/pi-textbook` 实操验证

### 1. 克隆仓库与安装依赖

```bash
$ cd /tmp/xrl-lab-20261130-053549-118385500502-5fa351/work
$ git clone https://github.com/hahhforest/pi-textbook.git pi-textbook
Cloning into 'pi-textbook'...
Receiving objects: 100% (720/720), 5.39 MiB | 7.76 MiB/s, done.
Resolving deltas: 100% (384/384), done.
CLONE_SEC=2
SHA=20dd3a7
CHAPTER_FILES=15
REPO_SIZE=9.8M

$ cd pi-textbook && npm install
added 509 packages, and audited 510 packages in 48s
NPM_INSTALL_SEC=49
NODE_MODULES_SIZE=819M
```

- 仓库体积 `9.8M`，包含 `content/chapters/` 下完整的 **15 个章节源文件**（Checkpoint 00–14），`npm install` 耗时 **49s**（安装 509 个依赖包，`node_modules` 占 `819M`）。

### 2. 内容构建、静态检查、参考实现测试与生产构建

```bash
$ npm run content:build
已验证并生成 15 章、191 个目录项。
# exit=0, 耗时 <1s

$ npm run typecheck
> tsc --noEmit && tsc -p workshop/tsconfig.json --noEmit
# exit=0, 耗时 2s

$ npm run workshop:verify
> node scripts/run-workshop-tests.mjs
...
ℹ tests 41
ℹ suites 0
ℹ pass 41
ℹ fail 0
ℹ duration_ms 88.154084
# exit=0, 耗时 2s

$ npm run build
  vinext build  (Vite 8.1.5)
[1/5] analyze client references... ✓ 156 modules transformed. (727ms)
[2/5] analyze server references... ✓ 88 modules transformed. (97ms)
[3/5] build rsc environment... ✓ 162 modules transformed. (361ms)
[4/5] build client environment... ✓ 1831 modules transformed. (427ms)
[5/5] build ssr environment... ✓ 94 modules transformed. (160ms)
  Build complete. Run `vinext start` to start the production server.
# exit=0, 耗时 5s

$ node --test tests/rendered-html.test.mjs
✔ 首页服务端渲染完整课程入口，而不是 starter (77.196916ms)
✔ 章节页暴露真实 commit、parent、测试与陪学协议 (26.784583ms)
✔ 学习方法明确 commit + Agent 引导优先，迁移为可选 (25.7055ms)
✔ 社交图已接入绝对请求 host，旧 preview 资产已移除 (29.286792ms)
ℹ tests 4
ℹ pass 4
ℹ fail 0
ℹ duration_ms 201.925334
# exit=0, 耗时 1s
```

- **注意点（初始运行 `npm run learning:verify`）**：在尚未克隆同级课程仓库 `../pi-course` 时，运行 `npm run learning:verify` 返回 `18/19` 通过，第 19 项 `practice helper creates an answer-free chapter sandbox` 失败（因 `tests/practice-sandbox.test.mjs` 默认解析同级路径 `../pi-course`）。克隆 `pi-course` 后重测即全量通过（见第四节）。

### 3. 本地开发服务器 `npm run dev` 实测（无头 HTTP 探针）

```bash
$ nohup npm run dev > /tmp/xrl-lab-20261130-053549-118385500502-5fa351/work/dev.log 2>&1 &
DEV_START_SEC=5 URL=http://localhost:3000

  vinext dev  (Vite 8.1.5)
  ➜  Local:   http://localhost:3000/
  ➜  Debug:   http://localhost:3000/__debug

ROUTE=/ HTTP=200 BYTES=67465 TITLE=动手学 Pi H1=从一条运行轨迹开始，一步步实现 Pi。
ROUTE=/learn/prologue HTTP=200 BYTES=84523 TITLE=00 · 一次 README 读取请求怎样走完 Agent 闭环 · 动手学 Pi H1=一次 README 读取请求怎样走完 Agent 闭环
ROUTE=/learn/provider-adapter HTTP=200 BYTES=140524 TITLE=05 · 模型调用：在课程协议和 Provider API 之间转换 · 动手学 Pi H1=模型调用：在课程协议和 Provider API 之间转换
ROUTE=/learn/eval-capstone HTTP=200 BYTES=129517 TITLE=14 · 给完整的 Pi 建一套独立评测 · 动手学 Pi H1=给完整的 Pi 建一套独立评测
```

- `npm run dev` 仅 **5 秒**完成内容生成并就绪于 `http://localhost:3000/`。
- 首页、序章（Checkpoint 00）、第 05 章与终章（Checkpoint 14）均返回 `HTTP 200` 与完整中文 SSR HTML（67 KB – 140 KB），标题与章节正文均正常渲染；测试完毕后已立即关闭进程并确认无残留监听进程。

---

## 三、课程代码仓库 `hahhforest/pi`（`course/build-your-own-pi` 分支）实操验证

### 1. 克隆课程分支、核对 Git 历史与 Tag

```bash
$ cd /tmp/xrl-lab-20261130-053549-118385500502-5fa351/work
$ git clone --branch course/build-your-own-pi https://github.com/hahhforest/pi.git pi-course
CLONE_PI_SEC=5
REPO_SIZE= 74M

$ cd pi-course && git log --oneline -n 18
fe8b8699 (HEAD -> course/build-your-own-pi, origin/course/build-your-own-pi) docs(course): rename textbook to Hands-on Pi
d2bfac24 (tag: pi-course-v1, tag: course-v1/14) course(14): evaluate complete agents with safe evidence
...
f9798b7c (tag: course-v1/00) course(00): observe a complete offline agent trace
8479bd84 fix(tui): parse legacy alt-prefixed symbols (#6523)

$ git tag -l 'course-v1/*' 'pi-course-v1' | sort
course-v1/00
...
course-v1/14
pi-course-v1
```

- 克隆耗时 **5 秒**（占 `74M`），`course(00)` 到 `course(14)` 线性历史及 `course-v1/00`–`course-v1/14`、`pi-course-v1` 标签完整，准确衔接在基线 `8479bd84` 之上。

### 2. 依赖安装、类型检查与 15 关完整测试套件

```bash
$ npm install
npm warn EBADENGINE Unsupported engine {
  package: '@earendil-works/gondolin@0.12.0',
  required: { node: '>=23.6.0' },
  current: { node: 'v22.21.1', npm: '10.9.4' }
}
added 353 packages, and audited 365 packages in 8s
NPM_INSTALL_PI_SEC=8
NODE_MODULES_SIZE=333M

$ npm run check -w @pi/course
> tsc -p tsconfig.json --noEmit
CHECK_SEC=2

$ npm test -w @pi/course
> npm run build && node --test dist/test/*.test.js
...
ℹ tests 120
ℹ suites 0
ℹ pass 120
ℹ fail 0
ℹ duration_ms 1293.535791
TEST_SEC=3
```

- `@pi/course` 类型检查耗时 **2 秒**，`npm test -w @pi/course` 全量编译并跑通 **120 / 120** 个测试（测试运行耗时 `1293.5ms`，总耗时 `3s`）。

### 3. 核验 `checkpoint` 与一键 `practice` 无答案练习目录工作流

```bash
$ npm run checkpoint -w @pi/course -- 05
checkpoint: 05
target:     e6d3058a12632b17dc50000ac0ab89b573f07ab0
parent:     f471390720ffae304c407b2de07b75bbbf7a1b97
subject:    course(05): isolate the real provider streaming boundary
先让学习者预测，再查看：
git diff f471390720ffae304c407b2de07b75bbbf7a1b97 e6d3058a12632b17dc50000ac0ab89b573f07ab0 -- packages/pi-course
聚焦运行：
node --test packages/pi-course/dist/test/05-*.test.js

$ npm run practice -w @pi/course -- 05 ../pi-practice-05
chapter: 05
mode:    重建
output:  .../work/pi-practice-05
test:    packages/pi-course/test/05-provider-adapter.test.ts
HAS_GIT=NO
```

- 验证 `../pi-practice-05` 中确实不存在 `.git` 目录（`HAS_GIT=NO`），根目录下生成了详尽的 `LEARNING.md` 陪学指南，而 `packages/pi-course/src/provider-adapter.ts` 仅保留公共类型、函数签名与脚手架异常，不含参考实现代码。
- 按 `LEARNING.md` 指引在练习目录中运行 `npm install`（1s，安装 72 个包）及 `npm run build -w @pi/course`，立即触发预期的“真实首红”编译错误（`./types.js` 尚缺 Chapter 05 新增的 `ToolDefinition` 与 `AgentContext.tools`），验证了先红后绿的练习闭环设计。

---

## 四、跨仓库一致性校验与清理收尾

在克隆 `../pi-course` 后回到 `pi-textbook` 目录执行完整学习契约与跨仓库 Git 历史校验：

```bash
$ cd /tmp/xrl-lab-20261130-053549-118385500502-5fa351/work/pi-textbook
$ npm run learning:verify
学习契约通过：15 章均有可执行重建入口。
...
✔ practice helper creates an answer-free chapter sandbox (3080.658334ms)
ℹ tests 19
ℹ pass 19
ℹ fail 0
LEARNING_VERIFY_SEC=3

$ npm run history:verify
✔ checkpoint manifest is synchronized with the live course history (744.082541ms)
✔ checkpoint manifest describes all focused tests on one linear chain (237.0385ms)
ℹ tests 2
ℹ pass 2
ℹ fail 0
已验证并生成 15 章、191 个目录项。
已验证 15 个真实 checkpoint commit、parent 与聚焦测试。
HISTORY_VERIFY_SEC=2
```

- `learning:verify`（**19/19 通过**，3s）与 `history:verify`（**2/2 清单测试 + 15 个真实 commit/parent/聚焦测试全部一致**，2s）均顺利通过。
- 最后已确认无任何 `vinext` / `workerd` / `wrangler` 本地残留进程，远端 `ubuntu_rtx5060` 临时容器与目录均已销毁。

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261130-053549-118385500502-5fa351/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 《动手学 Pi》是一套由交互式中文网页教材（pi-textbook）与 15 个可运行 Git checkpoint 代码库（pi 的 course/build-your-own-pi 分支）组成的开源课程，带学习者从零构建具备工具调用、会话树、上下文压缩与评测能力的 Pi 风格编码 Agent。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 实测完整克隆并验证了教材仓库与课程代码仓库：教材端安装 509 个依赖包后 5 秒即可通过 npm run dev 启动本地服务，首页与章节页均正常渲染，41 项参考实现测试与 4 项渲染 HTML 测试全绿；课程代码端 15 个 checkpoint commit 与标签完整，@pi/course 全量 120 项测试全部通过，一键生成的第 05 章练习目录确实剥离了 .git 历史与答案实现并附带 LEARNING.md 陪学指引。

### 实测亮点
- 双仓库全量测试与跨仓库一致性均零失败：@pi/course 120/120 测试 3 秒跑完（1293.5ms），教材端 workshop 41/41、learning:verify 19/19、rendered-html 4/4 及 15 个 checkpoint history:verify 全部通过。
- 本地教材开发体验极快：npm run dev（vinext + Vite 8.1.5）仅需 5 秒即在 localhost:3000 就绪，首页与第 00/05/14 章均返回 HTTP 200（67KB–140KB 完整中文 SSR 页面）。
- practice 练习目录设计严谨：生成 ../pi-practice-05 后确认无 .git 目录、仅保留脚手架与聚焦测试，并生成含清晰首红引导的 LEARNING.md。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| pi-textbook 克隆与依赖安装 | git clone + npm install | clone 2s（9.8M，15 章 / 191 目录项）；npm install 49s（509 packages，node_modules 819M） | Node v22.21.1 / npm 10.9.4 |
| pi-textbook 本地开发服务与静态构建 | npm run dev 启动本地教材服务 | npm run dev 冷启动 5s 就绪，4 个核心路由（/、/learn/prologue、/learn/provider-adapter、/learn/eval-capstone）均返回 HTTP 200；vinext build 耗时 5s | content:build <1s，typecheck 2s |
| pi-textbook 自动化校验套件 | 教材正文、参考实现与渲染测试 | workshop:verify 41/41 通过（2s）；rendered-html 4/4 通过（1s）；learning:verify 19/19 通过（3s）；history:verify 2/2 且 15 个 checkpoint 全一致（2s） | 需先在同级目录克隆 ../pi-course 才能使 learning:verify 全绿 |
| pi 课程分支（@pi/course）安装与测试 | 15 个可运行 checkpoint 与聚焦测试 | clone 5s（74M，course(00)–course(14) 与 course-v1/00–14 标签完整）；npm install 8s（353 packages）；check 2s；test 120/120 通过（3s，test runner 1293.5ms） | 含 @earendil-works/gondolin@0.12.0 的 EBADENGINE 警告但不影响 @pi/course |
| checkpoint 与 practice 练习目录验证 | 一行命令生成无答案练习目录并陪学 | practice 05 生成非 Git 目录（HAS_GIT=NO），附带 LEARNING.md 与仅含签名/脚手架的 provider-adapter.ts；构建即触发预期的 2 处首红类型错误 | 需按 LEARNING.md 先执行 npm install（1s，72 packages） |

### 自愈修复记录
- 远端节点 ubuntu_rtx5060 的容器（node:22-slim 与 local/claude-tokyo:ubuntu24）执行 git clone / curl 连接 GitHub 443 端口超时，且备选节点 orin_64g 仅装有 Node v12.22.9（低于 >=22.13.0 要求）。: 记录节点网络与版本约束后，清理远端临时容器与目录，将纯 Node.js/TypeScript 评测路由切换至具备 Node v22.21.1 与稳定 GitHub/npm 连通性的 mac_headless 无头环境执行。 -> 成功在本地无头沙盒目录完成两个仓库的克隆、安装、测试与服务验证。
- 初次在 pi-textbook 运行 npm run learning:verify 时，tests/practice-sandbox.test.mjs 因同级目录尚未克隆 ../pi-course 而失败（18/19 通过）。: 按 CONTRIBUTING.md 约定在同级目录完成 hahhforest/pi（course/build-your-own-pi 分支）克隆至 ../pi-course 后，重新执行 npm run learning:verify 与 npm run history:verify。 -> learning:verify 19/19 全绿通过，history:verify 2/2 与 15 个 checkpoint 历史一致性校验全部通过。

### 上手提醒 / 踩坑点
- 在 pi-textbook 中运行 npm run learning:verify 与 npm run history:verify 时，默认依赖同级目录下存在 ../pi-course 仓库（否则 practice-sandbox.test.mjs 会报错，需先克隆课程仓库到 ../pi-course 或按 CONTRIBUTING.md 配置对应路径）。
- 在 Node v22.21.1 下对 hahhforest/pi 执行 npm install 会触发可选包 @earendil-works/gondolin@0.12.0 的 EBADENGINE 警告（声明需要 Node >=23.6.0），但不影响 @pi/course 的全部编译与 120 项测试运行。
- 通过 npm run practice 生成隔离练习目录后，源码保持在上一章 parent 状态并注入本章测试与脚手架，直接构建会触发预期的“首红”报错（例如第 05 章缺少 ToolDefinition 等），属于刻意设计的测试驱动学习起点而非仓库故障。

### 拟引用推文草稿
> 想从零手搓编码 Agent 却无从下手的朋友直接冲这套教程，5 秒拉起本地中文教材，120 项测试 3 秒全过改完就能验。记得同级目录先拉好 pi-course 才跑得通校验，练习目录故意留了报错做起点，装完依赖直接开写就行。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/6
