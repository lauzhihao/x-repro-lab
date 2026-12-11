# `SylphxAI/anymd` 实操评测执行日志

## 1. 环境准备与运行时探测

评测在远端计算节点 `ubuntu_rtx5060` (`ubuntu-rtx5060`) 上进行，全程在带有严格权限限制（丢弃全部 Linux capabilities、`no-new-privileges`、8 CPU、16 GB 内存、256 PIDs 限制）的一次性容器内执行，容器镜像采用预置可靠出网能力的 `local/claude-tokyo:ubuntu24`，仅挂载本轮临时工作目录 `/work`。

探测容器基础工具链：

```bash
uname -a
ldd --version | head -n 1
nproc
for cmd in git node npm npx python3 pip3 uv curl tesseract ffmpeg ffprobe; do
  printf "%-10s: %s\n" "$cmd" "$(command -v "$cmd" || echo MISSING)"
done
```

实际输出（exit 0）：

```text
Linux 8c55f5e3257d 7.0.0-43-generic #43~24.04.1-Ubuntu SMP PREEMPT_DYNAMIC Sat Oct 31 [REDACTED_IP] UTC 2 x86_64 x86_64 x86_64 GNU/Linux
ldd (Ubuntu GLIBC 2.39-0ubuntu8.9) 2.39
16
git       : MISSING
node      : /usr/bin/node
npm       : MISSING
npx       : MISSING
python3   : /usr/bin/python3
pip3      : MISSING
uv        : MISSING
curl      : /usr/bin/curl
tesseract : MISSING
ffmpeg    : MISSING
ffprobe   : MISSING
v18.19.1
Python 3.12.3
```

### 自愈记录 1 & 2：容器内缺失 `git`、`npm`/`npx` 与 `pip`
1. 容器镜像未内置 `git`，改用 `curl` 拉取官方主分支源码归档压缩包并解压至 `/work/anymd`（记录 `main` 分支最新提交为 `96babba`），完整获取 `bench/files/`（14 个基准测试文件）与 `test/fixtures/`。
2. 容器内仅自带 Node `v18.19.1` 而无 `npm`/`npx`，从官方分发站拉取 `node-v22.14.0-linux-x64.tar.gz` 解压至 `/work/node22`，获得 `node v22.14.0`、`npm 10.9.2`、`npx 10.9.2`（exit 0）。
3. 尝试用 `get-pip.py` 初始化 Python 虚拟环境时命令挂起超过 120s（超时后终止并清理），随后通过 `curl` 直接查询 PyPI JSON 接口并拉取 `anymd-8.5.19-py3-none-manylinux_2_17_x86_64.manylinux2014_x86_64.whl`（12,072,967 字节）解压至 `/work/pypkg`，成功验证 Python API 与附带的原生二进制。

```bash
curl -fsSL https://api.github.com/repos/SylphxAI/anymd/commits/main
curl -fsSL https://codeload.github.com/SylphxAI/anymd/tar.gz/refs/heads/main | tar -xz --strip-components=1 -C /work/anymd
curl -fsSL https://nodejs.org/dist/v22.14.0/node-v22.14.0-linux-x64.tar.gz | tar -xz --strip-components=1 -C /work/node22
```

---

## 2. 安装路径实测（`npx`、本地 `npm` 与 PyPI Wheel）

### 2.1 `npx -y @sylphx/anymd` 首次/热启动、`doctor` 与 `setup --dry-run`

```bash
npx -y @sylphx/anymd --version
npx -y @sylphx/anymd doctor
npx -y @sylphx/anymd setup --dry-run
```

实际输出（均为 exit 0）：

```text
Cold npx -y @sylphx/anymd --version: exit=0 elapsed=5.314s, stdout: anymd 8.5.19
Warm npx -y @sylphx/anymd --version: exit=0 elapsed=6.176s, stdout: anymd 8.5.19

anymd 8.5.19 (native Rust)
  tesseract    not found  OCR for images and scanned PDF pages
  ffprobe      not found  audio/video metadata and chapters
  ffmpeg       not found  embedded subtitles and transcript audio
Transcripts (--transcript):
  ASR runtime    transcribe-cpp 0.2.4 (CPU, bundled)
  ASR model      not installed: Qwen3-ASR-1.7B-Q8_0.gguf (2185 MB, SHA-256 pinned)
  anymd Pro ($29 once): verify PDF quotes (`cite_check`) and extract SHA-256 video frames offline — run `anymd pro buy` or visit https://anymd.sylphx.com/pricing

anymd setup (dry run)
  No MCP clients detected. Add this to your client's MCP config:
{"mcpServers":{"anymd":{"args":["-y","@sylphx/anymd","mcp"],"command":"npx"}}}
```

### 2.2 本地 `npm install` 与原生 Rust 二进制直调对比

```bash
npm --prefix /work/npm-local install @sylphx/anymd
find /work/npm-local/node_modules/@sylphx -maxdepth 4 -type f \( -name "anymd*" -o -name "*.node" \) -exec ls -lh {} +
```

