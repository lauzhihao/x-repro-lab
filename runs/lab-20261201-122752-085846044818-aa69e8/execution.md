# `anthropics/skills` 动手评测执行日志 (`lab-20261201-122752-085846044818-aa69e8`)

- **执行路线**：`prompt_cli`（本地 macOS 无头终端，隔离目录 `/tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work`）
- **基础工具版本**：`git 2.50.1`、`python3 3.9.6`（系统自带）、`uv`、`node v22.21.1`、`claude 2.1.332 (Claude Code)`；主机未安装 `soffice`、`pdftoppm`、`qpdf`、`pdftotext`

---

## 1. 克隆仓库与静态结构 / 协议 / 规范审计

克隆仓库并测量耗时、提交哈希与磁盘占用：

```bash
/usr/bin/time -p git clone https://github.com/anthropics/skills.git /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/skills-repo
cd /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/skills-repo && git rev-parse --short HEAD && du -sh .
```

实际输出（退出码 `0`）：
```text
real 2.53
user 0.35
sys 0.17
e4bb5d9
 18M	.
```

检查 `./template/SKILL.md` 与 `./spec/agent-skills-spec.md`：

```bash
cat template/SKILL.md
echo "=== spec/agent-skills-spec.md ==="
cat spec/agent-skills-spec.md
```

实际输出：
```text
---
name: template-skill
description: Replace with description of the skill and when Claude should use it.
---

# Insert instructions below
=== spec/agent-skills-spec.md ===
# Agent Skills Spec

The spec is now located at <https://agentskills.io/specification>
```

> 发现：`template/SKILL.md` 确实仅包含 `name` 与 `description` 两个 YAML frontmatter 字段；但 `spec/agent-skills-spec.md` 目前仅为一个 3 行的外链跳转文件（指向 `https://agentskills.io/specification`），仓库内不再保留完整离线规范正文。

检查 `.claude-plugin/marketplace.json`、全部 19 个 skill 目录、协议文件与依赖清单：
- `.claude-plugin/marketplace.json` 共声明了 **5 个 plugin**（`document-skills`、`example-skills`、`claude-api`、`academy-guide`、`discernment-nudge`），覆盖 `./skills/` 下全部 **19 个 skill**。
- `docx`、`pdf`、`pptx`、`xlsx` 的 `SKILL.md` 除 `name` 与 `description` 外，还包含第 3 个字段 `license: Complete terms in LICENSE.txt`，并且各自自带脚本与资源目录（`docx`/`pptx`/`xlsx` 均内置完整 `scripts/office/` 及 ISO-IEC29500-4 XSD schema；`pdf` 自带 `FORMS.md`、`REFERENCE.md` 及 8 个脚本）。
- **开源协议核查**：`skills/docx/LICENSE.txt`、`skills/pdf/LICENSE.txt`、`skills/pptx/LICENSE.txt`、`skills/xlsx/LICENSE.txt` 以及另外 14 个 skill 的 `LICENSE.txt` 均为 `Apache License Version 2.0, January 2004`；`skills/doc-coauthoring` 缺少 `LICENSE.txt`，且仓库根目录无 `LICENSE` 文件（GitHub API 返回 `license: null`）。
- **依赖清单核查**：全仓库仅 `./skills/slack-gif-creator/requirements.txt` 与 `./skills/mcp-builder/scripts/requirements.txt` 提供了依赖文件；根目录及 `docx`/`pdf`/`pptx`/`xlsx` 均无 `requirements.txt` 或 `pyproject.toml`。

运行 Claude Code 内置插件清单校验：

```bash
claude plugin validate .
claude plugin validate --strict .
```

实际输出（两者均退出码 `0`）：
```text
Validating marketplace manifest: .../skills-repo/.claude-plugin/marketplace.json
ℹ Advice (does not change the verdict):
• .../README.md: This README has no line that installs "claude-api" from a marketplace...
• .../README.md: This README has no line that installs "academy-guide" from a marketplace...
• .../README.md: This README has no line that installs "discernment-nudge" from a marketplace...
✔ Validation passed
```

---

## 2. Claude Code Marketplace 注册与插件安装实测

