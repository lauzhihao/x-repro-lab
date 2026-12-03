# `cline/cline` 实测执行日志

- **Run ID**: `lab-20261203-123557-150876708942-e484ff`
- **目标节点**: `ubuntu_rtx5060`（NVIDIA GeForce RTX 5060 8151 MiB，驱动 `580.159.03`）
- **隔离原则**: 所有构建、克隆、安装、本地模型推理与测试均在一次性 `--rm` 容器内完成；未向远端容器挂载或传递任何个人 API Key 或本地 AI 登录会话。

---

## 一、环境探测与容器自愈切换

1. 先检查远端节点 GPU 与可用镜像，并验证 GitHub API 仓库实时数据与 npm 注册表元数据：

```bash
curl -s https://api.github.com/repos/cline/cline | python3 -c "import sys,json; d=json.load(sys.stdin); print({k:d.get(k) for k in ['full_name','stargazers_count','forks_count','open_issues_count','pushed_at','default_branch']}); print('license:', (d.get('license') or {}).get('spdx_id'))"
```

```text
{'full_name': 'cline/cline', 'stargazers_count': 72039, 'forks_count': 8012, 'open_issues_count': 1831, 'pushed_at': '2026-12-03T02:56:19Z', 'default_branch': 'main'}
license: Apache-2.0
```

2. 最初按计划启动 `node:22-slim`（`--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --gpus all`）：
   - **自愈事件 1**：`apt-get` 默认使用 `/var/cache/apt/archives/partial` 触发 `Permission denied`（受 `--cap-drop=ALL` 限制），通过指定 `/tmp` 可写缓存与列表目录完成 `git`、`curl`、`ca-certificates`、`zstd`、`jq` 安装。
   - **自愈事件 2**：挂载 `/work` 宿主机目录权限在 `--cap-drop=ALL` 下不可写，在远端临时目录执行 `chmod 0777` 后解除。
   - **自愈事件 3（切换基础镜像）**：在 `node:22-slim` 内执行 `git clone --depth 1 https://github.com/cline/cline.git` 长时间停留在 `120K`，改用 `curl` 拉取源码归档也出现 `curl: (28) Connection timed out after 60000 milliseconds`。而在容器内探测项目主页时，也复现了原帖提及的官网连接问题：

```text
curl: (28) Operation timed out after 8001 milliseconds with 0 bytes received
HTTP/1.0 308 Permanent Redirect
curl: (35) Recv failure: Connection reset by peer
```

3. 验证 `local/claude-tokyo:ubuntu24` 可直连 GitHub 与 Node.js 官方分发站（HTTP 200/302/307），遂重建容器为 `local/claude-tokyo:ubuntu24`，并从官方下载安装 Node.js `v22.21.1`（`.tar.gz`，耗时 `51s`）：

```bash
curl -fsSL https://nodejs.org/dist/v22.21.1/node-v22.21.1-linux-x64.tar.gz -o /work/node22.tar.gz
mkdir -p /work/node22
tar -xzf /work/node22.tar.gz --strip-components=1 -C /work/node22
node -v && npm -v
```

```text
v22.21.1
10.9.4
NODE_INSTALL_SECONDS=51
```

---

## 二、仓库源码核验（`cline/cline`）

使用 `curl --http1.1`（自愈解决一次 HTTP/2 传输中断 `curl: (56)`）在 `4s` 内下载并解压 `cline/cline` 主分支源码包（40.2 MB 压缩包，解压后 `86M`），核验 Apache-2.0 协议、目录结构及各端版本号：

```bash
curl -fSL --http1.1 --retry 3 --retry-delay 2 -C - https://github.com/cline/cline/archive/refs/heads/main.tar.gz -o /work/cline-main.tar.gz
mkdir -p /work/cline-repo && tar -xzf /work/cline-main.tar.gz --strip-components=1 -C /work/cline-repo
du -sh /work/cline-repo && head -n 5 /work/cline-repo/LICENSE
ls -d /work/cline-repo/apps/cli /work/cline-repo/apps/vscode /work/cline-repo/apps/examples/desktop-app /work/cline-repo/sdk /work/cline-repo/docs
```

