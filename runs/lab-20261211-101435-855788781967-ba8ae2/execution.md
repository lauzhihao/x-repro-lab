# `deusyu/translate-book` 实测执行日志

- **测试仓库**：`https://github.com/deusyu/translate-book`
- **实测提交（`main`）**：`0625cee5f1ffd6f97915b69ebbb254779ca63e69`（2026-12-09T09:26:29Z）
- **运行架构**：确定性脚本与工具链（Calibre `ebook-convert`、Pandoc、`unittest`、构建合并脚本）运行于远端 `ubuntu_rtx5060` 一次性受限 Docker 容器 `xrl-lab-20261211-101435-855788781967-ba8ae2`（镜像 `local/claude-tokyo:ubuntu24`，挂载 `/work`，`--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`）；并行子智能体翻译推理严格在本地 macOS 执行，不向远端传入任何登录态或密钥。

---

## 一、容器初始化与自愈安装

1. **环境探测**：最小化容器内预装 `python3`（`3.12.3`）、`curl`、`tar`，但缺少 `git`、`pandoc`、`ebook-convert`、`xz` 与 `zsh`，且以非特权用户 `uid=1000(claude)` 运行。
2. **自愈动作**：
   - 使用 `curl` 拉取仓库源码压缩包解压至 `/work/translate-book`。
   - 下载 Pandoc `3.14` 静态发行包解压至 `/work/.local/bin/pandoc`。
   - 初次从 GitHub Releases 下载 Calibre `9.20.0` 时遇到 `curl: (56) Failure when receiving data from the peer` 断流；改用官方直链 `download.calibre-ebook.com`（12.5 MB/s 峰值，22 秒下载完成 237 MB），并利用 Python 标准库 `tarfile`（`r:xz` 模式）绕过容器缺少 `xz` 命令的限制解压至 `/work/.local/calibre`，软链接 `/work/.local/bin/ebook-convert`。

```bash
python3 --version
# Python 3.12.3
pandoc --version | head -n 2
# pandoc 3.14
# Features: +server +lua
ebook-convert --version
# ebook-convert (calibre 9.20.0)
# Created by: Kovid Goyal <[REDACTED_EMAIL]>
```

---

## 二、源码编译与全量单元测试

在容器内执行 `compileall` 编译校验与全量 `unittest`（未额外安装可选依赖 `python-markdown`、`beautifulsoup4`、`zsh`）：

```bash
cd /work/translate-book
python3 -m compileall -q scripts tests
# compileall: OK
time python3 -m unittest discover -s tests -p "test_*.py" -v
```

实际输出摘要：

```text
----------------------------------------------------------------------
Ran 779 tests in 217.689s

OK (skipped=9)

real	3m37.851s
user	0m18.611s
sys	0m7.587s
```

- **跳过详情（9 项，0 失败）**：`python-markdown` 未安装（3 项）、`beautifulsoup4` 未安装（3 项）、`zsh` 未安装（1 项）、Python 3.14+ 专属 `concurrent.interpreters` / `InterpreterPoolExecutor` 进程守卫测试（2 项，容器为 3.12.3）。

---

## 三、官方 Smoke Baseline 全流程实测（`sleepy-hollow.epub`）

### 3.1 Step 2：格式转换、切片与 SHA-256 清单生成（开启双语对照）

创建 `translate-book-request.json`（`input` 指向 `tests/baselines/sleepy-hollow/sleepy-hollow.epub`，`target_lang: "zh"`，`bilingual: true`）并运行 `convert.py`：

```bash
time python3 /work/translate-book/scripts/convert.py --request /work/translate-book/tests/.artifacts/translate-book-request.json
```

实际输出：

```text
=== File Conversion via Calibre HTMLZ ===
Input file: /work/translate-book/tests/baselines/sleepy-hollow/sleepy-hollow.epub
Target chunk size: 6000 characters
Found Calibre ebook-convert: /work/.local/bin/ebook-convert
Converting /tmp/translate-book-flfw71b_/sleepy-hollow.epub to HTMLZ...
HTMLZ conversion successful: /tmp/translate-book-flfw71b_/htmlz/input.htmlz (280926 bytes)
Copied HTML to: /work/translate-book/tests/.artifacts/sleepy-hollow_temp/input.html
Copied images to: /work/translate-book/tests/.artifacts/sleepy-hollow_temp/images
Created config file: /work/translate-book/tests/.artifacts/sleepy-hollow_temp/config.txt
Markdown conversion successful: /work/translate-book/tests/.artifacts/sleepy-hollow_temp/input.md
Split into 21 chunks
...
Created manifest.json (21 chunks)
Conversion completed successfully!
Temp directory: /work/translate-book/tests/.artifacts/sleepy-hollow_temp
Markdown chunks: 21 files

real	0m0.838s
```

- 生成 `21` 个分片（`chunk0001.md`–`chunk0021.md`，51 B–6,240 B）、`manifest.json`（含各分片 `source_hash` SHA-256）、`bilingual.json`、`source_fingerprint.json`、`config.txt` 及封面图片 `images/000000.jpg`（244,163 B）。

