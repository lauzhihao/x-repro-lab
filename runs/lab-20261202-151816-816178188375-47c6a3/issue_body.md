# 本地多平台内容监控采集与跨平台发布工作台

- **全局追踪 ID (`run_id`)**: `lab-20261202-151816-816178188375-47c6a3`
- **当前终态**: `completed`（实测结论: `repro_with_gotcha`）
- **原帖链接**: https://x.com/0xGky/status/2128016816178188375
- **原帖作者**: [@0xGky](https://x.com/0xGky)
- **原帖标题/主题**: 本地多平台内容监控采集与跨平台发布工作台
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-02T07:17:42.320Z` -> 结束 `2026-12-02T07:54:08.930Z`（耗时 **36.4 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `3441293738/creatorhub`（github_repo）
- **提炼验证目标**: Clone the repository, execute ./start.sh to set up the Python environment, FastAPI service, SQLite database, and browser components, verify the web panel is accessible at http://[REDACTED_IP], and test local UI rendering and core endpoints.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.86 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.07 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.09 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.06 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.04 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.05 | PASS (NO) |

## 二、执行计划

# Hands-on Evaluation Plan: `3441293738/creatorhub`

## 1. Execution Node & Disposable Container
- **Target Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`, x86_64 Linux)
- **Container Image**: `local/claude-tokyo:ubuntu24` (Python 3.12.3, Node.js v18.19.1, Google Chrome 157, `curl`, `tar`, `gzip`)
- **Container Isolation & Limits**:
  - `--rm --label xrl.run_id=lab-20261202-151816-816178188375-47c6a3`
  - `--name xrl-lab-20261202-151816-816178188375-47c6a3`
  - `--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`
  - Bind mount `/tmp/xrl-lab-20261202-151816-816178188375-47c6a3:/work` (working dir `/work`)

## 2. Deployment & Verification Steps
1. **Source Acquisition & Codebase Audit**: Download the `main` archive of `3441293738/creatorhub` inside the container, inspect file/line counts, test coverage, `LICENSE` terms, and core modules (`ai_copywriting.py`, `comment_rules.py`).
2. **Official `./start.sh install` Flow**: Attempt `./start.sh install`; handle minimal container `ensurepip` absence cleanly via bounded self-healing (`--without-pip` + `get-pip.py`), then measure full dependency + Patchright Chromium installation time and disk footprint.
3. **Service Startup & Footprint**: Launch `./start.sh --no-open`, measure readiness latency on `http://[REDACTED_IP]/health`, capture server logs, uvicorn RSS memory, and SQLite (`data/creatorhub.db`) schema.
4. **Functional API, Persistence & Security Verification**:
   - Audit `/openapi.json` routes and tags.
   - Verify core GET endpoints (`/`, `/health`, `/static/workbench.js`, and key `/api/*` endpoints).
   - Perform live SQLite CRUD round-trip tests on local resources via HTTP API and verify DB persistence + cleanup.
   - Verify `LocalAccessMiddleware` rejects non-loopback `Host` headers (HTTP 403).
5. **Headless Browser UI & Screenshot Verification**: Launch Patchright Chromium against `http://[REDACTED_IP]/`, verify zero console/page errors, measure DOM/render metrics, navigate panels, and save screenshots to `/tmp/xrl-lab-20261202-151816-816178188375-47c6a3/out/screenshots/`.
6. **Cleanup**: Remove the disposable container and temporary remote workspace directory.

## 3. Expected Observable Behavior
- FastAPI + Uvicorn service starts cleanly on `http://[REDACTED_IP]` with SQLite auto-initialized.
- Web workbench UI renders completely in headless Chromium with zero runtime JS errors.
- API endpoints and local CRUD operations persist to `data/creatorhub.db`, while non-loopback `Host` access is blocked.

## 三、执行过程与自愈记录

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

### 实测截图

![01_workbench_home.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261202-151816-816178188375-47c6a3/screenshots/01_workbench_home.png?raw=1)
![02_panel_secondary.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261202-151816-816178188375-47c6a3/screenshots/02_panel_secondary.png?raw=1)
![03_panel_settings.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261202-151816-816178188375-47c6a3/screenshots/03_panel_settings.png?raw=1)

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261202-151816-816178188375-47c6a3/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: CreatorHub 是一个基于 Python/FastAPI、SQLite 和 Patchright 浏览器自动化的本地多平台内容管理工作台，面向自媒体矩阵与内容搬运运营者，统一管理抖音、小红书、快手、X 等 11 个平台的账号矩阵、内容监控采集、下载、二创与自动评论。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在隔离 Ubuntu 24.04 容器中完整走通源码部署、Python 依赖及 Patchright Chromium 安装（自愈 pip 与 PyPI 镜像后耗时 113 秒）、FastAPI 启动（3.05 秒就绪）与 Web 面板无头浏览器渲染（0 前端报错）。后端暴露 355 个路径共 403 个 API 操作并自动初始化 50 张 SQLite 表，矩阵分组与通知渠道 CRUD 落库、密钥脱敏及本机回环 Host 防护均实测通过；不过项目采用自定义 Source-Available 协议限制商业使用，且真实采集、二创与 AI 评论需自备各平台登录态、代理与大模型 API Key。