实际输出：
- `npm install` 耗时 `0.339s`（`added 2 packages in 299ms`）。
- 原生可执行文件 `/work/npm-local/node_modules/@sylphx/anymd-linux-x64-gnu/anymd` 体积为 **27M**（JS 包装脚本 `anymd.js` 为 `2.2K`）。
- 直接执行原生二进制 `--version` 三次耗时分别为 **2.80 ms**、**2.77 ms**、**3.08 ms**（相比 `npx -y` 的 5.314 s / 6.176 s，启动开销差约 1,800–2,200 倍）。

### 2.3 PyPI Wheel (`anymd 8.5.19`) 与 Python API 实测

从 PyPI 拉取 x86_64 manylinux wheel 并解包检查：
- 内置原生二进制 `anymd-8.5.19.data/scripts/anymd`（27,640,032 字节），外加 `anymd/__init__.py`、`_api.py`、`langchain.py`、`llamaindex.py`。
- 公开符号：`['AnyMDError', 'BinaryNotFoundError', 'ConversionError', 'ConversionTimeoutError', 'Document', 'convert']`。
- 调用 `anymd.convert("/work/anymd/test/fixtures/sample.pdf")` 耗时 **5.09 ms**，返回 `Document` 对象（含 `metadata`、`source`、`text`，输出 3000 字符）。

---

## 3. 多格式 CLI 转换质量与性能基准测试

使用原生 Rust 二进制 `/work/npm-local/node_modules/@sylphx/anymd-linux-x64-gnu/anymd` 对官方 `bench/files/` 与 `test/fixtures/` 及合成 PNG 图像逐一运行转换并统计耗时与输出长度：

```text
=== Individual Format Benchmarks ===
PDF financial            | rc=0 |   67.46 ms | in=  186358 B | out=  68031 chars
PDF borderless           | rc=0 |    5.56 ms | in=   19649 B | out=   1907 chars
PDF academic             | rc=0 |   34.94 ms | in=  158704 B | out=  28174 chars
PDF form W4              | rc=0 |   32.46 ms | in=  189925 B | out=  20864 chars
PDF form W9              | rc=0 |   31.91 ms | in=  140815 B | out=  38215 chars
PDF figures              | rc=0 |    3.90 ms | in=    2805 B | out=    419 chars
PDF scanned (default)    | rc=0 |    3.16 ms | in=   25865 B | out=    458 chars
PDF scanned (--ocr)      | rc=0 |    2.67 ms | in=   25865 B | out=    286 chars
DOCX report              | rc=0 |    8.86 ms | in=   47893 B | out=  16889 chars
DOCX alt-text            | rc=0 |    2.60 ms | in=    9880 B | out=    249 chars
PPTX slides              | rc=0 |    2.64 ms | in=    4301 B | out=    296 chars
XLSX crop                | rc=0 |    3.08 ms | in=   19449 B | out=   1259 chars
XLSX markitdown          | rc=0 |    2.03 ms | in=   11562 B | out=    607 chars
CSV quakes               | rc=0 |    2.53 ms | in=   24523 B | out=  24515 chars
EPUB markitdown          | rc=0 |    2.31 ms | in=    2677 B | out=    421 chars
EPUB field-notes         | rc=0 |    1.80 ms | in=    2197 B | out=    292 chars
HTML BLS                 | rc=0 |    6.41 ms | in=  125925 B | out=  22812 chars
PNG synthetic (default)  | rc=0 |    2.39 ms | in=     235 B | out=    178 chars
PNG synthetic (--ocr)    | rc=0 |    1.97 ms | in=     235 B | out=    196 chars

=== Batch Benchmark: all 14 files in bench/files/ ===
Batch single invocation (14 files, 1.07 MB): rc=0, elapsed=0.150s, out_chars=257972, est_tokens=64493
Sequential 14 invocations: ok=14/14, elapsed=0.186s, out_chars=255645, peak_rss_kb=33964
npx -y invoice-borderless.pdf: rc=0, elapsed=1.950s, out_chars=1907
```

### 3.1 输出质量与子命令验证

1. **无边框稀疏表格 PDF (`invoice-borderless.pdf`)**：完整还原 6 列对齐表结构（`Product Code | Location | Expected | Actual | Variance | Status`），空单元格准确留空，未错位。
2. **学术论文 PDF (`paper-ulam.pdf`) 与分页 (`--pages 1-2 --max-tokens 800`)**：
   - 自动注入 `<!-- outline -->` 目录摘要与 `<!-- page 1 -->` 页码锚点，作者脚注和数学符号完整保留。
   - 到达 800 token 预算时输出分页提示：`<!-- Stopped at the 800-token budget. Continue with cursor: "2", or pick pages, or raise max_tokens. -->`。
