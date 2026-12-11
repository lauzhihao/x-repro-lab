# 本地多格式文件转Markdown的Rust MCP工具

- **全局追踪 ID (`run_id`)**: `lab-20261211-144951-319719616891-b1a3af`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/Liuhua/status/2131264319719616891
- **原帖作者**: [@Liuhua](https://x.com/Liuhua)
- **原帖标题/主题**: 本地多格式文件转Markdown的Rust MCP工具
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-11T06:49:16.963Z` -> 结束 `2026-12-11T06:56:54.650Z`（耗时 **7.6 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `SylphxAI/anymd`（github_repo）
- **提炼验证目标**: Install and run anymd locally via npx, pip/uvx, cargo, or Docker, convert sample files (such as PDF, Word, Excel, PowerPoint, EPUB, HTML, or images) to Markdown, and verify table formatting, reading order, page anchors, token budget control, and MCP server execution.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.94 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.05 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.06 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.03 | PASS (NO) |

## 二、执行计划

# Evaluation Plan: `SylphxAI/anymd`

## Target Repository & Claims
- **Repository**: `SylphxAI/anymd` (Rust local MCP server and CLI for multi-format file-to-Markdown conversion, no API key required).
- **Key Claims to Verify**:
  1. Zero-friction local setup via `npx -y @sylphx/anymd setup` (and `pip`/`uvx`/native binary distribution).
  2. Fast local multi-format conversion (PDF, Word `.docx`, PowerPoint `.pptx`, Excel `.xlsx`, CSV, EPUB, HTML/web URLs, images/OCR, audio/video metadata/subtitles) with clean reading order, Markdown tables, and `<!-- page N -->` page anchors.
  3. Token budget control (`max_tokens`) with cursor pagination and selective page ranges (`pages`).
  4. Cross-file/folder search (`search`) with literal matching and ranked fallback.
  5. Standard stdio MCP server exposing `outline`, `read`, `search`, and `inspect` tools (and verifying free vs Pro gating and directory allowlist enforcement).

## Execution Environment
- **Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), inside a disposable Docker container (`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`) mounting `/tmp/xrl-lab-20261211-144951-319719616891-b1a3af:/work`.
- **Container Image**: Primary `local/claude-tokyo:ubuntu24` (with `node:22-slim` / `python:3.12-slim` fallback if needed).

## Test Matrix & Expected Observables
1. **Environment & Install**: Probe available runtimes (`node`, `npm`, `npx`, `python3`, `git`, `curl`, `tesseract`, `ffmpeg`/`ffprobe`), measure `npx -y @sylphx/anymd --version` cold start, inspect `anymd doctor` and isolated `anymd setup --client cursor,claude-code,codex`, and check PyPI (`pip`/`uvx`) availability.
2. **Test Corpus**: Shallow-clone `SylphxAI/anymd` into `/work/anymd` to test official fixtures in `bench/files/`, `test/fixtures/`, and `bench/media/`.
3. **CLI Conversion & Timing**: Run timed conversions across academic multi-column PDF, borderless/financial table PDFs, `.docx`, `.pptx`, `.xlsx`, `.csv`, `.epub`, `.html`, live HTTPS URL, scanned PDF (OCR behavior), and audio/video fixture; measure per-file and batch timing, exit codes, byte/line counts, and inspect excerpts for reading order, tables, and page anchors.
4. **Budget & Search**: Test `--max-tokens` truncation + continuation cursor, `--pages` range selection, and `anymd search` (both exact literal and natural-language ranked fallback).
5. **MCP Server (stdio JSON-RPC)**: Test `initialize`, `tools/list`, `outline`, `read` with `max_tokens` + `cursor`, `read` on a directory, `search`, `inspect` (free vs Pro behavior), and `--allow-dir` path confinement.
6. **Cleanup**: Confirm container removal and delete remote `/tmp/xrl-lab-20261211-144951-319719616891-b1a3af`.

## 三、执行过程与自愈记录

# `SylphxAI/anymd` 实测执行日志

## 1. 测试环境与容器约束
- **目标节点**：`ubuntu_rtx5060` 远端测试机，严格运行在一次性隔离 Docker 容器中（`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`，挂载临时工作目录 `/work`）。
- **环境探测与自愈（Self-Healing）**：
  1. 首先在 `local/claude-tokyo:ubuntu24` 中探测工具链：仅内置 `node v18.19.1`、`python3 3.12.3`、`curl`，缺少 `npm`/`npx`/`git`/`tesseract`/`ffprobe`/`ffmpeg`/`cargo`；测试出站网络访问 npm registry 返回 `HTTP/2 200`。
  2. 为验证官方首推的 `npx -y @sylphx/anymd` 路径，切换至白名单镜像 `node:22-slim`（内置 `node v22.23.5`、`npm 10.9.9`、`npx 10.9.9`）完成 `npx` 安装、冷/热启动计时、`setup` 与 CLI 转换验证。
  3. 因上述两款镜像均未预装 `git`，改用 `local/claude-tokyo:ubuntu24` 中的 `curl` + `tar` 下载仓库 `main` 分支归档至 `/work/anymd`，获取官方 `bench/files/`、`test/fixtures/` 与 `bench/media/` 测试语料。
  4. 补充使用 `python:3.12-slim` 验证 `pip install anymd` 安装路径。

```bash
# 探测 local/claude-tokyo:ubuntu24 工具链与出站连通性
node: /usr/bin/node (v18.19.1)
python3: /usr/bin/python3 (Python 3.12.3)
curl: /usr/bin/curl
npm/npx/pip3/uv/uvx/git/tesseract/ffprobe/ffmpeg/cargo: MISSING
curl -sI https://registry.npmjs.org -> HTTP/2 200
```

---

## 2. 安装与 MCP 客户端配置实测（`npx`、`pip`、`doctor`、`setup`）

### 2.1 `npx` 冷启动、热启动与原生 Rust 二进制对比
在 `node:22-slim`（隔离用户目录与 npm 缓存于 `/work` 下）测量各启动方式耗时：

```bash
# 1) npx 冷启动（含下载 @sylphx/anymd 及其 Linux x64 原生二进制）
npx -y @sylphx/anymd --version
# 输出: anymd 8.5.19
# 实测耗时: COLD_MS=13535 (13.5 s)

# 2) npx 热启动（缓存已就绪）
npx -y @sylphx/anymd --version
# 输出: anymd 8.5.19
# 实测耗时: WARM_NPX_MS=6508 (6.5 s)

# 3) 直接调用缓存中的原生 Rust ELF 二进制 (27 MB)
.../node_modules/@sylphx/anymd-linux-x64-gnu/anymd --version
# 输出: anymd 8.5.19
# 实测耗时: DIRECT_BIN_MS=2 (2 ms)
```

### 2.2 PyPI (`pip install anymd`) 安装验证
在 `python:3.12-slim` 中执行安装并验证版本：

```bash
pip install --no-cache-dir --target /work/pypkg anymd
# Downloading anymd-8.5.19-py3-none-manylinux_2_17_x86_64.manylinux2014_x86_64.whl (12.1 MB)
# Successfully installed anymd-8.5.19
# 实测耗时: PIP_MS=68364 (68.4 s)
# 安装目录内含 27,640,032 字节原生可执行文件 bin/anymd，以及 langchain.py / llamaindex.py 集成模块
/work/pypkg/bin/anymd --version
# 输出: anymd 8.5.19
```

### 2.3 `anymd doctor` 环境检查
```text
anymd 8.5.19 (native Rust)
  tesseract    not found  OCR for images and scanned PDF pages
  ffprobe      not found  audio/video metadata and chapters
  ffmpeg       not found  embedded subtitles and transcript audio
Transcripts (--transcript):
  ASR runtime    transcribe-cpp 0.2.4 (CPU, bundled)
  ASR model      not installed: Qwen3-ASR-1.7B-Q8_0.gguf (2185 MB, SHA-256 pinned)
  anymd Pro ($29 once): verify PDF quotes (`cite_check`) and extract SHA-256 video frames offline — run `anymd pro buy` or visit https://anymd.sylphx.com/pricing
```

### 2.4 `anymd setup` 一键配置 MCP 客户端（隔离测试）
在隔离的模拟用户主目录 `/work/fake-home` 中执行 `--dry-run` 与正式写入（注：CLI 参数格式为 `--client=<id,...>`）：

```bash
npx -y @sylphx/anymd setup --client=cursor,claude-code,codex
```

实际输出与生成文件如下：
```text
anymd setup
  + Claude Code       wrote /work/fake-home/.claude.json
  + Codex             wrote /work/fake-home/.codex/config.toml
  + Cursor            wrote /work/fake-home/.cursor/mcp.json

Done. Restart your editor or agent, then ask it to read a file with anymd.
```
检查生成文件内容，Cursor 与 Claude Code 均为标准 JSON（`command: "npx"`, `args: ["-y", "@sylphx/anymd", "mcp"]`，Claude Code 附带 `"type": "stdio"`），Codex 生成 `[mcp_servers.anymd]` TOML 配置。

同时实测 `npx -y @sylphx/anymd /work/anymd/test/fixtures/sample.pdf` 直接转 Markdown 成功输出（退出码 `0`）。

---

## 3. 多格式文件转换与批量性能实测

从官方仓库 `bench/files/`、`test/fixtures/` 获取真实文档样本，加上本地生成的 `test.png`、`sample.wav` + `sample.srt`，逐项实测转换耗时、退出码与输出质量。

### 3.1 分格式转换耗时与输出规模汇总

| 样本文件 / 来源 | 格式 | 退出码 | 耗时 (ms) | 输出字节 | 行数 | 关键观测 |
|---|---|---:|---:|---:|---:|---|
| `paper-ulam.pdf` (11 页) | PDF 学术论文 | 0 | 53.4 | 28,323 | 448 | 含 YAML frontmatter、`<!-- page N -->` 锚点、脚注表格与正常阅读顺序 |
| `figure-report.pdf` (3 页) | PDF 图文报告 | 0 | 4.5 | 505 | 26 | 嵌入图片自动提取至本地缓存并生成 Markdown 引用与尺寸标注 |
| `fed-h8.pdf` (22 页) | PDF 金融统计表 | 0 | 82.5 | 68,121 | 993 | 密集多列银行资产负债表完整转为 Markdown 管道表格 |
| `invoice-borderless.pdf` (2 页) | PDF 无边框稀疏表 | 0 | 5.6 | 1,999 | 67 | 空单元格对齐正确，列未错位 |
| `form-w4.pdf` (4 页) | PDF 复杂税务表单 | 0 | 31.7 | 20,947 | 255 | 表格与段落可读，但部分跨行左栏标签被拆分成多行单元格 |
| `docx-hhs-market-research.docx` | Word (.docx) | 0 | 7.8 | 17,070 | 245 | 保留标题层级、加粗/斜体、超链接与多列表格 |
| `alt-text.docx` | Word (.docx) | 0 | 2.1 | 303 | 16 | 正常解析图片与文本 |
| `slides.pptx` (3 页) | PowerPoint (.pptx) | 0 | 3.0 | 358 | 23 | 按 `<!-- slide N -->` 顺序输出标题与缓存图片引用 |
| `sheet-ers-crop-insurance.xlsx` | Excel (.xlsx) | 0 | 4.4 | 1,531 | 43 | 按工作表标题输出完整 Markdown 表格与脚注行 |
| `csv-census-popest-2023.csv` | CSV | 0 | 4.2 | 12,153 | 73 | 正常转为 Markdown 表格 |
| `epub-markitdown.epub` | EPUB | 0 | 6.3 | 579 | 35 | 按 `<!-- chapter N -->` 输出目录、列表与引用；frontmatter 重复打印一次 `chapters: 3` |
| `field-notes.epub` | EPUB | 0 | 4.4 | 400 | 28 | 按章节脊顺序输出 |
| `html-bls-ooh-software-developers.html` | 本地 HTML | 0 | 16.5 | 23,254 | 336 | 自动提取正文、摘要与 Quick Facts 表格，去除冗余导航外框 |
| `https://example.com` | 在线网页 URL | 0 | 955.2 | 229 | 7 | 本地直接抓取并提取正文，无需 API Key |
| `https://docs.python.org/3/whatsnew/3.12.html` | 在线长技术文档 URL | 0 | 11,333.7 | 187,629 | 1,331 | 成功转换大型在线 HTML 文档 |
| `scanned-page.pdf` (2 页) | 扫描版混合 PDF | 0 | 4.3 | 538 | 18 | 第 1 页无文本层且未装 tesseract/VLM 时输出明确的本地 OCR 安装提示；第 2 页正常提取图片与文本层 |
| `test.png` (`--ocr`) | PNG 图片 | 0 | 1.6 | 196 | 7 | 输出尺寸与格式表，并提示需安装 `tesseract` 执行 OCR |

### 3.2 批量性能基准测试
对 `bench/files/` 目录下全部 **14 份多格式官方基准文档**（包含 5 份 PDF、3 份 DOCX、2 份 CSV、2 份 XLSX、1 份 EPUB、1 份 HTML）逐一执行转换：

```text
BATCH_BENCH: files=14 ok=14 total_ms=205.2 total_bytes=255637
```
14 份文件 **14/14 全部成功**，总耗时仅 **205.2 ms**（约 0.21 秒），累计产出 **255,637 字节** Markdown。

### 3.3 输出片段实录（表格、阅读顺序、页码锚点、音频+外挂字幕）
- `fed-h8.pdf`（美联储统计公报 22 页）：
```markdown
<!-- page 1 -->

# FEDERAL RESERVE statistical release

## H.8 ASSETS AND LIABILITIES OF COMMERCIAL BANKS IN THE UNITED STATES
...
|1|Bank credit|8.3|6.7|-0.2|4.0|5.3|2.9|6.9|6.0|5.0|7.1|6.5|5.7|5.8|5.5|4.8|
|2|Securities in bank credit^2|21.6|-2.3|-7.5|6.7|5.0|0.9|10.0|6.4|2.2|4.3|3.0|4.7|6.2|9.7|-4.6|
```

- `invoice-borderless.pdf`（无边框稀疏表格）：
```markdown
|Product Code|Location|Expected|Actual|Variance|Status|
|-|-|-|-|-|-|
|SKU-8847|A-12|450||||
||B-07||289|-23||
|SKU-9201||780|778||OK|
```

- `sample.wav` + 同目录 `sample.srt`（在未安装 `ffprobe`/`ffmpeg` 的环境下）：
```markdown
<!-- media -->

|Property|Value|
|-|-|
|Container|WAV|
|File size|8.0 KB|

_Install ffmpeg (`ffprobe`) to report duration, streams, chapters, and subtitles._

<!-- subtitles (sample.srt) -->

[00:00] Hello from sidecar subtitle.
```

---

## 4. Token 预算控制、分页与跨文件搜索实测

### 4.1 `--max-tokens` 预算截断与 `--pages` 页码筛选
```text
=== --max-tokens 1500 on paper-ulam.pdf ===
rc=0 bytes=2873 lines=43
---
source: /work/anymd/bench/files/paper-ulam.pdf
title: Diametric problem for permutations with the Ulam metric (optimal anticodes)
pages: 11
showing: pages 1
---
...
<!-- Stopped at the 1500-token budget. Continue with cursor: "2", or pick pages, or raise max_tokens. -->

=== --pages 1-2 on fed-h8.pdf ===
rc=0 bytes=8627 pages_markers=['<!-- page 1 -->', '<!-- page 2 -->']
```

### 4.2 `anymd search` 精确字面检索与 BM25 降级检索
```text
=== search literal: "anticode" in bench/files --glob *.pdf ===
10 matches for "anticode" (5 files, 45 sections searched)

### /work/anymd/bench/files/paper-ulam.pdf (10)
- p.1 [node n1.1; Diametric problem for permutations with the Ulam metric (optimal anticodes)]: # Diametric problem for permutations with the Ulam metric (optimal **anticode**s) ...

=== search ranked fallback: "how do commercial banks report deposits and borrowings" ===
No exact match for "how do commercial banks report deposits and borrowings" (14 files, 57 sections searched). Best matching passages (BM25, top 20):
1. /work/anymd/bench/files/fed-h8.pdf p.22 [node n1.11; Table 11. Assets and Liabilities of Foreign-Related Institutions in the United States] (score 9.4): …**banks**, ranked by domestic assets as of the previous **commercial** bank Call **Report** to which the H.8 release data have been benchmarked…
```

---

## 5. MCP Server 端到端协议实测（stdio JSON-RPC 2.0）

通过 Python 脚本拉起 `anymd mcp`，按标准换行分隔 JSON-RPC 协议依次调用并校验全部核心工具：

1. **`initialize`**：返回 `protocolVersion: "2024-11-05"`、`serverInfo: {"name": "anymd", "version": "8.5.19"}` 及工具能力声明。
2. **`tools/list`**：完整暴露 4 个工具：`outline`、`read`、`search`、`inspect`。
3. **`outline`**：对 `paper-ulam.pdf` 返回完整章节树与节点 ID（如 `n1.1.4 1 Introduction [page 1-5]`），`isError=False`。
4. **`read` + `max_tokens` + `cursor` 续读**：
   - 首次调用 `max_tokens: 1500`，返回第 1 页（2,873 字符）并提示 `Continue with cursor: "2"`；
   - 传入 `cursor: "2"` 续读，精确从 `<!-- page 2 -->` 继续返回（3,122 字符），`isError=False`。
5. **`read` 读取整个文件夹**：传入 `/work/anymd/bench/files`，单次工具调用返回目录结构及 14 个可读文件清单（645 字符），`isError=False`。
6. **`search` 跨文件检索**：查询 `"commercial banks"`，返回 59 处命中及 `p.1` 页码与节点路径定位，`isError=False`。
7. **`inspect`（免费 vs Pro 权限边界）**：
   - 使用结构化参数 `sources: [{"path": "..."}]` 调用 `operation: "inspect"`：返回确定性 JSON 元数据与 `sourceHash`（`isError=False`）。（注：初测传字符串数组或 `{"source": ...}` 时返回参数校验错误，确认其协议要求 `{"path": ...}` 或 `{"url": ...}`。）
   - 调用 `operation: "cite_check"`：返回清晰提示 `"Cite-check is part of anymd Pro ($29 one-time offline licence)..."`（`isError=False`），无崩溃且不阻塞免费功能。
8. **`--allow-dir` 安全边界校验**：
   - 使用 `--allow-dir=/work/anymd/test/fixtures` 启动 `anymd mcp`；
   - 请求允许目录外的 `fed-h8.pdf` 返回 JSON-RPC 错误 `-32602`: `"Access denied: path '/work/anymd/bench/files/fed-h8.pdf' is outside the configured allowed directories."`；
   - 请求允许目录内的 `sample.pdf` 正常返回 Markdown 内容（`isError=False`）。

---

## 6. 远端清理确认
- 使用 `docker ps -a --filter label=xrl.run_id=lab-20261211-144951-319719616891-b1a3af` 确认无残留容器；
- 因 `node:22-slim` 与 `python:3.12-slim` 在容器内以 root 创建了缓存子目录，在临时容器内先清空 `/work` 后删除宿主机 `/tmp/xrl-lab-20261211-144951-319719616891-b1a3af`，并复查确认目录已彻底清除。

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261211-144951-319719616891-b1a3af/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: anymd 是一个纯本地运行的 Rust MCP 服务器与命令行工具，无需 API Key 即可将 PDF、Word、Excel、PPT、EPUB、网页及媒体字幕等多格式文件快速转为结构化 Markdown 并支持跨文件检索。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在隔离的 Linux x64 容器中实测通过 npx 与 pip 两种方式成功安装并运行 anymd 8.5.19，完成对官方 14 份基准文档、在线 URL 与 stdio MCP 协议的端到端验证。原生 Rust 二进制批量转换 14 份多格式文件仅耗时 205.2 ms（平均约 14.7 ms/份），表格对齐、页码锚点、Token 预算与 cursor 分页、BM25 跨文件搜索及目录白名单均工作稳定；但图像/扫描件 OCR、音视频深度解析与引用核验依赖额外本地模型或 Pro 授权。

### 实测亮点
- 27 MB 原生 Rust 二进制单次启动仅 2 ms，批量转换 14 份涵盖 PDF/DOCX/XLSX/EPUB/HTML/CSV 的官方基准文档总耗时 205.2 ms（14/14 成功，产出 255,637 字节 Markdown）
- 密集金融报表（22 页 fed-h8.pdf，82.5 ms）与无边框稀疏表格（invoice-borderless.pdf，5.6 ms）均能准确还原为 Markdown 管道表格，并附带 <!-- page N --> 页码锚点
- MCP stdio 服务开箱可用，完整支持 outline、read（含 max_tokens 预算截断、cursor 分页续读与文件夹读取）、search（字面匹配与 BM25 降级检索）及 --allow-dir 路径隔离
- anymd setup --client=cursor,claude-code,codex 一次命令即可为三大主流客户端生成标准 MCP 配置文件，且无需任何云端 API Key

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| npx cold start (--version) | One-command npx install and run | 13.5 s (13535 ms) -> anymd 8.5.19 | Includes downloading @sylphx/anymd and native Linux x64 binary |
| npx warm start vs native binary | Fast Rust CLI | npx warm: 6508 ms; direct native binary: 2 ms; pip wheel install: 68.4 s | npx wrapper adds ~6.5 s Node startup overhead per CLI invocation |
| 14-file multi-format batch conversion | 11.5 s for 38 benchmark docs (fast local conversion) | 205.2 ms total for all 14 files in bench/files (14/14 ok, 255637 bytes) | Includes 5 PDFs (up to 22 pages), 3 DOCX, 2 CSV, 2 XLSX, 1 EPUB, 1 HTML |
| Single-file latency breakdown | Clean Markdown for PDF/Office/EPUB/HTML/URL | paper-ulam.pdf: 53.4 ms; fed-h8.pdf: 82.5 ms; docx-hhs: 7.8 ms; slides.pptx: 3.0 ms; sheet-ers.xlsx: 4.4 ms; epub: 6.3 ms; https://example.com: 955.2 ms | Measured locally via native anymd 8.5.19 binary inside container |
| Token budget & MCP stdio suite | Token budget control, cursor pagination, folder read, cross-file search, --allow-dir | max_tokens=1500 stopped at page 1 (2873 bytes) with cursor "2"; cursor continuation returned page 2 (3122 bytes); search found 10 literal hits & BM25 ranked fallback; --allow-dir returned -32602 outside boundary | Verified over JSON-RPC 2.0 stdio against anymd mcp |

### 自愈修复记录
- local/claude-tokyo:ubuntu24 镜像内置 node v18.19.1 与 python3 3.12.3，但缺少 npm/npx 与 git: 改用白名单镜像 node:22-slim 运行 npx 安装、setup 与 CLI 测试，并用 local/claude-tokyo:ubuntu24 中的 curl + tar 下载 GitHub main 分支归档替代 git clone -> 成功完成 npx 冷/热启动、setup 配置生成及官方测试语料全量拉取
- node:22-slim 与 python:3.12-slim 容器以 root 身份在挂载目录产生缓存文件，导致远端宿主机普通用户 rm -rf 报权限不足: 使用同一挂载卷启动一次性 node:22-slim 容器从内部清理root属主子目录后，再删除宿主机临时目录 -> 远端临时目录与残留容器已全部清理干净

### 上手提醒 / 踩坑点
- 通过 npx -y @sylphx/anymd 直接作为命令行工具反复调用时每次有约 6.5 s 热启动包装开销（原生二进制仅 2 ms），高频 CLI 使用建议用 pip install anymd 或直接调用原生二进制
- 基础安装开箱不含扫描件/图片 OCR 与音视频流解析能力：OCR 需本机已装 tesseract 或执行 anymd setup ocr 下载约 2 GB 本地 doc-VLM 权重；音视频时长/内嵌字幕提取依赖系统 ffprobe/ffmpeg，本地语音转写需额外下载约 2.2 GB Qwen3-ASR 模型（但同目录 .srt 外挂字幕可无依赖直接提取）
- cite_check（PDF 引用定位核验）与 video_timeline / render_frame（精确视频帧提取）属于一次性 $29 的 anymd Pro 功能，免费核心版调用会返回提示引导升级
- 复杂多栏税表（如 IRS form-w4.pdf）偶见跨行左栏标题被拆成多行表格单元格；epub-markitdown.epub 的 YAML frontmatter 中 chapters 字段重复输出了一次
- MCP 的 inspect 工具入参 sources 需传入 {"path": "..."} 或 {"url": "..."} 对象数组，传裸字符串或 {"source": "..."} 会触发参数校验错误

### 拟引用推文草稿
> 给用 AI 读本地文件的兄弟安利 anymd，本地 Rust 工具把 PDF/Office 转成干净 Markdown，治好格式乱码和隐私外泄。批量转 14 份文档只要 205.2 毫秒几乎秒开，但高频用别走 npx（多 6.5 秒开销，原生仅 2 毫秒），扫描件 OCR 需另下约 2 GB 模型。
> 
> 完整实测数据和踩坑记录放评论区。
