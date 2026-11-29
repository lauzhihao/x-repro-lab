# 新概念英语全四册纯静态在线点读网页系统

- **全局追踪 ID (`run_id`)**: `lab-20261129-202319-282974691717-20057b`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/hgg1668/status/2126418282974691717
- **原帖作者**: [@hgg1668](https://x.com/hgg1668)
- **原帖标题/主题**: 新概念英语全四册纯静态在线点读网页系统
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-11-29T12:22:41.817Z` -> 结束 `2026-11-29T12:31:53.284Z`（耗时 **9.2 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `iChochy/NCE`（github_repo）
- **提炼验证目标**: Serve the static frontend locally, verify the four-book New Concept English lesson list, bilingual Chinese-English subtitle rendering, sentence-level click-to-play and follow-along mode UI, and test loading a local custom book.json and LRC resource.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.97 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.85 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.05 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.04 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.15 | PASS (NO) |

## 二、执行计划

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

## 三、执行过程与自愈记录

# 实测执行日志：`iChochy/NCE`

## 1. 环境初始化与远端仓库拉取、静态审计

### 1.1 工具探测与自愈处理
在远端 `ubuntu_rtx5060` 节点（`ubuntu-rtx5060`）使用一次性隔离 Docker 容器 `local/claude-tokyo:ubuntu24` 检查基础工具链：

```text
MISSING:git
/usr/bin/python3 (Python 3.12.3)
/usr/bin/curl (curl 8.5.0)
/usr/bin/node (v18.19.1)
MISSING:ffmpeg
```

- **自愈记录 1**：容器内缺少 `git`，且在 `--cap-drop=ALL` 非特权限制下 `apt-get` 无法写入 `/var/lib/apt/lists/partial`（`Permission denied`）。改用容器内自带的 `curl` 拉取 GitHub `main` 分支归档压缩包并通过 GitHub API 记录精确 commit 哈希，本地音频构造改用 Python 字节流生成标准 MPEG-1 Layer 3 静音帧并用 `afinfo` 校验。

### 1.2 源码拉取、体量统计与安全审计
在远端容器中运行 `/work/audit.sh`：

```text
=== 1. FETCH REPO ARCHIVE (git absent -> curl tarball + GitHub API SHA) ===
COMMIT=0112c2a 2026-11-26T16:34:21Z
DOWNLOAD_EXTRACT_MS=1882
568K	/work/NCE
TOTAL_FILES=31 TOTAL_BYTES=472583
  (none): 2 files, 1079 bytes
  .css: 1 files, 33774 bytes
  .html: 1 files, 17518 bytes
  .ico: 1 files, 15086 bytes
  .jpg: 1 files, 5490 bytes
  .js: 18 files, 66267 bytes
  .json: 1 files, 952 bytes
  .md: 2 files, 12391 bytes
  .png: 3 files, 319344 bytes
  .webmanifest: 1 files, 682 bytes
BUILD_FILES: []
```

安全与外链扫描结果：
- 无 `package.json`、构建配置或第三方依赖，前端纯原生 ES Module（18 个 `.js` 文件共 66,267 字节；`index.html` + `css/style.css` + JS 合计约 117.6 KB）。
- 无任何 `eval(`、`new Function`、`document.write` 或第三方统计埋点脚本（无 `gtag`/`hm.baidu`/`umami` 等）。
- 外部资源仅包括 `css/style.css` 中引用的 Google Fonts 字体样式表，以及 `data.json` 中配置的外部静态资源域名 `https://nce.mleo.site/NCE1`–`NCE4` 与 `https://85.mleo.site/NCE1`–`NCE4`（共 8 本课本，含美音版与 1985 英音版）。

### 1.3 静态 HTTP 服务冒烟测试（Docker 容器内）
```text
=== 4. STATIC HTTP SMOKE TEST ===
  GET / -> 200 17518B 0.012987s
  GET /data.json -> 200 952B 0.001244s
  GET /js/main.js -> 200 1343B 0.000608s
  GET /css/style.css -> 200 33774B 0.001524s
  GET /manifest.webmanifest -> 200 682B 0.000492s
```

---

## 2. 外部托管资源（`book.json`、`.lrc`、`.mp3`）探活与测速

在远端 `local/claude-tokyo:ubuntu24` 容器中对 `data.json` 全部 8 个课本目录执行请求探测：

```text
BOOK NCE1 | status=200 | ACAO='*' | ms=2842.1 | name='NCE' | level='1st Level' | units=72 | first={'title': '001&002.Excuse Me', 'filename': '001&002.Excuse Me'} | last={'title': '143&144.A Walk Through the Woods', 'filename': '143&144.A Walk Through the Woods'}
BOOK NCE2 | status=200 | ACAO='*' | ms=2385.6 | name='NCE' | level='2nd Level' | units=96 | first={'title': '01.A Private Conversation', 'filename': '01.A Private Conversation'} | last={'title': '96.The Dead Return', 'filename': '96.The Dead Return'}
BOOK NCE3 | status=200 | ACAO='*' | ms=852.9 | name='NCE' | level='3rd Level' | units=60 | first={'title': '01.A Puma at Large', 'filename': '01.A Puma at Large'} | last={'title': '60.Too Early and Too Late', 'filename': '60.Too Early and Too Late'}
BOOK NCE4 | status=200 | ACAO='*' | ms=2966.5 | name='NCE' | level='4th Level' | units=48 | first={'title': '01.Finding Fossil Man', 'filename': '01.Finding Fossil Man'} | last={'title': '48.Planning a Share Portfolio', 'filename': '48.Planning a Share Portfolio'}
BOOK NCE1(85) | status=200 | ACAO='*' | ms=3203.7 | name='NCE1 (British Accent)' | level='1st Level' | units=72 | first={'title': '001. Excuse Me', 'filename': 'NCE1(1985 British accent)_001'} | last={'title': '143. A Walk Through the Woods', 'filename': 'NCE1(1985 British accent)_143'}
BOOK NCE2(85) | status=200 | ACAO='*' | ms=1124.9 | name='NCE2 (British Accent)' | level='2nd Level' | units=96 | first={'title': '01. A Private Conversation', 'filename': 'NCE2(1985 British accent)_01'} | last={'title': '96. The Dead Return', 'filename': 'NCE2(1985 British accent)_96'}
BOOK NCE3(85) | status=200 | ACAO='*' | ms=2393.4 | name='NCE3 (British Accent)' | level='3rd Level' | units=55 | first={'title': '01. A Puma at Large', 'filename': 'NCE3(1985 British accent)_01'} | last={'title': '55. From the Earth, Greetings', 'filename': 'NCE3(1985 British accent)_55'}
BOOK NCE4(85) | status=200 | ACAO='*' | ms=5175.8 | name='NCE4 (British Accent)' | level='4th Level' | units=60 | first={'title': '01. Finding Fossil Man', 'filename': 'NCE4(1985 British accent)_01'} | last={'title': '60. On Moral Courage', 'filename': 'NCE4(1985 British accent)_60'}
```

- **自愈记录 2**：首次对 `.lrc` / `.mp3` 发起 `urllib.request` 时因部分文件名包含空格与 `&`（如 `001&002.Excuse Me.mp3`）未百分号编码而立即报错；改为使用 `urllib.parse.quote(filename, safe="")` 编码后重试。此外在完整拉取阶段 `NCE4` `book.json` 偶发超时触发 `KeyError`，遂改用 `HEAD` 探测 `NCE4` 与 `NCE1(85)` 确认文件大小与 CORS 头。

URL 编码后的 `.lrc` 与 `.mp3` 实测结果：

```text
LRC NCE1 | ok=True status=200 ACAO='*' bytes=630 ttfb=3609.5ms total=5021.9ms
  NCE1_U0_LRC_HEAD:
    [al:新概念英语第一册]
    [ar:New Concept English]
    [ti:Excuse Me]
    [by:Generated by iChochy]
    [00:00.61]Lesson 1 | 第1课
    [00:02.71]Excuse me! | 打扰一下！
    [00:05.61]Listen to the tape then answer this question. | 听录音，然后回答这个问题。
MP3 NCE1 | ok=False total=34935.8ms err=The read operation timed out
LRC NCE2 | ok=True status=200 ACAO='*' bytes=1429 ttfb=2019.5ms total=2019.6ms
MP3 NCE2 | ok=True status=200 ACAO='*' ctype='audio/mp3' bytes=471837 ttfb=1248.9ms total=4706.6ms
LRC NCE3 | ok=True status=200 ACAO='*' bytes=3521 ttfb=3025.9ms total=3026.4ms
MP3 NCE3 | ok=False total=50928.6ms err=The read operation timed out
NCE4_LRC 200 ACAO= '*' ms= 841.6
NCE4_MP3 200 ACAO= '*' CL= 804045 ms= 1393.8
NCE1_85_LRC 200 ACAO= '*' ms= 1644.8
NCE1_85_MP3 200 ACAO= '*' CL= 154173 ms= 1139.2
```

实测表明：所有已探通的外部托管资源均正确返回 `Access-Control-Allow-Origin: *`，但外部音频源的跨区下载稳定性存在波动（`NCE2` 471 KB 全量下载耗时 4.71s，而 `NCE1` 与 `NCE3` 全量下载在远端沙盒 25s 超时窗口内超时），印证了原帖“音频放在外部托管，头回播放多半要转一下圈”的体验描述。

---

## 3. Node 22 ES Module 单元测试（`LRCParser.js` 与 `config.js`）

在 `node:22-slim` 一次性容器中直接以 ESM 导入 `/work/NCE/js/utils/LRCParser.js` 与 `/work/NCE/js/config.js`，验证时间戳解析、两位/三位毫秒、`#` 注释跳过、无中文单语行、乱序重排、`TIME_OFFSET` 偏移以及真实 `NCE1` 第 1 课 `.lrc` 解析：

```json
{
  "unitTestsPassed": true,
  "defaultBookKeyInConfig": "YL5A",
  "timeOffset": 0.3,
  "followWaitRatio": 1.2,
  "negativeTimestampObserved": -0.1,
  "realNce1U0ParsedCount": 11,
  "realNce1U0MissingChinese": 0,
  "realNce1U0FirstTwo": [
    {
      "time": 0.31,
      "english": "Lesson 1",
      "chinese": "第1课",
      "fullText": "Lesson 1 | 第1课"
    },
    {
      "time": 2.41,
      "english": "Excuse me!",
      "chinese": "打扰一下！",
      "fullText": "Excuse me! | 打扰一下！"
    }
  ]
}
```

代码细节观察：
- `js/config.js` 中 `DEFAULT_BOOK_KEY` 仍写为 `'YL5A'`（`data.json` 中并不存在该键），`BookService.resolve()` 未命中后自动回落到首个有效课本 `NCE1`。
- `LRCParser.parse()` 在扣除 `TIME_OFFSET: 0.3` 时未对下界做 `Math.max(0, ...)` 截断，因此 `[00:00.20]` 会解析出 `-0.1`（好在 `AudioController.seek()` 会将 `audio.currentTime` 钳位至 `>= 0`）。

---

## 4. 本地 Chromium 端到端交互与外挂资源测试（`ego-browser`）

### 4.1 准备自定义外挂资源与本地 HTTP 服务
1. 从远端容器同源打包复制已测试的 `NCE` 仓库至本地 `work/NCE`。
2. 在 `work/custom-book/` 生成有效 MPEG-1 Layer 3 静音音频 `unit1.mp3` 与 `unit2.mp3`（经 macOS `afinfo` 校验：`MPG3, 2 ch, 44100 Hz, 128000 bps, estimated duration: 4.013625 sec, 64218 bytes`），配合 `book.json` 及中英/纯英混合 `unit1.lrc`、`unit2.lrc`。
3. 复制 `work/NCE-custom`，在 `data.json` 中新增：
   - `MYBOOK` -> `http://localhost:18081/custom-book`（带 `Access-Control-Allow-Origin: *`）
   - `MYBOOK_NOCORS` -> `http://localhost:18082/custom-book`（无 CORS 响应头）
4. 使用 `serve_all.py` 启动本地 4 端口静态服务（`18080` 原版仓库、`18081` 带 CORS 资源、`18082` 无 CORS 资源、`18083` 自定义目录版），`curl -sI` 验证端口及响应头均符合预期。

### 4.2 原版仓库主流程实测（`http://localhost:18080/`）
在 `ego-browser` 空白沙盒 `Profile 1`（TaskSpace ID `358`）中加载原版页面并执行交互：

```json
{
  "tLyricsReady": 7366,
  "tAudioMeta": 8182,
  "audioMetaError": null,
  "bookTitle": "NCE",
  "bookHint": "1st Level",
  "selectedBook": "NCE1",
  "unitCount": 72,
  "firstUnit": "001&002.Excuse Me",
  "lastUnit": "143&144.A Walk Through the Woods",
  "lyricCount": 11,
  "audio": {
    "src": "https://nce.mleo.site/NCE1/001&002.Excuse%20Me.mp3",
    "readyState": 4,
    "networkState": 2,
    "duration": 37.06775,
    "durationDisplay": "0:37"
  }
}
```

- **单句点读验证**：点击第 3 句（`data-index="2"`, `time: "5.31"`）后，800ms 时观测到 `activeIndex: "2"`, `currentTime: 6.020554`, `paused: false`，句子高亮与音频跳转同步生效。
- **四册切换验证**：通过课本下拉框依次切换至 `NCE2`（96 课 / 首课 18 句）、`NCE3`（60 课 / 首课 24 句）、`NCE4`（48 课 / 首课 17 句）、`NCE1(85)`（72 课 / 首课 8 句，`NCE1 (British Accent)`），课程列表与字幕全部正确刷新。
- **译文模式、倍速、主题与跟读模式**：
  - 译文显示 4 种模式切换对应 `body` 类名变化：`english` -> `dark-theme english-translation`、`chinese` -> `dark-theme chinese-translation`、`blur` -> `dark-theme blur-translation`、`show` -> `dark-theme`。
  - 切换倍速至 `1.2x` 后 `audio.playbackRate === 1.2`；主题按钮可正常在深色与浅色间切换；切换播放模式至 `follow`（跟读模式）后按钮变为橙色高亮状态（`loop-toggle-btn follow`）。
  - 截图归档：
    - `/tmp/xrl-lab-20261129-202319-282974691717-20057b/out/screenshots/desktop_nce1_home.png`
    - `/tmp/xrl-lab-20261129-202319-282974691717-20057b/out/screenshots/desktop_options_follow.png`

### 4.3 自定义外挂资源与 CORS 对比测试（`http://localhost:18083/`）
1. **带 CORS 外挂资源（`#MYBOOK`）**：
   - 成功加载 `Custom Test Book`（`Demo Level`），左侧渲染 `Unit 1 Morning Greeting` 与 `Unit 2 Follow Along Test`，字幕区渲染全部 4 行（含第 3 行无中文翻译的纯英句），`<audio>` 加载 `http://localhost:18081/custom-book/unit1.mp3`（`duration: 4.013625`, `readyState: 4`）。
   - 在 `follow` 模式下播放第 1 句，句末成功触发跟读停顿状态：`playBtnClass: "play-btn waiting"`, `playBtnAriaLabel: "跟读等待中，点击继续播放"`, `audioPaused: true`。
   - 截图归档：`/tmp/xrl-lab-20261129-202319-282974691717-20057b/out/screenshots/desktop_custom_book.png`
2. **无 CORS 头对照测试（`#MYBOOK_NOCORS`）**：
   - 浏览器按预期拦截跨域 `fetch`，页面准确展示错误提示：`"课件配置加载失败: http://localhost:18082/custom-book/book.json"`，`unitCount: 0`，与 README 的 CORS 注意事项完全一致。

### 4.4 移动端响应式布局检查（`390x844`）
通过 CDP `Emulation.setDeviceMetricsOverride` 模拟 `390x844`（2x DPR）移动端视口：
- `innerWidth: 390`, `scrollWidth: 390`, `hasHorizontalOverflow: false`
- 桌面端侧边栏自动隐藏（`desktopAsideDisplay: "none"`），顶部课本与课程下拉选择器正常显示（`unitSelectVisible: true`）。
- 截图归档：`/tmp/xrl-lab-20261129-202319-282974691717-20057b/out/screenshots/mobile_responsive.png`

---

## 5. 环境清理
- 调用 `ego-browser` `task.finish({ keep: [] })` 关闭沙盒浏览器任务空间 `358`。
- 停止本地 4 端口测试 HTTP 服务进程（`serve_all.py`）。
- 清理远端节点临时工作目录 `/tmp/xrl-lab-20261129-202319-282974691717-20057b` 并确认无 `xrl.run_id=lab-20261129-202319-282974691717-20057b` 残留容器。

### 实测截图

![desktop_custom_book.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261129-202319-282974691717-20057b/screenshots/desktop_custom_book.png?raw=1)
![desktop_nce1_home.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261129-202319-282974691717-20057b/screenshots/desktop_nce1_home.png?raw=1)
![desktop_options_follow.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261129-202319-282974691717-20057b/screenshots/desktop_options_follow.png?raw=1)
![mobile_responsive.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261129-202319-282974691717-20057b/screenshots/mobile_responsive.png?raw=1)

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261129-202319-282974691717-20057b/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 基于纯静态 HTML/CSS/ES Module 的《新概念英语》全四册（含美音与 1985 英音版）在线双语点读与跟读网页播放器，支持挂载自定义外挂课程资源。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 实测源码共 31 个文件（约 472.6 KB，无任何构建步骤与追踪脚本），通过本地静态 HTTP 服务即可直接运行，成功加载《新概念英语》全四册美音版与 1985 英音版共 8 套教材。在真实 Chromium 中验证了外部音频播放、单句点读跳转、1.2 倍等待跟读模式、四档双语译文切换、倍速、暗黑主题及 390px 移动端无溢出响应式排版，并实测通过自建带 CORS 头的静态服务成功加载自定义外挂 book.json/MP3/LRC 课本。

### 实测亮点
- 零构建极简静态架构：无 package.json 与任何第三方 JS 依赖，18 个原生 ES Module 脚本共 66.3 KB，静态 HTTP 服务毫秒级响应（index.html 12.99ms）。
- 点读与跟读体验完整：单句点击可精准跳转音频进度（点击第 3 句 5.31s 后实测 currentTime 跳转并播放至 6.02s），跟读模式可自动暂停并切换为等待状态（play-btn waiting）预留 1.2 倍跟读间隙。
- 资源解耦与扩展性强：data.json 除四册美音版外还额外内置四册 1985 英音版；自建带 Access-Control-Allow-Origin: * 响应头的自定义目录（#MYBOOK）可无缝接入同一播放器。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| 仓库体量与构建依赖 | 纯前端静态页面，无需安装 | 31 个文件共 472,583 B（JS 66,267 B），BUILD_FILES=[] | commit 0112c2a，直接 python3 http.server 即可提供服务 |
| 教材分册与课数 | 全四册（README：144 / 96 / 60 / 48 课） | 美音版 NCE1=72 单元（两课合一覆盖 1-144 课）、NCE2=96、NCE3=60、NCE4=48；另含 1985 英音版 72 / 96 / 55 / 60 单元 | NCE1 按 001&002~143&144 双课合并为 72 个音频单元 |
| 浏览器冷启动加载耗时（NCE1 首课） | 加载速度过得去，外部托管音频头回播放会转圈 | 字幕就绪 7,366 ms，音频元数据就绪 8,182 ms（时长 37.07s，readyState=4） | 远端容器探测外部 book.json 耗时 852.9–5,175.8 ms，NCE2 MP3（471,837 B）下载 4,706.6 ms，NCE1/NCE3 全量 MP3 拉取在 25s 超时窗口内超时 |
| 自定义外挂资源与移动端适配 | 支持 CORS 外挂目录及手机/电脑自适应 | #MYBOOK 带 CORS 正常加载 4.01s MP3 与 4 句字幕；无 CORS 时提示加载失败；390x844 移动端 scrollWidth=390 无横向溢出 | 已通过 desktop_*.png 与 mobile_responsive.png 截图验证 |

### 自愈修复记录
- 远端隔离容器 local/claude-tokyo:ubuntu24 缺少 git，且在 --cap-drop=ALL 下 apt-get 无法写入列表目录（Permission denied）: 改用容器内自带的 curl 下载 GitHub main 分支归档包并结合 GitHub API 获取 commit SHA，同时在本地使用 Python 字节流生成标准 MPEG-1 Layer 3 静音帧并通过 afinfo 校验 -> 成功获取与 main 分支一致的完整源码（0112c2a）及有效 4.01s 测试 MP3
- 部分外部 NCE 音频和 LRC 文件名含空格与 & 字符，Python urllib 未转义导致请求失败；后续探测脚本因 NCE4 book.json 偶发超时引发 KeyError: 使用 urllib.parse.quote 对文件名做 URL 百分号编码，并改用 HEAD 请求单独补充探测 NCE4 与 NCE1(85) 元数据 -> 成功获取全部 8 本书目录及 NCE1–NCE4、NCE1(85) 的文件大小与 CORS 头信息

### 上手提醒 / 踩坑点
- 外部托管资源（nce.mleo.site 与 85.mleo.site）受跨区网络波动影响明显，冷启动或远端全量拉取大课音频时可能出现数秒缓冲甚至超时。
- 外挂资源必须由静态服务器返回 Access-Control-Allow-Origin: * 等 CORS 响应头，否则前端 fetch book.json 与 .lrc 会被浏览器拦截并提示“课件配置加载失败”。
- js/config.js 中 DEFAULT_BOOK_KEY 仍残留旧值 'YL5A'（实际回落至 data.json 第一项 NCE1），且 LRCParser.parse() 扣除 TIME_OFFSET(0.3s) 时未钳位至 0，极早期时间戳（如 [00:00.20]）会产生 -0.1 负值（播放时由 AudioController 钳位到 0）。
- index.html 的 viewport 设置了 user-scalable=no，在部分移动端浏览器会限制双指缩放。

### 拟引用推文草稿
> 学《新概念》练跟读推荐用这个开源网页，打开就能单句点读、按1.2倍间隙自动停顿，不用手搓进度条。全套31个文件472.6KB、零构建直接跑，还自带4套1985英音版；不过外部音频冷启动约8秒，自挂课本得开CORS头不然加载失败。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/4
