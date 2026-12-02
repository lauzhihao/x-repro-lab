# CreatorHub (`3441293738/creatorhub`) 实测执行日志

## 1. 评测环境与安全边界
- **执行节点**：`ubuntu_rtx5060`（`x86_64`，Ubuntu 24.04 内核 `7.0.0-43-generic`）
- **一次性隔离容器**：`local/claude-tokyo:ubuntu24`（预装 Python `3.12.3`、Node.js `v18.19.1`、Google Chrome `157.0.8103.78`、`curl`、`tar`、`gzip`；无 `git`、`ensurepip`、`npm`）
- **容器约束参数**：`--rm --label xrl.run_id=lab-20261202-151816-816178188375-47c6a3 --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`

---

## 2. 仓库获取与代码规模盘点（含 Self-Healing #1）

由于隔离容器内未安装 `git`，采用 `curl` 拉取 `main` 分支归档并解压到工作目录 `/work/creatorhub`：

```bash
docker exec xrl-lab-20261202-151816-816178188375-47c6a3 bash -c '
  t0=$(date +%s%3N)
  curl -sSL https://github.com/3441293738/creatorhub/archive/refs/heads/main.tar.gz -o /work/creatorhub.tar.gz
  tar -xzf /work/creatorhub.tar.gz -C /work
  mv /work/creatorhub-main /work/creatorhub
  t1=$(date +%s%3N)
  echo "download_extract_ms=$((t1-t0))"
  ls -lh /work/creatorhub.tar.gz
  du -sh /work/creatorhub
'
```

实际输出：

```text
download_extract_ms=2344
-rw-r--r-- 1 claude claude 5.5M Dec  2 07:22 /work/creatorhub.tar.gz
18M	/work/creatorhub
```

代码规模与测试文件统计：

```text
=== FILE COUNTS & LINES ===
.py: 330 files, 162348 lines
.js: 36 files, 41555 lines
.mjs: 3 files, 135 lines
.css: 9 files, 17417 lines
.html: 12 files, 18297 lines
test_files: 0 []
```

同时审阅了 `LICENSE`、`app/ai_copywriting.py` 与 `app/api/comment_rules.py`：
- `LICENSE` 为自定义《CreatorHub 源码公开许可协议（Source-Available License）》，个人非商业免费，商业/工作室/MCN 运营使用需提前联系作者获得书面确认，并非 OSI 标准开源协议。
- `app/ai_copywriting.py` 与 `app/api/comment_rules.py` 实现了多模式评论生成（`template_only` / `ai_with_fallback` / `ai_only_draft` / `ai_only_skip`）、人设预设（如 `natural_cn`、`friendly_cs`）与正则/关键词过滤。

---

## 3. 执行 `./start.sh install` 安装与自愈排障（Self-Healing #2 & #3）

### 3.1 首次按文档执行 `./start.sh install`

```bash
chmod +x start.sh && ./start.sh install
```

实际输出（自动生成 `config.yaml` 后因系统 Python 缺少 `ensurepip` 退出）：

```text
[CreatorHub] 已生成 config.yaml（后续可在网页设置中调整常用配置）
[CreatorHub] 首次运行：正在创建隔离的 Python 环境 .venv
[CreatorHub] > /usr/bin/python3 -m venv /work/creatorhub/.venv
The virtual environment was not created successfully because ensurepip is not
available.  On Debian/Ubuntu systems, you need to install the python3-venv
package using the following command.

    apt install python3.12-venv

EXIT_CODE=1
```

### 3.2 Self-Healing #2 & #3：补齐 `.venv` pip 并切换高速 PyPI 镜像

1. 在容器内使用 `python3 -m venv --without-pip .venv` 配合 `get-pip.py` 初始化 `.venv` 的 `pip`。
2. 实测官方 PyPI 下载陷入停滞（`0 B/s` ~ `15 KB/s`），阿里云 PyPI 镜像大文件也仅约 `22.6 KB/s`（`patchright` 47.7 MB 耗时过长）。随后在容器内对多个镜像做并发测速，确认腾讯云 PyPI 镜像（`https://mirrors.cloud.tencent.com/pypi/simple/`）可达 `2295.8 KB/s`（实测拉取 wheel 峰值 `9.8 ~ 38.4 MB/s`）。
3. 清理重建 `.venv` 后配置腾讯云镜像并重新执行官方 `./start.sh install`：