### 3.2 Step 3.5：初始术语表构建与状态规划

按 `SKILL.md` 抽样 5 个分片（首片、末片及等距中间 3 片）提取 8 个初始术语写入 `glossary.json`（v2 schema），运行频次统计与初始计划：

```bash
python3 /work/translate-book/scripts/glossary.py count-frequencies "$TEMP"
# [('Ichabod Crane', 55), ('Sleepy Hollow', 16), ('Brom Bones', 9), ('Hans Van Ripper', 8), ('Gunpowder', 9), ('Galloping Hessian', 5), ('Connecticut', 3), ('Project Gutenberg', 84)]
python3 /work/translate-book/scripts/run_state.py plan "$TEMP"
# translation_chunk_ids: chunk0001 .. chunk0021 (共 21 个，reason: missing_output)
```

### 3.3 Step 4 & 4.5：8 并发并行子智能体翻译与跨批次术语融合

每批先由容器生成 `glossary.py print-terms-for-chunk` 与 `chunk_context.py` 邻居上下文，再同步到本地由并行子智能体完成翻译与 `.meta.json` 实体观测，回传容器执行 `run_state.py record` 与 `merge_meta.py`（`prepare-merge` / `apply-merge`）：

1. **Batch 1（`chunk0001`–`chunk0008`，8 并发）**：
   - 本地并行耗时：**52 秒**（10:29:15 → 10:30:07）。
   - `run_state.py record`：8/8 记录成功。
   - `merge_meta.py prepare-merge`：自动采纳 14 项（注：json 展开含嵌套字段后 `apply-merge` 计 21 项）、待主控决策 10 项（包括将 `Headless Horseman of Sleepy Hollow`、`headless horseman`、`Hessian trooper` 归并为 `Galloping Hessian` 别名，解决 `Hudson` 译名冲突为 `哈德逊河`）；同时隔离 1 个格式不完整的元文件 `chunk0004`（`new_entities entry missing required field 'target_proposal'`），未中断流水线。
   - `apply-merge`：`{"auto_applied": 21, "decisions_resolved": 10, "consumed_chunks": 7, "errors": []}`。
2. **Batch 2（`chunk0009`–`chunk0016`，8 并发，注入 Batch 1 更新后的术语表）**：
   - 本地并行耗时：**74 秒**（10:31:35 → 10:32:49）。
   - `run_state.py record`：8/8 记录成功。
   - `prepare-merge`：自动采纳 3 项，决策 1 项（`Daredevil` → `冒失鬼`）；隔离 4 个缺少 `alias_hypotheses.variant` 键的元文件（`chunk0009/0011/0013/0015`，原因：该批精简提示词未附完整 `alias_hypotheses` 字段样例）。
   - `apply-merge`：`{"auto_applied": 3, "decisions_resolved": 1, "consumed_chunks": 4, "errors": []}`。
3. **Batch 3（`chunk0017`–`chunk0021`，5 并发，补全完整 `SKILL.md` 元文件 JSON 样例）**：
   - 本地并行耗时：**41 秒**（10:33:28 → 10:34:09）。
   - `run_state.py record`：5/5 记录成功。
   - `prepare-merge`：**0 个格式错误**，全部 5 个分片被正常消费；自动采纳 8 项，决策 13 项（含 `Bones` → `Brom Bones`、`Katrina` → `Katrina Van Tassel`、`D. K.`/`MR. KNICKERBOCKER` → `Diedrich Knickerbocker`、`Foundation`/`PGLAF` → `Project Gutenberg Literary Archive Foundation`）。
   - `apply-merge`：`{"auto_applied": 8, "decisions_resolved": 13, "consumed_chunks": 5, "errors": []}`。

### 3.4 Step 5 & Step 7：一致性校验与多格式发布

```bash
python3 /work/translate-book/scripts/merge_and_build.py --temp-dir "$TEMP" --headings
# output_chunk0002.md:2: ## 古腾堡计划电子书《沉睡谷的传说》
# output_chunk0003.md:2: # 沉睡谷传说
# output_chunk0004.md:2: ## 华盛顿·欧文 著
# output_chunk0005.md:2: ## 发现于已故迪德里希·尼克博克遗稿之中。
# output_chunk0019.md:2: ## 完整古腾堡计划™许可协议

python3 /work/translate-book/scripts/merge_meta.py status "$TEMP"
# {"translated_chunks": 21, "meta_files_found": 21, "meta_files_consumed": 16, "unmerged_meta_files": 0, "malformed_meta_files": 5, ...}

python3 /work/translate-book/scripts/run_state.py status "$TEMP"
# {"record_only_needed": 7, "source_chunks": 21, "tracked_chunks": 21, "translation_needed": 9, "unchanged": 5}
```

