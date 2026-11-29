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
