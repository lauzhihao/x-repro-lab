# 实测验证计划：`iChochy/NCE`

## 1. 测试目标与项目概述
验证开源项目 `https://github.com/iChochy/NCE`（《新概念英语》全四册纯静态在线点读网页系统）的实际代码质量、零构建静态部署体验、外部音频与字幕托管可用性、核心播放器交互（单句点读、跟读模式、倍速、字幕显示模式、响应式布局）以及“外挂资源（`book.json` + `.mp3` + `.lrc`）”跨源加载机制。

## 2. 执行节点与工具
- **远端构建与审计沙盒（`ubuntu_rtx5060` / `ubuntu-rtx5060`）**：
  - 使用一次性隔离 Docker 容器（`local/claude-tokyo:ubuntu24` 与 `node:22-slim`，挂载 `/tmp/xrl-lab-20261129-202319-282974691717-20057b:/work`，严格附加 `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`）执行仓库克隆、静态安全审计、外部资源探活测速及 `LRCParser.js` ES Module 单元测试。
- **本地浏览器端到端验证（`ego_web_sandbox`）**：
  - 使用本地轻量 Python HTTP 服务（`http://localhost:18080` 部署未修改原仓库，`http://localhost:18083` 部署注册自定义课本的测试副本，`http://localhost:18081` 提供带 CORS 头的自定义外挂资源，`http://localhost:18082` 提供无 CORS 头的对照资源）。
  - 使用 `ego-browser`（空白沙盒 `Profile 1`，TaskSpace `xrl-lab-20261129-202319-282974691717-20057b`）在真实 Chromium 中操作界面并保存桌面端与移动端截图至 `out/screenshots/`。

## 3. 核心部署与验证步骤
1. **克隆与代码安全审计**：在远端一次性容器中克隆 `iChochy/NCE`，核对提交哈希、文件体量与零构建特征；排查第三方外链、追踪脚本、危险 DOM 操作及 `DEFAULT_BOOK_KEY` / 跟读模式逻辑。
2. **外部托管资源探活与测速**：读取 `data.json` 全部 8 条课本记录（`NCE1`–`NCE4` 及 `NCE1(85)`–`NCE4(85)`），实测 `book.json`、示例 `.lrc` 与 `.mp3` 的 HTTP 状态、CORS 响应头、实际课数、文件大小及下载耗时。
3. **ES Module 单元测试**：在 `node:22-slim` 容器中运行针对 `js/utils/LRCParser.js` 与 `js/config.js` 的逻辑测试，并解析实测拉取的 `NCE1` 原始 `.lrc` 文件。
4. **本地浏览器交互与外挂资源端到端测试**：
   - 验证默认加载、四册切换、课程列表与中英双语字幕渲染、外部 MP3 元数据与缓冲加载耗时、单句点击跳转播放、跟读模式（1.2 倍等待间隙）、译文切换（`show`/`english`/`chinese`/`blur`）、倍速、暗黑模式切换以及移动端视口（`390x844`）无横向溢出。
   - 构造自定义 `custom-book`（`book.json` + 有效静音 MP3 + 双语 `.lrc`），分别测试带 `Access-Control-Allow-Origin: *` 正常加载（`#MYBOOK`）与无 CORS 头时的报错拦截（`#MYBOOK_NOCORS`）。
5. **环境清理与报告产出**：关闭本地临时 HTTP 服务、清理远端临时目录与确认无残留容器、归档 `execution.md` 与 `result.json`。

## 4. 预期可观测结果
- 无需 `npm install` 或构建步骤即可直接通过静态 HTTP 服务打开使用。
- 浏览器成功渲染分册课表、中英对照字幕并支持单句点读跳转、倍速与主题切换。
- 自定义外挂资源在正确配置 CORS 头时可无缝接入同一播放器，缺失 CORS 头时按预期触发跨域拦截提示。