```bash
rm -rf .venv
t0=$(date +%s)
python3 -m venv --without-pip .venv
curl -sSL https://bootstrap.pypa.io/get-pip.py | .venv/bin/python - -i https://mirrors.cloud.tencent.com/pypi/simple/
.venv/bin/pip config set global.index-url https://mirrors.cloud.tencent.com/pypi/simple/
./start.sh install
t1=$(date +%s)
echo "total_install_seconds=$((t1-t0))"
```

关键输出（全流程含 47 个第三方包与 Patchright Chromium/Headless Shell/FFmpeg 浏览器组件共耗时 **113 秒**）：

```text
Downloading patchright-1.61.2-py3-none-manylinux1_x86_64.whl (47.7 MB) 2.9 MB/s [REDACTED_IP]
Downloading curl_cffi-0.17.0-cp310-abi3-manylinux2014_x86_64.manylinux_2_17_x86_64.whl (14.1 MB) 36.6 MB/s
Downloading pillow-13.0.0-cp312-cp312-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl (7.1 MB) 38.4 MB/s
FFmpeg (playwright ffmpeg v1011) downloaded to [REDACTED_PATH]/.cache/ms-playwright/ffmpeg-1011
Chrome Headless Shell 149.0.7827.55 (playwright chromium-headless-shell v1228) downloaded to [REDACTED_PATH]/.cache/ms-playwright/chromium_headless_shell-1228
[CreatorHub] 未检测到 Node.js：核心功能可正常使用，小红书发布功能暂不可用
[CreatorHub] 需要该功能时安装 Node.js 18+，再重新运行安装命令
[CreatorHub] 安装完成
total_install_seconds=113
525M	.venv
646M	[REDACTED_PATH]/.cache/ms-playwright
```

生成的 `.venv/.creatorhub-install.json`：

```json
{
  "fingerprint": "de5303564896da94a8a528da6af297d1be1299d07b39a42fb735c65fe1645ed8",
  "node_installed": false,
  "browser_installed": true,
  "python": "3.12"
}
```

> 注：容器虽预装 `node v18.19.1`，但未装 `npm`，而 `creatorhub.py` 通过 `shutil.which("npm")` 判定 Node 依赖安装能力，因此跳过 `npm install` 并提示小红书发布暂不可用。

---

## 4. 启动 FastAPI 工作台与资源占用观测

使用 `./start.sh --no-open` 启动本地服务并轮询 `/health`：

```text
ready_ms=3045 http_code=200
{"status":"ok"}
=== SERVER LOG ===
[CreatorHub] 启动中，按 Ctrl+C 停止；访问地址：http://[REDACTED_IP]（日志保存于 logs/app.log 与 logs/error.log）
[CreatorHub] > /work/creatorhub/.venv/bin/python -m uvicorn app.main:app --host [REDACTED_IP] --port 8000 --no-access-log
2026-12-02 07:49:51.041 | INFO  | engine           | 监控引擎已启动
2026-12-02 07:49:51.046 | INFO  | startup          | 服务初始化就绪 (backend=local | runtimes=0) | logs=/work/creatorhub/logs
2026-12-02 07:49:51.060 | INFO  | server           | Uvicorn running on http://[REDACTED_IP] (Press CTRL+C to quit)
```

进程内存与 SQLite 初始化验证：
- **进程 RSS**：`uvicorn` 主进程 `158,004 KB`（约 154.3 MB），`patchright/driver/node` `159,988 KB`（约 156.2 MB），`creatorhub.py` 启动器 `20,692 KB`（约 20.2 MB）。
- **SQLite 数据库**：自动创建 `data/creatorhub.db`，包含 **50 张表**（49 张业务表 + `sqlite_sequence`），涵盖 `accountwork`、`commentrule`、`commenttask`、`contentrecord`、`contenttranscript`、`danmakuwatch`、`dmautoreplyrule`、`keywordcollectionjob`、`matrixgroup`、`monitortarget`、`proxypool`、`publishtask`、`remixjob`、`riskevent`、`webhooksubscription` 等。

---

## 5. API 接口、SQLite 持久化与安全机制实测