```text
REPO_FETCH_SECONDS=4
86M	/work/cline-repo
                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/
/work/cline-repo/apps/cli
/work/cline-repo/apps/examples/desktop-app
/work/cline-repo/apps/vscode
/work/cline-repo/docs
/work/cline-repo/sdk
```

核验核心包 `package.json`：
- 根工作区：`@cline/packages`（要求 Node `>=22`、Bun `1.4.2`）
- CLI：`@cline/cli` `3.0.76`（`Apache-2.0`，Node `>=22`）
- VS Code 扩展：`claude-dev` `4.1.28`（`Apache-2.0`）
- SDK：`@cline/sdk`、`@cline/core`、`@cline/agents`、`@cline/llms`、`@cline/shared`、`@cline/ui` 均为 `0.2.2`（`Apache-2.0`，Node `>=22`）

---

## 三、全局安装 Cline CLI 与未授权校验

执行 `npm i -g cline` 并检查版本、磁盘体积、`doctor` 输出及未配置 Key 时的默认行为：

```bash
npm i -g cline
cline --version
du -sh /work/node22/lib/node_modules/cline
cline doctor
cline --data-dir /work/cline-unauth --yolo -t 20 "say hi"
```

```text
added 310 packages in 3m
NPM_INSTALL_EXIT=0 INSTALL_SECONDS=204
3.0.76
409M	/work/node22/lib/node_modules/cline
--- cline doctor ---
cli version 3.0.76
core version n/a
hub url none
hub healthy no
--- unauth test ---
error: Unauthorized: Please make sure you're using the latest version of Cline and re-authenticate your Cline account.
UNAUTH_EXIT=1
```

实测证实：Cline 客户端本身开源免费，但默认 `cline` 提供商不带隐藏免费额度，未配置认证或本地模型时直接以退出码 `1` 拒绝执行。

---

## 四、容器内自建本地推理服务（Ollama + RTX 5060）

1. 在无系统级 `zstd` 命令的 `local/claude-tokyo:ubuntu24` 容器内，下载 Ollama `0.40.19`（`1.6G`，耗时 `34s`），利用 Node 22 内置 `zlib.createZstdDecompress()` 管道解压为 `2.5G`（耗时 `7s`），启动本地服务于 `localhost:11434`：

```text
DOWNLOAD_SECONDS=34
EXTRACT_SECONDS=7
Warning: client version is 0.40.19
2.5G	/work/ollama
local service ready on try 2 (HTTP 200)
```

2. 显存与本地模型选型自愈记录：
   - 宿主机 RTX 5060 总显存 `8151 MiB`，测试期间约 `5.3 GiB` 被宿主机外部进程占用，容器可用空闲显存约 `2265–2383 MiB`，导致 4B–7B 模型均为 CPU/GPU 混合分层加载。
   - 最初拉取 `qwen3:4b`（`2.5 GB`，拉取耗时 `137s`）：16K 上下文下仅加载 `9/37` 层到 GPU（`52%/48% CPU/GPU`，单次工具探针 `65.48s`）；调至 8K 上下文后提升至 `31%/69% CPU/GPU`（`21.3 t/s`）。但在 Cline CLI 传入 `--thinking none`（`thinking=off`）时，Ollama `qwen3:4b` 模板仍强制注入思考链并输出数千 token `[thinking]`，两次分别在 `300s` 和 `420s` 超时中止（第 2 轮中止）。
   - 随后尝试拉取非思考模型 `qwen2.5-coder:3b`（`1.9 GB`，拉取耗时 `182s`）：虽未超时，但在 Cline 复杂工具提示下输出 Markdown 围栏 JSON 文本而非原生 `<tool_call>`，并陷入 `submit_and_exit` 重复循环。
   - 尝试通过自定义 Modelfile `qwen3-nothink` 预闭合空思考块，单轮探针 `14.15s` 通过（`eval_count=232`），但接入 Cline 完整 Agent 提示后仍在第 2 轮触发思考链并于 `240s` 超时。
   - 最终拉取非思考 7B 工具模型 `qwen2.5:7b`（`4.7 GB`，拉取耗时 `239s`）：期间发现开启 `q4_0` KV 缓存量化会导致 Qwen2.5 输出乱码，自愈切回 `q8_0` KV 缓存后，工具调用探针 `4.26s` 成功返回标准结构化 `tool_calls`（`eval_count=21`）。

