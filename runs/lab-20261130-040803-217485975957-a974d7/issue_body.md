# n8n 开源工作流自动化与 AI 智能体平台

- **全局追踪 ID (`run_id`)**: `lab-20261130-040803-217485975957-a974d7`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/0xGky/status/2127129217485975957
- **原帖作者**: [@0xGky](https://x.com/0xGky)
- **原帖标题/主题**: n8n 开源工作流自动化与 AI 智能体平台
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-11-29T20:07:17.066Z` -> 结束 `2026-11-29T20:19:35.775Z`（耗时 **12.3 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `n8n-io/n8n`（github_repo）
- **提炼验证目标**: Deploy n8n locally via Docker on port 5678, verify the web editor loads at http://localhost:5678, and test creating and executing a basic workflow.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.90 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.05 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.04 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.04 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.02 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

# Hands-On Evaluation Plan: `n8n-io/n8n`

## Target & Scope
- **Repository**: `n8n-io/n8n` (self-hostable workflow automation and AI agent platform)
- **Run ID**: `lab-20261130-040803-217485975957-a974d7`
- **Verification Goal**: Deploy `n8n` inside a compliant disposable Docker container on port `5678`, verify health/settings endpoints and built-in node counts, test CLI and live HTTP Webhook workflow execution, and verify the live web editor UI in a real browser.

## Execution Environment & Tooling
- **Remote Compute Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`, x86_64) inside a disposable container (`local/claude-tokyo:ubuntu24`) launched with `--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, loopback port binding `localhost:5678:5678`, and `/tmp/xrl-lab-20261130-040803-217485975957-a974d7:/work`.
- **Runtime**: Official Node.js LTS `v24.22.3` (Linux x64 `.tar.gz`) extracted into `/work/node24` inside the disposable container, because `n8n@latest` requires Node.js `>=24.0.0`.
- **Browser Verification**: Local `ego-browser` (`Profile 1`, TaskSpace `xrl-lab-20261130-040803-217485975957-a974d7`) over an SSH local port forward to inspect the live web editor and capture screenshots under `/tmp/xrl-lab-20261130-040803-217485975957-a974d7/out/screenshots/`.

## Deployment & Test Steps
1. Prepare local output/screenshot directories and remote temporary work directory.
2. Start the disposable `local/claude-tokyo:ubuntu24` container with required isolation flags and loopback port mapping.
3. Inside the container, download Node.js `v24.22.3`, inspect `n8n-io/n8n` GitHub metadata and `get.n8n.io` install behavior, install `n8n` via npm into `/work/n8n-app`, check its license file, and count built-in node packages.
4. Start the `n8n` server on port `5678` (with local HTTP testing settings and telemetry disabled), measure cold-start boot latency until `/healthz` and `/rest/settings` respond, and measure container/process RAM and loaded node count via `/types/nodes.json`.
5. Import and run a deterministic multi-step workflow (Manual Trigger -> JavaScript Code -> Edit Fields/Set) via `n8n` CLI, then test a live Webhook -> Code -> Respond to Webhook workflow over HTTP.
6. Forward port `5678` over SSH, open the web editor in `ego-browser`, complete local owner onboarding, execute a workflow visually on the canvas, save screenshots, and close the browser TaskSpace cleanly.
7. Stop and remove the disposable remote container and temporary remote directory.
8. Write and validate `execution.md` and `result.json` under `/tmp/xrl-lab-20261130-040803-217485975957-a974d7/out/`.

## Expected Observable Behavior
- `n8n` installs cleanly under Node `v24.22.3` and boots on port `5678` with `/healthz` returning `{"status":"ok"}`.
- CLI workflow execution completes with exit code `0` and deterministic JSON output.
- The web editor UI renders in `ego-browser`, allows local owner setup and interactive workflow execution, and live HTTP webhook requests return computed JSON responses.

## 三、执行过程与自愈记录

# `n8n-io/n8n` 实操评测日志

- **Run ID**: `lab-20261130-040803-217485975957-a974d7`
- **评测目标**: 验证 `n8n-io/n8n` 在 `5678` 端口的本地/容器化部署、健康检查、Web 编辑器界面、内置节点生态规模、CLI 工作流执行及 HTTP Webhook 实时调度能力。
- **执行环境**: `ubuntu_rtx5060` 远端节点（x86_64）上的受限一次性 Docker 容器（镜像 `local/claude-tokyo:ubuntu24`，启用 `--rm`、`--cap-drop=ALL`、`--security-opt=no-new-privileges`、`--pids-limit=256`、`--memory=16g`、`--cpus=8`），配合本机 `ego-browser` 完成可视化浏览器验证。

---

## 1. 仓库元数据与一键安装脚本检查

首先在远端节点检查 `n8n` npm 最新版本元数据、`https://get.n8n.io` 安装脚本内容及 GitHub 仓库元数据。