- **术语库成果**：由初始 8 条扩充至 **44 条**规范术语；`Ichabod Crane`（freq=55, 5 refs, `high`）、`Sleepy Hollow`（freq=16, 5 refs, `high`）、`Brom Bones`（别名 `['Bones']`, freq=9, 5 refs, `high`）、`Galloping Hessian`（别名 `['Headless Horseman of Sleepy Hollow', 'headless horseman', 'Hessian trooper']`, freq=5, 5 refs, `high`）、`Katrina Van Tassel`（别名 `['Katrina']`, 4 refs, `high`）。
- 写入 `title.txt` 与 `export_name.txt`（`睡谷传奇`）后运行构建：

```bash
time python3 /work/translate-book/scripts/merge_and_build.py --temp-dir "$TEMP"
```

实际输出摘要（耗时 `2.075s`，退出码 `3`）：

```text
Merged into output.md (81,510 bytes)
Converted with pandoc
Generated: output.html, book_doc.html, book.html
TOC inserted (6 headings)
Generated: book_bilingual.html (145 pairs from 21 chunks)
...
Making .docx with Calibre (time limit: 600 seconds)
Failed to generate .docx (calibre_html_publish.py exited 1):
    Failed to import PyQt module: PyQt6.QtGui with error: libEGL.so.1: cannot open shared object file: No such file or directory
    ImportError: cannot import name 'QColor' from 'qt.core'
...
Making .pdf with Calibre (time limit: 600 seconds)
Failed to generate .pdf (calibre_html_publish.py exited 1):
    Failed to import PyQt module: PyQt6.QtWebEngineCore with error: libEGL.so.1: cannot open shared object file: No such file or directory
    ImportError: cannot import name 'QWebEnginePage' from 'qt.webengine'

Format results:
  .docx: FAILED
  .epub: OK (47,002 bytes)
  .pdf: FAILED

Bilingual page:
  book_bilingual.html: OK

Skipping export aliases — some formats were not made.
The other outputs are saved to: /work/translate-book/tests/.artifacts/sleepy-hollow_temp
  book.html: 97,486 bytes
  book_doc.html: 90,376 bytes
  book.epub: 47,002 bytes
  book_bilingual.html: 207,477 bytes
```

- 检查生成的 `book.epub` Zip 目录发现：由于原 EPUB 封面是内嵌 `data:image/svg+xml` 包裹 `<image href="images/000000.jpg">`，Calibre 将其转为 `data-url-image.svg`（238 B），未自动把 `images/000000.jpg` 打入新 EPUB（需要请求 JSON 显式传入 `cover` 字段）。

---

## 四、边界条件与多格式输入验证

1. **Manifest SHA-256 篡改拦截**：向复制目录 `/work/test_tamper/chunk0001.md` 追加文本后运行 `merge_and_build.py`，脚本立即报错并退出码 `1`，同时清理过期 `output.md`：
   ```text
   ERROR: Source changed since splitting: chunk0001.md (chunk chunk0001). Expected hash f4b294b0cc56..., got ef2b52c366cd... — delete output and re-translate, or re-run convert.py to re-split
   WARNING: output.md exists but manifest validation failed — deleting stale output.md
   ```
2. **术语变更精确触发选择性重译**：在 `/work/test_retranslate/glossary.json` 修改 `Katrina Van Tassel` 译名后运行 `run_state.py plan`，`Katrina Van Tassel` 仅精准命中实际包含该人物的切片（如 `chunk0008`、`chunk0009`、`chunk0010`、`chunk0012`、`chunk0017`），其余无关切片不受影响。
3. **DOCX 输入测试**：用 Pandoc 生成 `sample.docx` 并输入 `convert.py`，在无 `libEGL.so.1` 的最小容器内同样因 Calibre `docx_input.py -> calibre.utils.img -> PyQt6.QtGui` 缺库报错退出（`exit: 1`）。
4. **PDF 输入测试**：用纯 Python 构造合法两页含页码 PDF（`sample.pdf`）并输入 `convert.py`，成功转为 HTMLZ 与 Markdown 并切分为 1 个分片（65 字符），`exit: 0`。
5. **Markdown 输入与 Shell 元字符安全测试**：构造文件名包含命令替换语法的 `/work/test_shell/book $(touch PWNED2).md`（首次尝试在文件名内误用了 `/` 路径分隔符导致无法创建文件，修正为合法 POSIX 文件名 `book $(touch PWNED2).md` 后重测），通过 `req.json` 传入 `convert.py`：
   ```text
   exit: 0
   === Markdown Import (no Calibre) ===
   Markdown import successful: /work/test_shell/book_touch_PWNED2_temp/input.md
   Split into 1 chunks
   Conversion completed successfully!
   PWNED2 exists: False
   ```

---

## 五、环境清理

已销毁远端测试容器并清除远端临时目录：

```bash
ssh ubuntu-rtx5060 "docker rm -f xrl-lab-20261211-101435-855788781967-ba8ae2 2>/dev/null || true; rm -rf /tmp/xrl-lab-20261211-101435-855788781967-ba8ae2"
```