3. **图表/幻灯片内嵌图片 (`figure-report.pdf`、`slides.pptx`)**：自动将内嵌 PNG 提取至本地缓存目录，并在 Markdown 中插入带图片说明与尺寸注释的引用（如 `<!-- image: 240x150, page 1 -->`、`<!-- image: 100x100, slide 1 -->`）。
4. **扫描 PDF (`scanned-page.pdf`) 与合成 PNG (`test_img.png`)**：
   - 未启用本地 OCR 时诚实提示第 1 页为纯扫描页无文本层，同时仍正常提取第 2 页的文本层与内嵌图片；PNG 返回格式、分辨率（`200 × 60 px`）和体积表格。
   - 需注意：即便系统未安装 `tesseract`，每次执行 PDF 或图片转换时标准错误流仍会打印一次提示 `anymd OCR: using tesseract; run anymd setup ocr to opt into local doc-VLM OCR (~2 GB weights and the OCR engine).`。
5. **Word / Excel / HTML**：
   - `docx-hhs-market-research.docx` 与 `sheet-ers-crop-insurance.xlsx` 标题层级和表格均完整输出。
   - `html-bls-ooh-software-developers.html` 能提取正文并剔除外部导航噪音，但其中 Quick Facts 表格左侧字段名列输出为空单元格（如 `||$134,040 per year $64.44 per hour|`），属于 HTML 复杂定义表格解析边角瑕疵。
6. **`outline`、`search`、`stdin` 与在线 URL**：
   - `anymd outline` 支持树状 (`tree`) 和 `json` 节点输出（含页码/章节及字节区间）。
   - `anymd search` 字面检索 `Commercial and industrial loans` 在 45 个分段中命中 11 处并给出节点路径与页码；`--mode ranked` BM25 检索正常返回打分与高亮片段。
   - `cat ... | anymd -` 自动识别 HTML 与 PDF 标准输入流。
   - `anymd https://example.com` 成功抓取并返回干净正文文本。

---

## 4. 本地 MCP 服务器 stdio 协议验证（无 API Key）

编写 Python JSON-RPC 2.0 stdio 测试脚本 `/work/test_mcp.py`，直接驱动 `anymd mcp` 与无参数管道模式 `npx -y @sylphx/anymd`：

```text
=== 1. Native `anymd mcp` full protocol test ===
initialize (3.06 ms): serverInfo={"name": "anymd", "version": "8.5.19"}
tools/list (0.71 ms): count=4, names=['inspect', 'outline', 'read', 'search']
outline paper-ulam.pdf (19.73 ms): isError=False, len=4648
outline field-notes.epub (0.35 ms): isError=False
read invoice-borderless.pdf (2.54 ms): isError=False, len=1999, has_table=True
read paper-ulam.pdf max_tokens=1000 (18.99 ms): len=2873, cursor="2"
read cursor='2' (27.26 ms): isError=False, showing: pages 2
search literal (84.22 ms): isError=False, 11 matches (14 files, 57 sections searched)
search BM25 ranked (18.06 ms): isError=False, top 3 returned
inspect structure (16.05 ms): isError=False, len=35700, confidence=deterministic
inspect cite_check (0.13 ms): isError=False, text="Cite-check is part of anymd Pro ($29 one-time offline licence)..."

=== 2. Bare `npx -y @sylphx/anymd` piped-stdin auto-MCP check ===
npx bare initialize (1520.37 ms): serverInfo={"name": "anymd", "version": "8.5.19"}
npx bare tools/list (0.56 ms): ['inspect', 'outline', 'read', 'search']

=== 3. Security confinement test (--allow-dir=/work/anymd/test/fixtures) ===
allowed path read (4.33 ms): isError=False, len=2953
outside allow-dir (fed-h8.pdf) (0.17 ms): error code=-32602 "Access denied: path '/work/anymd/bench/files/fed-h8.pdf' is outside the configured allowed directories."
outside allow-dir (/etc/hostname) (0.07 ms): error code=-32602 "Access denied: path '/etc/hostname' is outside the configured allowed directories."
```

### MCP 协议细节观察
- `read` 与 `outline` 使用 `source`（单数字符串），`search` 使用 `sources`（字符串数组），而 `inspect` 使用 `sources`（`PdfEvidenceSource` 对象数组，如 `[{"path": "..."}]`）；初次以字符串数组调用 `inspect` 时会触发参数反序列化错误（`expected struct PdfEvidenceSource`），按 `examples/inspect-structure.json` 传入对象后即可正常工作。
- 免费本地模式可执行 `inspect` 的 `structure` 操作（返回带几何坐标和置信度的结构化 JSON）；调用 Pro 专属的 `cite_check` 时未报错崩溃，而是明确提示需购买一次性的 `anymd Pro` 离线授权（$29）。
- `--allow-dir` 沙箱隔离严格生效，越权路径均被 JSON-RPC `-32602` 错误拦截。

---

## 5. 远端清理与收尾

评测完成后，在 `ubuntu-rtx5060` 执行容器销毁与临时目录清理：

```bash
docker rm -f xrl-lab-20261211-145857-800479437195-43ae0d
docker ps -a --filter label=xrl.run_id=lab-20261211-145857-800479437195-43ae0d
rm -rf /tmp/xrl-lab-20261211-145857-800479437195-43ae0d
```

确认无残留容器与远端临时文件（exit 0）。
