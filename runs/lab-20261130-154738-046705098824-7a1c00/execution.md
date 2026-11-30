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