先记录基线 `claude plugin marketplace list`（4 个市场：`anthropic-plugin-directory`、`claude-plugins-official`、`knowledge-work-plugins`、`shengwang-skills`）和 `claude plugin list`。随后在隔离 git 目录 `work/test-project` 中以 `--scope local` 注册并安装 `document-skills@anthropic-agent-skills`：

```bash
mkdir -p /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/test-project
cd /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/test-project
git init -q
/usr/bin/time -p claude plugin marketplace add --scope local anthropics/skills
/usr/bin/time -p claude plugin install --scope local document-skills@anthropic-agent-skills
claude plugin details document-skills@anthropic-agent-skills
```

实际输出：
```text
✔ Added marketplace: anthropic-agent-skills (declared in local settings)
real 5.32
user 0.48
sys 0.24
ADD_EXIT:0

✔ Installed plugin: document-skills@anthropic-agent-skills (scope: local)
real 0.25
user 0.19
sys 0.15
INSTALL_EXIT:0

document-skills
Component inventory: Skills (4) docx, pdf, pptx, xlsx
Projected token cost:
Always-on: ~759 tok added to every session
Per-component (rounded):
  xlsx: ~240 always-on, ~2.2k on-invoke
  docx: ~210 always-on, ~1.6k on-invoke
  pptx: ~190 always-on, ~6.8k on-invoke
  pdf:  ~110 always-on, ~1.9k on-invoke
```

查看生成的 `.claude/settings.local.json`，确认已写入 `extraKnownMarketplaces.anthropic-agent-skills` 与 `enabledPlugins["document-skills@anthropic-agent-skills"] = true`。

---

## 3. 文档 Skill 脚本实测（`pdf`、`docx`、`xlsx`）与 `./template` 建技能验证

### 3.1 隔离 Python 虚拟环境搭建

使用 `uv` 创建 Python 3.12.12 虚拟环境并安装实测脚本所需的 8 个依赖（共解析安装 11 个包，耗时 `3.60s`）：

```bash
uv venv --python 3.12 /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/venv
/usr/bin/time -p uv pip install --python /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/venv/bin/python \
  pypdf reportlab python-docx openpyxl defusedxml lxml pyyaml pillow
```

### 3.2 `pdf` Skill 表单检测、字段提取与回填端到端测试

使用 `make_sample_pdf.py` 生成包含 4 个交互式 AcroForm 字段（`full_name`、`email`、`department` 文本框与 `agree_terms` 复选框）的 `samples/sample_form.pdf`，按 `skills/pdf/FORMS.md` 流程依次运行仓库脚本：

```bash
$PY $PDF_SCRIPTS/check_fillable_fields.py $SAMPLES/sample_form.pdf
$PY $PDF_SCRIPTS/extract_form_field_info.py $SAMPLES/sample_form.pdf $SAMPLES/fields.json
$PY $PDF_SCRIPTS/fill_fillable_fields.py $SAMPLES/sample_form.pdf $SAMPLES/field_values.json $SAMPLES/filled_form.pdf
```

实际输出：
```text
=== check_fillable_fields.py ===
This PDF has fillable form fields
real 0.28

=== extract_form_field_info.py ===
Wrote 4 fields to /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/samples/fields.json
real 0.08
（提取结果完整包含 4 个字段的 field_id、type、page=1、rect 坐标及 agree_terms 的 checked_value="/Yes" / unchecked_value="/Off"）

=== fill_fillable_fields.py ===
real 0.10
FILL_EXIT:0
=== verify filled_form.pdf with pypdf ===
full_name => Ada Lovelace
email => [REDACTED_EMAIL]
department => Research Engineering
agree_terms => /Yes
```

### 3.3 `docx` XSD 校验与 `xlsx` 公式重算依赖实测

使用 `python-docx` 与 `openpyxl` 各生成一份最小样例文件后运行仓库自带校验/重算脚本：

```bash
$PY $REPO/skills/docx/scripts/office/validate.py $SAMPLES/sample.docx
$PY $REPO/skills/xlsx/scripts/recalc.py $SAMPLES/sample.xlsx
```

