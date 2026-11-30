# 乔木 UI 学习 Antigravity 插件与设计复刻工作台

- **全局追踪 ID (`run_id`)**: `lab-20261130-154738-046705098824-7a1c00`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/vista8/status/2127304046705098824
- **原帖作者**: [@vista8](https://x.com/vista8)
- **原帖标题/主题**: 乔木 UI 学习 Antigravity 插件与设计复刻工作台
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-11-30T07:47:03.256Z` -> 结束 `2026-11-30T07:54:16.174Z`（耗时 **7.2 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `joeseesun/qiaomu-ui-learn-agy`（github_repo）
- **提炼验证目标**: Clone joeseesun/qiaomu-ui-learn-agy, run npm install and npm run check to verify the 21 tests and dist/app.html build, validate the plugin with agy plugin validate . --strict if Antigravity CLI is present, and test the bundled MCP server (dist/mcp-server.mjs) tools such as ui_learn_search and ui_learn_notes locally.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.99 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.87 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.09 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.05 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.03 | PASS (NO) |

## 二、执行计划

# Evaluation Plan: `joeseesun/qiaomu-ui-learn-agy`

- **Run ID**: `lab-20261130-154738-046705098824-7a1c00`
- **Target Repo**: `https://github.com/joeseesun/qiaomu-ui-learn-agy`

## Execution Environment & Tools
1. **Primary Build & Test Node (`ubuntu_rtx5060` via SSH `ubuntu-rtx5060`)**:
   - Ephemeral Docker sandbox using `node:22-slim` (Node.js v22.23.5, npm 10.9.9, tar).
   - Security & resource flags: `--rm --name xrl-lab-20261130-154738-046705098824-7a1c00 --label xrl.run_id=lab-20261130-154738-046705098824-7a1c00 --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -v /tmp/xrl-lab-20261130-154738-046705098824-7a1c00:/work -w /work`.
   - Fetch repository archive via Node 22 native `fetch` + `tar -xzf` (no `git`/`curl` in `node:22-slim`).
2. **Secondary CLI Validation (`mac_headless`)**:
   - Local `agy` CLI (`1.5.20`) strictly in read-only/headless mode inside `/tmp/xrl-lab-20261130-154738-046705098824-7a1c00/work` (no GUI windows, no mutation of `~/.gemini/config/plugins`).

## Verification Steps & Expected Outcomes
1. **Fetch & Static Audit**: Download `main.tar.gz`, inspect repository structure, `plugin.json`, `.mcp.json`, build/verify scripts, pre-built `dist/app.html` (~3.92 MiB) and `dist/mcp-server.mjs` sizes/SHA-256, and verify zero third-party runtime imports in `dist/mcp-server.mjs`.
2. **Zero-Dependency MCP Server Live Smoke Test (before `npm install`)**: Start `node dist/mcp-server.mjs --data-dir /work/mcp-data` over stdio, verify `initialize`, `tools/list`, `resources/list`, `resources/read`, `ui_learn_search` (EN/ZH queries), `open_ui_learn`, `ui_learn_notes` (CRUD + path traversal & symlink escape rejection), `host_rpc` (state persistence & optimistic revision lock), and audit exact bundled dataset counts (13,561+ gallery items, 184 categories, 62 components, 44 styles, 106 specimens).
3. **Full Build & Test Suite (`npm install && npm run check`)**: Install devDependencies, run `npm run build`, `npm test` (expected 21 passing tests), and `node scripts/verify-plugin.mjs`. Compare rebuilt `dist/` SHA-256 checksums against pre-committed artifacts.
4. **Antigravity Plugin Strict Validation**: Clone repo locally to `/tmp/.../work/qiaomu-ui-learn-agy` and run `agy plugin validate . --strict` (expected exit code 0, 0 errors, 0 warnings) plus `agy plugin validate <url> --strict`.
5. **Standalone UI Inspection**: Check whether `dist/app.html` supports standalone browser rendering without an MCP App host bridge; if supported, capture screenshots via `ego-browser` (`Profile 1`); otherwise document the host-bridge requirement.
6. **Cleanup & Final Artifacts**: Remove remote `/tmp/xrl-lab-20261130-154738-046705098824-7a1c00` and verify no leftover containers; write `execution.md` and `result.json`.

## 三、执行过程与自愈记录

# 实操评测日志：`joeseesun/qiaomu-ui-learn-agy`

- **Run ID**：`lab-20261130-154738-046705098824-7a1c00`
- **评测时间**：2026-11-30 15:47 – 15:54 CST
- **执行环境**：
  - 远端构建与测试沙箱（`ubuntu_rtx5060`）：`node:22-slim`（Node.js `v22.23.5`、npm `10.9.9`、`tar`），带 `--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8` 一次性容器。
  - 本地 CLI 校验（`mac_headless`）：`agy` `1.5.20`、`node` `v22.21.1`（仅无头只读校验，未修改本地插件目录）。

---

## 1. 拉取仓库与静态安全/结构审计（无 `node_modules` 状态）

`node:22-slim` 基础镜像不含 `git` 与 `curl`，因此使用容器内 Node.js 22 原生 `fetch` 拉取仓库归档并使用 `tar` 解压。首次尝试在宿主机新建挂载目录时遇到容器内写入权限报错（`EACCES: permission denied`），随后对工作目录赋权 `chmod 777` 后自愈通过。

```text
Downloaded: 3818807 bytes in 2802ms
/work/repo/dist:
-rw-rw-r--  1 root root 4115299 Nov 30 07:22 app.html
-rwxrwxr-x  1 root root 1674173 Nov 30 07:22 mcp-server.mjs
```

记录预编译产物的 SHA-256 与静态依赖审计：

```text
c56283a1a06a55603f8368ea8cf6f825b6f2de0d73d1fb4d78426071084aefba  /work/repo/dist/app.html
05de79e2282806340533196f1d0a0a63035fc0dd52f57a85480003503705556a  /work/repo/dist/mcp-server.mjs

Static imports: [
  'node:fs',
  'node:path',
  'node:readline',
  'node:url',
  'node:os',
  'node:fs/promises',
  'node:crypto'
]
Dynamic imports: []
```

安全边界审计确认：
- `dist/mcp-server.mjs` 仅导入 7 个 `node:*` 内置模块，零第三方运行时依赖。
- `src/source.js` 严格校验 `https://agent.kombai.com/kombai-inspiration-library/(app-pages|sections)/...` 白名单路径，设置 `redirect: "error"`、15 秒超时与 2 MB 上限。

---

## 2. 零依赖开箱 MCP Server 实测与数据集清点（执行 `npm install` 前）

在确认 `/work/repo/node_modules` 不存在（`false`）的条件下，直接启动 `node /work/repo/dist/mcp-server.mjs --data-dir=/work/mcp-data`，通过 stdio JSON-RPC（换行分隔）实测全链路工具与边界：

```text
node_modules exists before test: false
1. initialize: 59ms {"protocolVersion":"2025-06-18","capabilities":{"tools":{},"resources":{}},"serverInfo":{"name":"qiaomu-ui-learn-agy","version":"0.1.0"}}
2. tools/list: 0ms [
  { name: 'open_ui_learn', visibility: 'default(model+app)', entrypoints: ['aux_pane', 'global'] },
  { name: 'ui_learn_search', visibility: 'default(model+app)' },
  { name: 'ui_learn_notes', visibility: 'default(model+app)' },
  { name: 'host_rpc', visibility: ['app'] }
]
3. resources/read: 58ms {
  uri: 'ui://qiaomu-ui-learn/app.html',
  mimeType: 'text/html;profile=mcp-app',
  htmlBytes: 4115299,
  csp: {
    resourceDomains: [ 'https://kombai-assets.b-cdn.net', 'https://agent.kombai.com' ],
    frameDomains: [ 'https://agent.kombai.com', 'https://player.vimeo.com' ]
  }
}
```

### 检索实测（中英文查询）

```text
4. search("文字乱序", all): 10ms -> dict: ['text-scramble (文本乱序（Decode 效果）)', ...], styles: ['minimalism', 'swiss-style', 'cyberpunk'], designs: []
4. search("Scramble", dictionary): 1ms -> dict: ['text-scramble (文本乱序（Decode 效果）)']
4. search("Neo-Brutalism", styles): 0ms -> styles: []
4. search("SaaS Dashboard", gallery): 3ms -> designs: []
4. search("Bento", all): 5ms -> dict: ['bento-grid (便当网格（Bento Grid）)'], designs: ['bento-grid:0 [sections] OCTA', 'bento-grid:1 [sections] Tórshavn', 'bento-grid:2 [sections] Loomline']
```

补充对照检索发现：`ui_learn_search` 采用精确子串与全词匹配，不做连字符或词组宽松归一化——`plugin.json` 示例提示词中的 `"Neo-Brutalism"` 命中为空，而去掉连字符搜 `"brutalism"` 可命中 `['web-brutalism', 'neobrutalism']`；搜 `"SaaS Dashboard"` 命中为空，单搜 `"Dashboard"` 可命中 `['dashboard:0 (Dashboard)', ...]`。

### 笔记安全边界与 `host_rpc` 乐观锁实测

```text
6a. notes write/list/read: write -> etag 46084f49...; readTextMatch: true; diskFileExists: true
6b. notes traversal attempt ("../escape.md"): { isError: true, msg: 'Choose a relative path inside the notes folder' }
6c. notes symlink read attempt ("evil-link.md" -> /etc/hostname): { isError: true, msg: 'Symbolic links are not followed' }
7. host_rpc:
   load -> { ok: true, value: { revision: 0, data: {} } }
   save1 (rev 0) -> { ok: true, value: { revision: 1, data: { language: 'zh', favorites: ['pages/saas/1'] } } }
   conflict (stale rev 0) -> { ok: false, error: 'Another window saved changes. Reopen this panel before saving.' }
   badMethod ("execShell") -> { msg: 'Unknown host_rpc method: execShell' }
```

### 数据集精确条目盘点

```text
catalogVersion: 2 (generated: '2026-10-06')
catalogTotalField: 13561
catalogCatsCount: 184
itemsSum: 13561
dictionaryEntries: 62
styleEntries: 44
demosKeys: 107 (覆盖全部 62 个组件 + 44 个风格共 106 个交互标本映射，另含 1 个 focus-ring-web.html)
```

---

## 3. 依赖安装、全量构建、测试与一致性校验（`npm install && npm run check`）

在远端 `node:22-slim` 容器内执行 `npm install --no-audit --no-fund` 与 `npm run check`：

```text
added 68 packages in 26s
npm_install_ms=25628

> qiaomu-ui-learn-agy@0.1.0 build
> node scripts/build.mjs
Built qiaomu-ui-learn-agy@0.1.0 -> dist/mcp-server.mjs + dist/app.html (3.92 MiB)

> qiaomu-ui-learn-agy@0.1.0 test
> node --import tsx --test tests/*.test.mjs
# tests 21
# suites 0
# pass 21
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6605.14772

Verified qiaomu-ui-learn@0.1.0 (app.html 3.92 MiB)
npm_check_ms=7067

=== Post-build sha256 & sizes ===
c56283a1a06a55603f8368ea8cf6f825b6f2de0d73d1fb4d78426071084aefba  dist/app.html
05de79e2282806340533196f1d0a0a63035fc0dd52f57a85480003503705556a  dist/mcp-server.mjs
dist/app.html 4115299 bytes
dist/mcp-server.mjs 1674173 bytes
```

构建产物完全可复现：重新构建后的 `dist/app.html` 与 `dist/mcp-server.mjs` 与仓库预提交二进制文件 SHA-256 哈希**逐字节一致**。

---

## 4. 本地 `agy` CLI 严格校验与前端挂载检查

在本地 macOS 无头终端浅克隆仓库（`--depth 1` 耗时 `2379ms`，提交 `3197b053ab4f4a82fdf1611e7459a27dafdac686`，工作区总大小 `14M`，`.git` 为 `3.8M`），执行 `agy plugin validate`：

```text
=== agy plugin validate . --strict ===
Validating qiaomu-ui-learn (plugin.json)

  skills 1 · agents 0 · rules 1 · hooks 0 · mcpServers 1 · sidecars 0

✔ Validation passed

=== agy plugin validate . --strict --json ===
{
  "dir": ".",
  "manifest": "plugin.json",
  "name": "qiaomu-ui-learn",
  "agentPluginsSpec": false,
  "components": {
    "agents": 0,
    "hooks": 0,
    "mcpServers": 1,
    "rules": 1,
    "sidecars": 0,
    "skills": 1
  },
  "findings": []
}
```

此外对远程 GitHub URL 直接运行 `agy plugin validate https://github.com/joeseesun/qiaomu-ui-learn-agy --strict` 同样返回退出码 `0` 与 `Validation passed`。

经核查 `src/agy/app-entry.jsx`，前端 `dist/app.html` 在挂载时调用 `mcpApp.connect()`（通过 `postMessage` 与 Antigravity MCP App 宿主桥通信），独立浏览器直接打开无宿主响应时会停留在 `Loading Qiaomu UI Learn…`，因此未在独立浏览器中强行截图。

---

## 5. 环境清理与自愈记录

1. **目录权限自愈**：远端容器内 `node:22-slim` 对新建宿主机挂载目录无写权限，通过 `chmod 777` 解决。
2. **清理残留文件**：容器内生成的文件属主为容器 `root`，宿主机 `rm -rf` 提示权限不足；通过再次启动同一标签一次性容器执行 `rm -rf /work/*` 后再删除宿主机目录，并确认 `docker ps -a --filter label=xrl.run_id=lab-20261130-154738-046705098824-7a1c00` 返回空、临时目录已完全清除；本地克隆副本亦已清理。

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261130-154738-046705098824-7a1c00/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 这是一个面向 Antigravity 的零运行时依赖 MCP App 插件，内置 13,561 套 UI 设计索引、62 个交互组件词典、44 种视觉风格图鉴与审美测验，支持在侧边栏浏览标本并将复刻 Prompt 直接发送给编程 Agent。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在远端 Node.js 22 沙箱与本地 Antigravity CLI 1.5.20 上完整实测通过：仓库预编译的 dist/mcp-server.mjs 在无 node_modules 条件下 59ms 完成冷启动并响应检索、笔记与状态持久化调用；npm install（68 个包，25.6s）后执行 npm run check（7.07s）全部 21 项测试通过且构建产物与预提交文件 SHA-256 逐字节一致，agy plugin validate --strict 零告警通过。

### 实测亮点
- 真正零运行时依赖开箱即用：dist/mcp-server.mjs 仅导入 7 个 node:* 内置模块，无 node_modules 时 initialize 耗时 59ms、读取 4,115,299 字节（3.92 MiB）app.html 耗时 58ms、ui_learn_search 响应 0-10ms。
- 构建与测试完全可复现：npm run check（7.07s）通过全部 21/21 项测试（6.61s），重新打包的 dist/app.html 与 dist/mcp-server.mjs 与仓库预提交产物 SHA-256 逐字节一致。
- 安全边界实现扎实：ui_learn_notes 明确拦截路径穿越（../escape.md）与软链接读取，host_rpc 基于 revision 实现乐观锁防并发覆盖，agy plugin validate . --strict 返回 findings: []。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| 测试套件通过率与耗时 | 21 项测试全部通过 | 21/21 通过，0 失败/跳过，测试耗时 6605.15 ms（npm run check 总耗时 7067 ms） | 在 node:22-slim 沙箱内运行 |
| 单文件前端产物大小 | dist/app.html 3.92 MiB | 4,115,299 字节（3.92 MiB），与重编译产物 SHA-256 完全一致 | dist/mcp-server.mjs 为 1,674,173 字节 |
| 内置数据集规模 | 13,561+ 设计参考、184 分类、62 组件词典、44 视觉风格、106 标本 | 13,561 条设计、184 分类、62 组件、44 风格、106 对应标本（demos.json 共 107 个 HTML 键） | 核对自 data/catalog.json、learnui.json 与 demos.json |
| Antigravity 插件严格校验 | agy plugin validate . --strict（0 警告通过） | 本地目录与 GitHub URL 校验均返回 exit 0，findings: []（skills:1, rules:1, mcpServers:1） | 本地 agy CLI 1.5.20 |
| MCP Server 零依赖冷启动与检索延迟 | 无需 npm install 即可启动 | 无 node_modules 下 initialize 59ms，resources/read 58ms，ui_learn_search 0-10ms | stdio JSON-RPC 实测 |

### 自愈修复记录
- 远端 node:22-slim 容器首次写入挂载目录 /work/repo.tar.gz 时报 EACCES: permission denied: 在宿主机对临时工作目录 /tmp/xrl-lab-20261130-154738-046705098824-7a1c00 执行 chmod 777 后重试拉取与解压 -> 成功下载 3,818,807 字节归档并完成构建与测试
- 清理阶段宿主机普通用户无法直接 rm -rf 容器内 root 属主生成的文件: 复用同标签一次性 node:22-slim 容器在容器内执行 rm -rf /work/* 后再移除宿主机临时目录 -> 远端临时目录与容器彻底清理完毕

### 上手提醒 / 踩坑点
- ui_learn_search 采用精确子串与全词匹配，未做连字符/同义词归一化：直接搜索 plugin.json 示例中的 "Neo-Brutalism" 或 README 中的 "SaaS Dashboard" 会返回空结果，需改搜 "brutalism"/"新粗野主义" 或 "Dashboard"。
- dist/app.html 依赖 MCP App 宿主桥（mcpApp.connect()），不能直接在普通独立浏览器中脱离 Antigravity 宿主使用。
- 图库缩略图加载与 host_rpc referenceSource 源码拉取依赖外网访问 Kombai CDN（kombai-assets.b-cdn.net / agent.kombai.com），离线环境下仅文本索引、词典、风格与内置 106 个交互标本可用。

### 拟引用推文草稿
> 写前端跟AI讲不清风格？乔木这插件把13561套UI参考塞进Antigravity侧边栏，选中直接让Agent复刻。零依赖59ms冷启动、10ms内出检索，注意搜Neo-Brutalism会空，得改搜brutalism。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/7