```text
npm latest metadata:
{'version': '2.49.8', 'engines': {'node': '>=24.0.0'}, 'license': 'SEE LICENSE IN LICENSE.md', 'bin': {'n8n': './bin/n8n'}}

GitHub repo metadata:
{"full_name": "n8n-io/n8n", "stars": 212475, "forks": 61701, "open_issues": 1314, "license": "Other", "default_branch": "master", "size_kb": 903404}
```

检查 `https://get.n8n.io`（脚本版本 `1.4.0`）发现：
1. 官方一键脚本默认通过 Docker Compose 拉起包含主服务与外部 Sandbox 服务（`1.8.1`）的多容器栈，且从 `raw.githubusercontent.com` 下载编排文件（远端服务器实测 `raw.githubusercontent.com` 返回 HTTP 200）。
2. `n8n@2.49.8` 要求 Node.js `>= 24.0.0`，而允许使用的基础镜像中 `node:22-slim` 为 `v22.23.5`，`local/claude-tokyo:ubuntu24` 内置为 `v18.19.1`。

---

## 2. 启动隔离容器并部署 Node.js v24.22.3 与 n8n

在远端节点启动受限一次性容器并绑定回环 `5678` 端口，随后在容器内下载解压官方 Node.js LTS `v24.22.3`（Linux x64）。

```bash
docker run -d --rm \
  --label xrl.run_id=lab-20261130-040803-217485975957-a974d7 \
  --name xrl-lab-20261130-040803-217485975957-a974d7 \
  --cap-drop=ALL --security-opt=no-new-privileges \
  --pids-limit=256 --memory=16g --cpus=8 \
  -p localhost:5678:5678 \
  -v /tmp/xrl-lab-20261130-040803-217485975957-a974d7:/work \
  -w /work local/claude-tokyo:ubuntu24 sleep 7200
```

下载并解压 Node.js `v24.22.3` 耗时 `5.10s`，随后执行 `npm install n8n --no-audit --no-fund --maxsockets=8`：

```text
node24_setup_sec=5.10
v24.22.3
11.19.1
added 2248 packages in 4m
n8n_npm_install_sec=219.38
2.49.8
2.9G	/work/n8n-app/node_modules
```

### 许可协议与内置节点规模核查
读取 `/work/n8n-app/node_modules/n8n/LICENSE.md` 及统计节点清单：

```text
=== LICENSE.md ===
- Source code files that contain ".ee." in their filename or ".ee" in their dirname are NOT licensed under
  the Sustainable Use License.
- Content outside of the above mentioned files or restrictions is available under the "Sustainable Use
  License" Version 1.0 (Fair-Code).

=== BUILT-IN NODE COUNTS ===
n8n-nodes-base/package.json nodes: 445 credentials: 414
@n8n/n8n-nodes-langchain/package.json nodes: 127 credentials: 40
n8n-nodes-base/dist/known/nodes.json keys: 445
```

- 磁盘占用：`2.9G`（2248 个 npm 依赖包，包含 `sqlite3` 与 `isolated-vm` 预编译二进制）。
- 注意到 `n8n` 采用 Sustainable Use License 1.0（Fair-Code）+ 企业版部分源码专属许可，并非传统 OSI 开源协议。

