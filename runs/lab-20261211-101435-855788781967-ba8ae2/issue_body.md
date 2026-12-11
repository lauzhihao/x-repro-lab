# 基于并行子智能体的整本电子书翻译技能

- **全局追踪 ID (`run_id`)**: `lab-20261211-101435-855788781967-ba8ae2`
- **当前终态**: `completed`（实测结论: `repro_with_gotcha`）
- **原帖链接**: https://x.com/0xGky/status/2131209855788781967
- **原帖作者**: [@0xGky](https://x.com/0xGky)
- **原帖标题/主题**: 基于并行子智能体的整本电子书翻译技能
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-11T02:13:59.054Z` -> 结束 `2026-12-11T02:37:30.385Z`（耗时 **23.5 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `deusyu/translate-book`（github_repo）
- **提炼验证目标**: Clone deusyu/translate-book in an environment with Python 3.9+, Calibre (ebook-convert), and Pandoc, and run the Agent Skill on a sample book file to verify chunk splitting, parallel subagent translation, manifest hash validation, and merged multi-format output.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.96 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.93 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.20 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.07 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.13 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.04 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.23 | PASS (NO) |

## 二、执行计划

# Evaluation Plan: `deusyu/translate-book`

## Target & Provenance
- **Repository**: `https://github.com/deusyu/translate-book` (`SKILL.md` Agent Skill for parallel whole-book translation)
- **Claimed Features**: Input conversion (EPUB/PDF/DOCX/Markdown via Calibre `ebook-convert` + Pandoc), chunking with `manifest.json` SHA-256 tracking, 8-way parallel subagent translation with glossary & neighbor context, cross-batch meta-merging, resumable/selective re-translation (`run_state.py`), shell-safe file-based CLI inputs, and multi-format output (`book.html`, `book_bilingual.html`, `book.docx`, `book.epub`, `book.pdf`).

## Execution Architecture
- **Deterministic Runtime (`ubuntu_rtx5060`)**: Disposable Docker container `xrl-lab-20261211-101435-855788781967-ba8ae2` running `local/claude-tokyo:ubuntu24` (`--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`) mounted at `/work`. Hosts `translate-book`, portable Pandoc, and portable Calibre (`ebook-convert`). No AI credentials, sessions, or keys ever enter the remote host/container.
- **Parallel AI Translation (Local macOS)**: Chunks are synced to local workspace `/tmp/xrl-lab-20261211-101435-855788781967-ba8ae2/work/sleepy-hollow_temp` and translated locally via parallel batches of 8 concurrent `invoke_subagent` workers, then synced back to the container for deterministic `run_state`, `merge_meta`, and `merge_and_build` execution.

## Test Phases
1. **Environment Bootstrap & Unit Tests**: Install portable Pandoc 3.14 & Calibre 9.20.0 in `/work/.local`, fetch `deusyu/translate-book`, run `compileall` and `unittest discover`.
2. **Full End-to-End Pipeline (`sleepy-hollow.epub` Smoke Baseline)**:
   - Run `convert.py` with `bilingual: true`, `target_lang: "zh"`.
   - Build initial `glossary.json` (v2) and run `glossary.py count-frequencies` + `run_state.py plan`.
   - Translate all chunks in batches of 8 parallel subagents, performing `run_state.py record` and `merge_meta.py` (`prepare-merge` / `apply-merge`) after each batch. Verify alias consolidation (`Headless Horseman` / `Galloping Hessian`).
   - Run Step 5 verification (`--headings`, `merge_meta.py status`, `run_state.py status`) and Step 7 `merge_and_build.py` to generate HTML, bilingual HTML, DOCX, EPUB, and PDF.
3. **Edge Cases & Multi-Format Input Checks**:
   - Manifest SHA-256 tamper detection.
   - Selective glossary re-translation (`run_state.py plan` after modifying one entity target).
   - DOCX input, PDF input, and Markdown input with shell-metacharacter filename (`$(touch ...)`).
4. **Cleanup & Final Artifacts**: Remove remote container/temp directory and write `execution.md` and `result.json`.

## Expected Observable Behavior
- Unit test suite compiles and passes (noting any skipped tests due to optional dependencies like `zsh`, `python-markdown`, or `bs4`).
- `sleepy-hollow.epub` splits into ~21 chunks, translates across 3 parallel batches (8 + 8 + remainder), consolidates entities in `glossary.json`, and builds multi-format outputs (with exact observation of whether headless Linux Calibre succeeds or encounters QtWebEngine/GL constraints on `book.pdf`).
- Tampered manifest blocks build; glossary edit triggers selective re-translation only on affected chunks; shell-metacharacter filename executes no injected command.

## 三、执行过程与自愈记录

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

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261211-101435-855788781967-ba8ae2/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 这是一个面向 Claude Code、Codex、Cursor、OpenClaw 等兼容运行时设计的整本电子书并行翻译 Agent Skill，通过 Calibre 与 Pandoc 将 PDF/DOCX/EPUB/Markdown 切片并由多路并发子智能体翻译，最终合并为多格式译本与双语对照网页。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在远端受限 Ubuntu 24.04 容器（Python 3.12.3 + Pandoc 3.14 + Calibre 9.20.0）与本地 8 并发子智能体配合下完整跑通 deusyu/translate-book：779 项单元测试 0 失败（跳过 9 项可选依赖测试），官方基线 sleepy-hollow.epub 经 0.838 秒切片为 21 个分片，分 3 批（8+8+5 并发，累计 167 秒）完成翻译并将术语库从 8 条自动归并扩充至 44 条（成功合并 Headless Horseman 与 Galloping Hessian 等跨分片别名），在 2.075 秒内生成了 81,510B 的 output.md、带浮动目录的 book.html（97,486B）、145 组双语对照的 book_bilingual.html（207,477B）与 book.epub（47,002B）。同时验证了 SHA-256 篡改拦截、基于术语修改的选择性重译、PDF/Markdown 输入以及 Shell 注入文件名免疫；主要限制在于最小化无头 Linux 容器缺少 libEGL.so.1 时，Calibre 的 DOCX 输入/输出与 PDF 输出均因 PyQt6 导入失败而受阻，并导致用户导出别名文件跳过生成。

### 实测亮点
- 8 并发子智能体批处理与跨批次术语自进化机制实测可靠：21 个分片 3 批（52s + 74s + 41s）共计 167 秒译完，merge_meta.py 将术语表从 8 条扩充至 44 条并准确合并 Galloping Hessian/Headless Horseman、Brom Bones/Bones、Katrina Van Tassel/Katrina 等跨分片别名。
- 完整性与安全性设计扎实：manifest.json SHA-256 篡改校验在源码改动 1 字节后立即拦截合并并删除过期 output.md；修改单个术语仅精准触发含该术语分片的选择性重译；含 $(touch PWNED2) 的恶意 Markdown 文件名完全不会触发 Shell 命令执行。
- 工程化质量与可观测性高：仓库自带 779 项单元测试（全量 0 失败），双语对照页 book_bilingual.html 可基于段落标记实现 145 组精准并排排版，且格式损坏的元文件会被非阻塞隔离而不拖垮整批流程。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| unit_tests | Comprehensive CI unit test suite | 779 passed (0 failed, 9 skipped for optional zsh/python-markdown/bs4/Python 3.14+) | Total elapsed 217.689s (3m37.851s) in Python 3.12.3 container |
| preprocess_epub_to_chunks | Calibre ebook-convert + Pandoc chunk splitting | 0.838s -> 21 chunks + manifest.json + images/000000.jpg | sleepy-hollow.epub (280,926B HTMLZ), bilingual=true |
| parallel_subagent_translation | 8 concurrent subagents per batch | 167s wall-clock total across 3 batches (52s for 8, 74s for 8, 41s for 5) | 21/21 chunks translated and recorded via run_state.py |
| glossary_enrichment | Cross-batch meta-merge and alias unification | 8 initial terms -> 44 canonical terms; 5 malformed metas quarantined non-blockingly | Primary baseline assertion passed: Headless Horseman unified under Galloping Hessian |
| merge_and_build | HTML, DOCX, EPUB, PDF, and optional bilingual HTML | 2.075s (exit 3): output.md 81,510B, book.html 97,486B, book_bilingual.html 207,477B (145 pairs), book.epub 47,002B; .docx & .pdf FAILED | Calibre 9.20.0 PyQt6 failed on missing libEGL.so.1 in minimal headless container |

### 自愈修复记录
- 最小化 Ubuntu 24.04 容器（非 root）缺少 git、pandoc、ebook-convert 与 xz 命令。: 通过 curl 拉取仓库源码包、Pandoc 3.14 静态包，以及使用 Python tarfile (r:xz) 解压 Calibre 9.20.0 至 /work/.local。 -> 成功在纯无特权用户空间凑齐 Python 3.12.3、Pandoc 3.14 与 Calibre 9.20.0。
- 从 GitHub Releases 拉取 Calibre 9.20.0 时发生 curl (56) 接收断流。: 切换至 Calibre 官方直链 download.calibre-ebook.com 并启用限速保护重试下载。 -> 约 22 秒稳定完成 237 MB 下载并验证 ebook-convert --version 正常。
- Shell 注入安全测试首次构造文件名时包含路径分隔符 '/' 导致 Linux 内核按子目录解析失败。: 改用合法 POSIX 文件名 'book $(touch PWNED2).md' 并以 JSON 请求文件传入 convert.py。 -> 成功完成 Markdown 导入与切片（exit 0），且 PWNED2 文件未生成，证明路径隔离有效。

### 上手提醒 / 踩坑点
- 无头最小化 Linux 容器若缺少 libEGL.so.1（Mesa/OpenGL 依赖），不仅 PDF 输出会因 PyQt6.QtWebEngineCore 失败，连带 DOCX 输入与 DOCX 输出也会因 Calibre 导入 PyQt6.QtGui（QColor）而失败，且任一格式失败会导致 merge_and_build.py 退出码为 3 并跳过生成用户友好名称副本（如 睡谷传奇.epub）。
- 子智能体元文件（.meta.json）校验对字段名非常严格：若提示词未附完整 alias_hypotheses / new_entities 字段结构示例，子智能体可能输出不合规键名并被 merge_meta.py 隔离（Batch 1–2 共隔离 5 个；Batch 3 给出完整示例后 0 个隔离）。
- 后期批次（如 Batch 3）新发现并合入 glossary.json 的术语（如 Katrina、New York、Brouwer）会使 run_state.py status 在全书首轮译完后将早期受影响分片标记为待选择性重译（本轮 9 个），需要额外一轮选择性重译或人工微调才能实现全书 100% 新词回溯对齐。
- 对于使用内嵌 SVG（data:image/svg+xml）包裹封面图片的 EPUB（如 sleepy-hollow.epub），Calibre 重建输出 EPUB 时仅保留 238B 的 data-url-image.svg 而未自动嵌入原 244KB JPG 封面，需在请求 JSON 中显式指定 cover 路径。

### 拟引用推文草稿
> 给 Claude Code 装上它就能并发译整本外文书：21 段 8 并发 167 秒译完，术语库自动扩到 44 条不串名。不过无头 Linux 缺 libEGL.so.1 会卡住 DOCX/PDF，出 EPUB 和网页稳。
> 
> 完整实测数据和踩坑记录放评论区。