```text
PROBE_Q8_SEC= 4.26 eval_count= 21 tool_calls= [{'id': 'call_b0gwfh6c', 'function': {'index': 0, 'name': 'get_weather', 'arguments': {'city': 'Tokyo'}}}] content= ''
NAME          ID              SIZE      PROCESSOR          CONTEXT    RUNNER      UNTIL
qwen2.5:7b    845dbda0ea48    1.7 GB    26%/74% CPU/GPU    8192       llamacpp    4 minutes from now
```

---

## 五、Cline CLI 无头模式实测（Headless）

### 1. 配置本地提供商（实测 Gotcha）

执行快捷配置命令 `cline auth` 对接 Ollama 时报错（要求必须传 API Key）：

```bash
cline auth --data-dir /work/cline-data --provider ollama --modelid qwen2.5:7b --baseurl http://localhost:11434
```

```text
error: auth quick setup requires --apikey <key>
AUTH_EXIT=1
```

绕过方式：无需 `cline auth`，直接在每次运行 `cline` 时传入 `--provider ollama --model qwen2.5:7b` 即可直连本地 `localhost:11434`。

### 2. Test A：无头文件编辑与终端命令执行（`--yolo -v`）

构造示例项目 `/work/sample-project`（`calculator.js` 中 `multiply(a, b)` 故意写成 `return a + b;`，`test.js` 断言 `multiply(6, 7) === 42`），基线执行退出码为 `1`（`AssertionError: 13 !== 42`）。

随后以 `qwen2.5:7b` 执行无头修复与扩展任务（注意若通过脚本管道调用 `cline` 需重定向标准输入为空设备，否则 `cline` 会把后续脚本行当成管道输入读取）：

```bash
cline --data-dir /work/cline-data --cwd /work/sample-project --provider ollama --model qwen2.5:7b --yolo -v -t 240 \
  "Run 'node test.js' to inspect the failing test, fix the bug in calculator.js, add a new exported power(base, exp) function to calculator.js with a corresponding test in test.js, and run 'node test.js' again to verify all tests pass."
```

实测结果：
- Cline CLI 完整驱动了多轮工具链：`run_commands`（执行 `node test.js` 拿到报错）、`read_files`（读取两个文件）、`editor`（写入修改）、再次 `run_commands`。
- **7B 本地模型实测限制**：`qwen2.5:7b` 在调用 `editor` 时将 `read_files` 输出中的行号前缀（如 `16 | function power...`）一并复制进代码正文，导致 `SyntaxError: Unexpected token 'return'`，在 15 轮迭代、`241s` 后触发超时退出（`TEST_A_EXIT=1`），独立验证 `node test.js` 仍失败（`INDEP_TEST_EXIT=1`）。
- 额外补充一次单点修复测试（仅修复 `multiply`），`8s` 后返回 `error: Model returned empty response`（`FOCUSED_EDIT_EXIT=1`）。

### 3. Test B：结构化 NDJSON 流式输出（`--json --yolo`）

恢复干净的 `calculator.js` 后，运行只读任务验证 `--json` 输出通道：