---

## 3. 启动服务、健康检查与资源占用

在容器内后台启动 `n8n start`（使用本地 SQLite 数据目录，关闭遥测及本地 HTTP 测试下的安全 Cookie 强制校验），轮询 `/healthz` 接口测量冷启动耗时：

```text
cold_start_sec=2.55
{"status":"ok"}
```

待内置 SQLite 数据库迁移（首次冷启动自动生成加密密钥并执行初始化迁移）与 JS Task Runner 注册完成后，检查 `/rest/settings` 与进程资源占用：

```text
=== /rest/settings ===
HTTP/1.1 200 OK
{"data":{"settingsMode":"public","defaultLocale":"en","userManagement":{"authenticationMethod":"email","showSetupOnFirstLoad":true,"smtpSetup":false,"passwordMinLength":8},...,"communityNodesEnabled":true,...}}

=== /types/nodes.json (未登录态) ===
http_code=401 size=43
{"status":"error","message":"Unauthorized"}

=== MEMORY & THREADS ===
    PID    PPID   RSS NLWP COMMAND
    348       1 788884  14 n8n start
    377     348 147964   7 n8n task-runner
MEM USAGE / LIMIT: 1.506GiB / 16GiB (PIDS: 22)
```

同时从启动日志中观察到两项重要细节：
1. `Registered runner "JS Task Runner"` 自动启动成功；但日志提示 `Failed to start Python task runner in internal mode. because its virtual environment is missing from this system`，说明内置 Python Code 节点执行器需要系统配置对应 Python 虚拟环境或使用外部 Task Runner 容器。
2. `/types/nodes.json` 节点清单接口默认需要登录鉴权（未登录返回 `401 Unauthorized`）。

---

## 4. CLI 工作流导入与执行（含自愈修复）

构造三步测试工作流 `XRL Hands-On Verification Workflow`（`Manual Trigger` -> `Code (JS)` -> `Edit Fields/Set`），导入并执行：

```text
=== IMPORT WORKFLOW ===
Importing 1 workflows...
Successfully imported 1 workflow.
=== LIST WORKFLOWS ===
xrl-test-wf-001|XRL Hands-On Verification Workflow
```

### 自愈事件 1：CLI 执行与常驻服务的 Task Broker 端口冲突
- **现象**：在 `n8n start` 运行期间直接执行 `n8n execute --id=xrl-test-wf-001`，命令以退出码 `1` 失败，报错：
  `n8n Task Broker's port 5679 is already in use. Do you have another instance of n8n running already?`
- **原因**：`n8n execute` CLI 子进程也会默认尝试监听 `5679` 作为 Task Broker 端口，与后台常驻 `n8n start` 冲突。
- **修复**：为单次 CLI 执行指定独立备选 Task Broker 端口 `5689` 后重新运行。
- **结果**：成功执行（退出码 `0`），耗时 `2.45s`（其中工作流内部运行 `691ms`，JS Code 节点耗时 `667ms`，Set 节点耗时 `19ms`）：

```json
{
  "itemCount": 3,
  "totalMs": 350,
  "avgMs": 116.67,
  "status": "computed_in_js_runner",
  "verified": true,
  "summary": "Processed 3 items in 350ms (avg 116.67ms)"
}
```

随后导入第二个实时 HTTP Webhook 测试工作流 `XRL Live Webhook Demo`（`Webhook (POST)` -> `Code (JS)` -> `Respond to Webhook`），准备在 Web 界面中发布验证。

---

## 5. Web 编辑器可视化验证与实时 Webhook 压测

通过本地端口转发将 `5678` 映射至本机，使用 `ego-browser`（空白沙盒 Profile 1）访问编辑器：