实际输出：
```text
=== docx validate.py ===
FAILED - Found NEW validation errors:
  word/settings.xml: 1 new error(s)
    - Element '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}zoom': The attribute '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}percent' is required but missing.

Paragraphs: 2
real 0.37
DOCX_VAL_EXIT:1

=== xlsx recalc.py ===
{
  "error": "soffice not found on PATH; LibreOffice is required to recalculate"
}
real 0.05
XLSX_RECALC_EXIT:1
```

> 发现：`docx` 的 XSD 校验器能够真实检测出标准 `python-docx` 默认模板中缺失 `w:percent` 的 OOXML 规范问题；而 `xlsx/scripts/recalc.py` 依赖外部 LibreOffice (`soffice`)，缺省时结构化报错退出（退出码 `1`）。

### 3.4 基于 `./template` 创建并校验自定义 Skill

复制 `./template/` 至 `work/custom-skill-demo/`，按规范填写 `name: release-notes-helper` 与 `description`，分别运行 `skills/skill-creator/scripts/quick_validate.py` 与 `claude plugin validate`：

```bash
$PY $REPO/skills/skill-creator/scripts/quick_validate.py $DEMO
claude plugin validate $DEMO
claude plugin validate $DEMO/SKILL.md
```

实际输出：
```text
=== quick_validate.py ===
Skill is valid!
QV_EXIT:0

=== claude plugin validate (dir) ===
✘ Found 1 error:
• directory: No manifest found in directory. Expected .claude-plugin/marketplace.json or .claude-plugin/plugin.json
CPV_EXIT:1

=== claude plugin validate (SKILL.md) ===
• json: Invalid JSON syntax: JSON Parse error: Invalid number
CPV_MD_EXIT:1
```

> 发现：`./template` 产出的单技能目录应使用 `skill-creator/scripts/quick_validate.py` 校验（或放入 `.claude/skills/`）；`claude plugin validate` 校验的是包含 `.claude-plugin/plugin.json` 或 `marketplace.json` 的插件包清单，直接传技能目录会报错。

---

## 4. `claude -p` 实机调用验证与阻塞记录

在 `work/test-project` 中以无头流式模式运行 `claude -p`，验证已安装的 `pdf` skill 是否成功注册到会话并能被调用：

```bash
cd /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/test-project && \
/usr/bin/time -p claude -p --no-session-persistence --output-format stream-json --verbose \
  --permission-mode dontAsk --allowedTools "Read,Bash,Skill" --max-budget-usd 1.00 \
  "Use the pdf skill to check and extract all fillable form fields from /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/samples/sample_form.pdf. When running Python scripts, use /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/venv/bin/python. Output the extracted field JSON." \
  > /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/claude_pdf_run.jsonl \
  2> /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/claude_pdf_run.stderr
```

实际结果（退出码 `1`，总耗时 `1.59s`）：
- **`init` 事件验证成功**：`plugins` 列表已加载 `document-skills@anthropic-agent-skills`（版本 `e4bb5d960d87`），且 `skills` 与 `slash_commands` 均已注册 `document-skills:xlsx`、`document-skills:docx`、`document-skills:pptx`、`document-skills:pdf`。
- **模型推理调用受限**：随后的 API 请求返回 `Failed to authenticate. API Error: 403 Insufficient account balance`（`num_turns: 1`, `duration_ms: 1198`）。遵循安全规则，未做任何绕过尝试，PDF 表单提取已通过第 3.2 节的 skill 原生脚本直接实测验证。

---

## 5. 环境清理与基线恢复

卸载本地安装的插件并移除注册的市场缓存（自愈事件记录：`claude plugin marketplace add --scope local` 虽声明在 `.claude/settings.local.json`，但卸载插件并删除 `.claude` 目录后 `claude plugin marketplace list` 仍残留 `anthropic-agent-skills`，随后显式执行 `claude plugin marketplace remove anthropic-agent-skills` 彻底清除）：

```bash
claude plugin uninstall --scope local document-skills@anthropic-agent-skills
rm -rf /tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work/test-project/.claude
claude plugin marketplace remove anthropic-agent-skills
claude plugin marketplace list
claude plugin list
```

输出退出码均为 `0`，市场列表与已安装插件列表与初始基线完全一致。