```bash
cline --data-dir /work/cline-data --cwd /work/sample-project --provider ollama --model qwen2.5:7b --json --yolo -t 90 \
  "Read /work/sample-project/calculator.js and list its exported function names only. Do not edit any files." > /work/json-clean.ndjson
```

```text
CLEAN_JSON_EXIT=0 CLEAN_JSON_SECONDS=39
CLEAN_NDJSON_LINES: 195
CLEAN_EVENT_TYPES: {'agent_event': 194, 'run_result': 1} BAD_LINES: 0
TAIL: {"ts":"2026-12-03T05:53:53.177Z","type":"agent_event","event":{"type":"done","reason":"completed","text":"Submission recorded (verified): Read and verified the content of calculator.js. The functions add, subtract, and multiply are correctly defined and export
TAIL: {"ts":"2026-12-03T05:53:53.181Z","type":"run_result","finishReason":"completed","iterations":3,"usage":{"inputTokens":8689,"outputTokens":369,"cacheReadTokens":0,"cacheWriteTokens":0,"totalCost":0}
```

共输出 `195` 行 NDJSON，逐行 JSON 解析 `0` 报错，`3` 轮迭代耗时 `39s` 正常完成（输入 `8,689` / 输出 `369` tokens，总花费 `$0`）。

### 4. Test C：会话历史与状态持久化

检查 `/work/cline-data/sessions/` 目录可见每次会话均已落盘 `.json` 与 `.messages.json` 文件，但执行 `cline --data-dir /work/cline-data history` 仍输出 `No history found.`（退出码 `0`）。

---

## 六、`@cline/sdk` 编程调用实测

1. 在 `/work/sdk-test` 安装 `@cline/sdk`（实测版本 `0.2.2`，耗时 `65s`，安装 308 个依赖包）：

```bash
npm init -y && npm install @cline/sdk
```

2. **文档差异发现**：仓库 `sdk/README.md` 示例写的是构造参数 `onEvent` 与返回值 `result.text`，但检查实际安装的 `@cline/agents/dist/agent-runtime.d.ts` 与 `@cline/shared/dist/agent.d.ts` 后发现，实际 API 为 `agent.subscribe((event) => ...)` 和 `result.outputText`。

3. 编写 `/work/sdk-test/verify-sdk.mjs`，通过 `Agent` 与 `createTool` 注册自定义工具 `compute_project_tag` 并连接本地 Ollama `qwen2.5:7b`：

```bash
node /work/sdk-test/verify-sdk.mjs
```

```json
{
  "elapsedSec": 5.33,
  "toolInvoked": true,
  "receivedInput": {
    "count": 6,
    "name": "cline"
  },
  "status": "completed",
  "iterations": 2,
  "outputText": "The exact returned tag from calling compute_project_tag with the name 'cline' and count 6 is CLINE-42.",
  "usage": {
    "inputTokens": 452,
    "outputTokens": 54,
    "cacheReadTokens": 0,
    "cacheWriteTokens": 0,
    "reasoningTokenCount": 0,
    "totalCost": 0
  },
  "eventCounts": {
    "run-started": 1,
    "message-added": 4,
    "turn-started": 2,
    "tool-call-delta": 1,
    "usage-updated": 2,
    "assistant-message": 2,
    "tool-started": 1,
    "tool-finished": 1,
    "turn-finished": 2,
    "assistant-text-delta": 26,
    "run-finished": 1
  }
}
SDK_RUN_EXIT=0 SDK_WALL_SECONDS=6
```

`@cline/sdk` 仅用 `5.33s`（2 轮迭代、452 输入 / 54 输出 tokens）即完成自定义工具调用与流式事件回调，准确返回 `CLINE-42`。

---

## 七、远端资源清理

测试结束后已删除远端一次性容器与临时工作目录并复核为空：

```text
CONTAINER ID   IMAGE     COMMAND   CREATED   STATUS    PORTS     NAMES
ls: 无法访问 '/tmp/xrl-lab-20261203-123557-150876708942-e484ff': 没有那个文件或目录
```