1. **首次访问与 Owner 初始化**：
   - 打开 `http://localhost:5678` 自动跳转到 `/setup`（"Set up owner account"），截图保存至 `/tmp/xrl-lab-20261130-040803-217485975957-a974d7/out/screenshots/01-n8n-setup.png`。
   - 填写本地测试账号信息并提交，进入引导页 `/assistant` 后点击侧栏 Overview 进入 `[REDACTED_PATH]`，确认 CLI 导入的 2 个工作流已可见，截图保存至 `/tmp/xrl-lab-20261130-040803-217485975957-a974d7/out/screenshots/02-n8n-workflows-home.png`。

2. **画布可视化执行验证**：
   - 打开 `XRL Hands-On Verification Workflow` 画布，点击底部 `Execute workflow` 按钮，3 个节点均亮起绿色完成标志并显示 `1 item`，底部弹出 `"Workflow executed successfully"` 提示，截图保存至 `/tmp/xrl-lab-20261130-040803-217485975957-a974d7/out/screenshots/03-n8n-canvas-executed.png`。

3. **工作流发布与登录态节点目录统计**：
   - 打开 `XRL Live Webhook Demo` 画布，点击右上角 `Publish` 按钮并在弹窗确认版本发布，页面提示 `"Workflow published"`。
   - 在已登录浏览器会话下请求 `/types/nodes.json`，实测运行时加载的完整节点定义统计为：

```text
nodesSummary: { ok: true, status: 200, totalDefinitions: 1004, uniqueNames: 925 }
```

4. **实时 HTTP Webhook 端到端调用测试**：
   连续 3 次向已发布的 `POST http://localhost:5678/webhook/xrl-demo` 发送 JSON 请求：

```text
=== WEBHOOK CALL 1 ===
{"ok":true,"count":4,"sum":100,"mean":25,"source":"n8n-webhook"}
http_code=200 time_total=0.043183s
=== WEBHOOK CALL 2 ===
{"ok":true,"count":4,"sum":100,"mean":25,"source":"n8n-webhook"}
http_code=200 time_total=0.017765s
=== WEBHOOK CALL 3 ===
{"ok":true,"count":4,"sum":100,"mean":25,"source":"n8n-webhook"}
http_code=200 time_total=0.021733s

稳态容器内存占用: 1.332GiB / 16GiB (PIDS: 32)
```

- 3 次 Webhook 调用全部返回 HTTP `200` 与精确计算结果，延迟分别为 `43.18ms`、`17.77ms`、`21.73ms`。

---

## 6. 清理与收尾

- 关闭本地 `ego-browser` TaskSpace 与 SSH 端口转发进程。
- 停止并销毁远端一次性 Docker 容器，确认 `docker ps -a --filter label=xrl.run_id=lab-20261130-040803-217485975957-a974d7` 无残留，并删除远端临时目录 `/tmp/xrl-lab-20261130-040803-217485975957-a974d7`。

### 实测截图

![01-n8n-setup.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261130-040803-217485975957-a974d7/screenshots/01-n8n-setup.png?raw=1)
![02-n8n-workflows-home.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261130-040803-217485975957-a974d7/screenshots/02-n8n-workflows-home.png?raw=1)
![03-n8n-canvas-executed.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261130-040803-217485975957-a974d7/screenshots/03-n8n-canvas-executed.png?raw=1)

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261130-040803-217485975957-a974d7/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: n8n 是一个支持自托管的可视化工作流自动化与 AI 智能体编排平台，帮助开发者和团队通过拖拽画布与自定义代码连接各类应用、API 与大模型。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 我们在隔离的 Ubuntu 24 容器中成功安装并运行了 n8n v2.49.8（Node.js v24.22.3），服务在 2.55 秒内通过 /healthz 就绪，Web 编辑器在 5678 端口完整渲染并顺利完成本地初始化与画布可视化运行。实测内置核心与 LangChain 节点共 572 个（运行时加载 925 个唯一节点名 / 1004 条节点定义），CLI 离线执行三步 JS 工作流耗时 2.45 秒，已发布 Webhook 接口 3 次连续请求的端到端延迟稳定在 17.8ms–43.2ms。

