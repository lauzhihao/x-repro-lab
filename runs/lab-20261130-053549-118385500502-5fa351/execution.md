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