### 5.1 OpenAPI 审计与核心 GET 接口
- `/openapi.json` 共暴露 **355 个路径、403 个 HTTP 操作**（前五大分组：`api/remix` 48、`api/accounts` 32、`api/contents` 21、`api/agent` 20、`api/collections` 18）。
- 对 28 个无路径参数的核心与代表性 GET 端点测试，26 个返回 HTTP 200（另 2 个 `/api/matrix/media-hub/detail` 与 `/api/matrix/media-hub/local-file` 因缺少必填 query 参数按预期返回 HTTP 422）：
  - `GET /` -> `200` (`13.5ms`, `704,270 B`, `text/html`)
  - `GET /health` -> `200` (`0.8ms`, `15 B`)
  - `GET /static/workbench.js` -> `200` (`11.6ms`, `904,739 B`)
  - `GET /api/diagnostics/export.zip` -> `200` (`27.8ms`, `3,102 B` 脱敏诊断包)
  - `/api/diagnostics/summary` 显示：`app_version: "source (0.8.0)"`、`node_available: true`、`ffmpeg_available: true`、`patchright_driver_available: true`、`engine_running: true`
  - `/api/settings` 显示：`ai_enabled: false`、`provider: "openai_compatible"`、`ai_api_key_set: false`（AI 文案与评论需用户自备 OpenAI 兼容接口密钥）

### 5.2 本地回环安全中间件验证（`LocalAccessMiddleware`）
向 `http://[REDACTED_IP]/api/settings` 发送伪造 `Host: evil.example.com` 请求：

```text
Host=evil.example.com -> BLOCKED HTTP 403: {"detail":"当前工作台仅供本机使用，请通过 [REDACTED_IP] 或 localhost 访问"}
```

### 5.3 SQLite CRUD 闭环实测（无真实外网账号依赖）
1. **矩阵分组 `/api/matrix/groups`**：`POST` 创建 `xrl-test-group` 返回 `200` -> 直连 `data/creatorhub.db` 查到 `('xrl-test-group', 'blue', 'verification test group', 'US')` -> `DELETE` 后库内清理为 `None`。
2. **通知渠道 `/api/notifications`**：非支持类型 `webhook` 返回预期 `400` 校验错误（仅支持 `bark` / `dingtalk` / `telegram`）；使用 `bark` 创建测试渠道返回 `200` 且 GET 返回中 `key` 字段自动脱敏为 `"********"` -> `sqlite3` 确认落库 -> `PUT` 更新名称 -> `DELETE` 清理确认库内为 `None`。

---

## 6. Headless Chromium 前端渲染与界面截图

使用虚拟环境中的 `patchright.sync_api` 启动无头 Chromium 访问 `http://[REDACTED_IP]/`（视口 `1440x900`）。首次测试 `wait_until="networkidle"` 超时（因工作台前端维持后台轮询/长连接），改用 `wait_until="load"` 后正常完成渲染：
- 首次进入触发新手向导遮罩（`.wb-sheet-overlay[data-state='open']`），按 `Escape` 关闭后可正常切换全部平台与功能面板。
- 加载耗时 `2030.9ms`（含 1500ms 渲染等待），`8429` 个 DOM 节点，**`console_errors=0`，`page_errors=0`**。
- 实测左侧导航在切换至「抖音」单平台后完整呈现：`指挥概览`、`汇总预览库`、`视频二创`、`账号矩阵`、`主页作品监控`、`关键词采集`、`评论监控`、`弹幕监控`、`数据与私信`、`内容发布`、`自动评论`、`任务队列`、`链接下载`、`风控中心`、`通知渠道`、`系统设置`。

已保存并人工核验以下 3 张 UI 截图：
- 主界面指挥概览：`/tmp/xrl-lab-20261202-151816-816178188375-47c6a3/out/screenshots/01_workbench_home.png`
- 抖音单平台「自动评论」面板：`/tmp/xrl-lab-20261202-151816-816178188375-47c6a3/out/screenshots/02_panel_secondary.png`
- 「系统设置」面板：`/tmp/xrl-lab-20261202-151816-816178188375-47c6a3/out/screenshots/03_panel_settings.png`

---

## 7. 清理与收尾

已销毁并确认清理全部带标签 `xrl.run_id=lab-20261202-151816-816178188375-47c6a3` 的远程容器（含测试镜像残留容器 `d47607aaec14`）及远程临时目录 `/tmp/xrl-lab-20261202-151816-816178188375-47c6a3`。