### 实测亮点
- 冷启动与运行时响应快：服务在 2.55 秒内通过 /healthz 健康检查，已发布的 Webhook -> JS Code -> Respond to Webhook 三节点链路 3 次连续 HTTP POST 延迟分别为 43.18ms、17.77ms、21.73ms。
- 开发者体验与可观测性完善：支持 JSON 导入导出与 CLI 执行（2.45s 完成 3 节点计算，JS Runner 耗时 667ms），Web 画布实时展示每个节点处理条目数（1 item）及执行状态。
- AI 与常规集成底座扎实：实测安装内置 445 个基础节点（414 个凭据）与 127 个 LangChain AI 节点（40 个凭据），运行时共加载 1004 条节点定义（925 个唯一节点名）。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| n8n 版本与 Node.js 运行时要求 | 快速 Docker 部署启动 | v2.49.8，要求 Node >= 24.0.0（实测使用 Node v24.22.3） | 直接通过 npm 安装或基于旧版 Node 镜像运行需升级至 Node 24+ |
| 安装耗时与依赖磁盘占用 | 一条命令启动 | npm install 耗时 219.38s（2248 个包），node_modules 占用 2.9G | 官方一键脚本实则通过 Docker Compose 拉取主镜像与 1.8.1 外部 Sandbox 镜像 |
| 冷启动与稳态内存占用 | 支持本地 5678 端口运行 | /healthz 就绪耗时 2.55s；稳态容器内存 1.332 GiB（启动迁移期峰值 1.506 GiB，32 个线程/进程） | 包含主进程与 JS Task Runner 子进程 |
| 集成与节点数量 | 1500+ integrations / 9000+ templates | 内置 445 个基础节点 + 127 个 LangChain 节点；运行时 /types/nodes.json 加载 1004 条定义（925 个唯一节点名） | 1500+ 包含社区节点/模板生态，纯内置核心节点与多版本定义合计约千余条 |
| 工作流执行延迟（CLI 与 Webhook） | 创建并执行基础工作流 | CLI 3 节点 JS 工作流总耗时 2.45s（内部运行 691ms）；HTTP Webhook 3 次调用延迟 43.18ms / 17.77ms / 21.73ms | 均返回精确 JSON 计算结果并经画布与 curl 双重验证 |

### 自愈修复记录
- 容器基础镜像内 Node 版本为 v18/v22，而 n8n 2.49.8 要求 Node >= 24.0.0: 在隔离容器内下载官方 Node.js LTS v24.22.3 Linux x64 压缩包并配置到执行路径（耗时 5.10s） -> 成功完成 2248 个 npm 包安装与原生二进制加载
- 主服务运行期间直接执行 n8n execute CLI 报错：Task Broker 端口 5679 已被占用: 为单次 CLI 执行指定独立备选 Task Broker 端口 5689 -> CLI 顺利注册临时 JS Task Runner 并以退出码 0 完成 3 节点工作流执行

### 上手提醒 / 踩坑点
- 许可协议为 Sustainable Use License 1.0（Fair-Code）+ 企业版专属目录限制，并非传统 MIT/Apache OSI 开源协议，商业托管/分发前需核对授权边界。
- n8n 2.x 默认启用内部 Task Runner（端口 5679）：在主服务运行期间执行 n8n execute CLI 会因 5679 端口被占而失败，需为 CLI 单独指定备选 Task Broker 端口；此外内置 Python Code Runner 需额外 Python 虚拟环境或外部 Runner，默认仅 JS Runner 开箱即用。
- 非 HTTPS 的纯本地 HTTP 访问需显式放宽安全 Cookie 限制，否则登录态可能受阻；首次启动必须完成 Owner 账号表单初始化，且 2.x 中激活生产 Webhook 需要点击 Publish 弹窗确认发布。

### 拟引用推文草稿
> 想自托管把 API 和大模型拖成自动化，n8n 很顺手，内置 572 节点省掉胶水代码，Webhook 才 17.8–43.2ms。注意 2.x 要 Node 24+，服务开着跑 CLI 会撞 5679 端口，商用也非 MIT。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/5