### 实测亮点
- 一键入口设计完善：creatorhub.py 仅用标准库引导，首次运行自动复制 config.yaml、创建 .venv 并安装 Patchright Chromium（全量安装 113 秒，FastAPI 3045ms 启动就绪）。
- 本地工作台功能体量扎实：后端提供 355 条 OpenAPI 路径（403 个操作）与 50 张 SQLite 表，实测 26 个无参核心 GET 接口 1-28ms 返回 200，Chromium 渲染 8429 个 DOM 节点且 0 控制台/页面报错。
- 细节安全与工程化到位：LocalAccessMiddleware 拦截非本机 Host 请求（返回 403），通知凭证返回自动脱敏为 ********，并内置脱敏诊断包导出与风控冷却规则面板。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| 源码归档下载与解压 | git clone 后执行 ./start.sh | 2344ms（压缩包 5.5MB，解压后 18MB） | 含 330 个 .py 文件（162,348 行）、36 个 .js 文件（41,555 行），但仓库内 test_files 为 0 |
| 全量依赖与浏览器安装耗时 | 首次运行 ./start.sh 自动安装环境与浏览器组件 | 113s（.venv 525MB / 47 个包，ms-playwright 缓存 646MB） | 在容器内补齐 ensurepip 并切换腾讯云 PyPI 镜像后测得 |
| FastAPI 服务冷启动就绪时间 | 启动后访问 http://[REDACTED_IP] | 3045ms（/health 返回 200 {"status":"ok"}） | uvicorn 进程 RSS 约 154.3 MB，patchright node 驱动约 156.2 MB |
| API 与数据库初始化规模 | 本地 SQLite + FastAPI 全平台工作台 | OpenAPI 355 路径 / 403 操作；SQLite 50 张表；核心 GET 耗时 0.5-27.8ms | 矩阵分组与通知渠道 API CRUD 均已通过 sqlite3 落库复核 |
| Web 面板无头浏览器渲染 | 在 http://[REDACTED_IP] 打开本地控制台 | load_ms=2030.9ms，DOM 8429 节点，console_errors=0，page_errors=0 | 首次进入会弹出新手向导遮罩，关闭后可正常切换 11 个平台与各功能模块 |

### 自愈修复记录
- 容器镜像缺少 git 命令，无法执行 git clone: 使用 curl 下载 GitHub main 分支 tar.gz 归档并在容器内用 tar 解压到 /work/creatorhub -> 2344ms 完成拉取与解压，目录结构完整
- 首次运行 ./start.sh install 因容器系统 Python 缺少 ensurepip（未装 python3.12-venv）而退出（退出码 1）: 使用 python3 -m venv --without-pip .venv 创建虚拟环境，并通过官方 get-pip.py 脚本安装 pip 后重新执行 ./start.sh install -> 虚拟环境成功初始化并继续进入依赖安装流程
- 容器内访问官方 PyPI 下载停滞（0-815 B/s），阿里云 PyPI 镜像下载大文件仅约 22.6 KB/s，导致 47.7 MB 的 patchright wheel 超时阻塞: 对多镜像测速后将 .venv pip 全局源切换为实测 2.3 MB/s 的腾讯云 PyPI 镜像，清理重建 .venv 后重新计时执行 ./start.sh install -> 全部 Python 依赖与 Patchright Chromium（v149.0.7827.55）在 113 秒内安装成功

### 上手提醒 / 踩坑点
- 非标准开源协议：根目录 LICENSE 为作者自定义的《源码公开许可协议（Source-Available License）》，仅个人非商业用途免费，企业、工作室、MCN 或盈利运营须事先联系作者取得书面确认，并非帖子所称的传统自由开源。
- 精简 Linux 依赖门槛：若系统 Python 缺少 ensurepip（如 Ubuntu 未装 python3.12-venv），./start.sh 会直接失败退出；若系统未安装 npm，安装器会跳过 Node 依赖并提示小红书发布功能暂不可用。
- 开箱空状态与外置依赖：本地启动后默认无账号登录态且 AI 文案总开关关闭（ai_api_key_set=false），实际自动采集、搬运与 AI 撰写评论前，仍需用户自行完成各平台本地登录、配置独立代理池及自备 OpenAI 兼容 API Key；且仓库本身无自动化单元测试。
- 自动化测试提示：前端首页持续维持后台轮询/流连接，使用 Playwright/Patchright 访问时 wait_until='networkidle' 会超时，需改用 'load' 并关闭首次新手向导遮罩。

### 拟引用推文草稿
> 做多平台矩阵和搬运的可以试试这本地工作台，抖音、小红书等 11 个平台收进同一面板，3 秒就能冷启动拉起 50 张表，不用等半天。不过它只对个人非商用免费（商用需授权），Linux 上记得先装 venv 和 npm，不然会报错或少掉小红书发布。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/16
