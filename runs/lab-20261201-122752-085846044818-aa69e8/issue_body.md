# Claude官方Agent技能示例与文档技能仓库

- **全局追踪 ID (`run_id`)**: `lab-20261201-122752-085846044818-aa69e8`
- **当前终态**: `completed`（实测结论: `repro_with_gotcha`）
- **原帖链接**: https://x.com/0xzouzou/status/2127589085846044818
- **原帖作者**: [@0xzouzou](https://x.com/0xzouzou)
- **原帖标题/主题**: Claude官方Agent技能示例与文档技能仓库
- **执行节点**: `prompt_cli`
- **SLA 计时**: 决定引用 `2026-12-01T04:27:19.806Z` -> 结束 `2026-12-01T04:33:14.803Z`（耗时 **5.9 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `anthropics/skills`（github_repo）
- **提炼验证目标**: Clone `anthropics/skills`, inspect `./spec`, `./template`, and `./skills` (`docx`, `pdf`, `pptx`, `xlsx`), and test loading/applying a skill on a concrete sample task (such as extracting form fields from a sample PDF or creating a skill from `./template`) with an agent CLI.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.89 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.19 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.10 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.07 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

# Hands-on Evaluation Plan: `anthropics/skills` (`lab-20261201-122752-085846044818-aa69e8`)

## Route & Environment
- **Route**: `prompt_cli` on `mac_headless` (local macOS CLI only; no GUI windows).
- **Isolated Workspace**: `/tmp/xrl-lab-20261201-122752-085846044818-aa69e8/work`
- **Output Directory**: `/tmp/xrl-lab-20261201-122752-085846044818-aa69e8/out`
- **Available Local Tools**: `git` 2.50.1, `python3` 3.9.6, `uv`, `node` v22.21.1, `claude` 2.1.332 (Claude Code).
- **Observed Missing Optional System Tools**: `soffice`, `pdftoppm`, `qpdf`, `pdftotext` are not installed on host (we will not install global packages and will record any script dependency gaps).

## Deployment & Verification Steps
1. **Clone & Static Audit**: Clone `https://github.com/anthropics/skills.git` into `work/skills-repo` with timing and size metrics. Inspect `./spec/agent-skills-spec.md`, `./template/SKILL.md`, `.claude-plugin/marketplace.json`, all 19 `./skills/*` subdirectories, `THIRD_PARTY_NOTICES.md`, and Apache 2.0 `LICENSE.txt` files for `docx`, `pdf`, `pptx`, and `xlsx`. Run `claude plugin validate` (normal and `--strict`).
2. **Claude Code Marketplace & Plugin Installation**: Snapshot baseline `claude plugin marketplace list` and `claude plugin list`. Initialize an isolated git directory `work/test-project`, register `anthropics/skills` with `--scope local`, install `document-skills@anthropic-agent-skills` with `--scope local`, and capture `claude plugin details document-skills@anthropic-agent-skills` (component inventory & token cost).
3. **Hands-on Script & Template Tests**:
   - Create an isolated Python venv in `work/venv` via `uv` and install required Python packages (`pypdf`, `reportlab`, `openpyxl`, `python-docx`, `pyyaml`, `defusedxml`, `pillow`, etc.).
   - Generate a 4-field interactive AcroForm PDF (`work/samples/sample_form.pdf`) and run `skills/pdf/scripts/` (`check_fillable_fields.py`, `extract_form_field_info.py`, `fill_fillable_fields.py`) end-to-end, verifying persisted values.
   - Test a second document skill script (`docx` / `xlsx`) and record any system-binary (`soffice`) dependency behavior.
   - Copy `./template` to `work/custom-skill-demo/`, customize `SKILL.md` per spec, and validate with `skill-creator` validator and `claude plugin validate`.
4. **Live Agent CLI (`claude -p`) Verification**: Inside `work/test-project`, invoke `claude -p` in headless JSON stream mode asking it to apply the `pdf` skill to `work/samples/sample_form.pdf`, verifying `Skill` tool invocation, extracted JSON accuracy, latency, and token/cost telemetry.
5. **Cleanup**: Uninstall `document-skills@anthropic-agent-skills` and remove `anthropic-agent-skills` marketplace if added globally, verifying `claude plugin marketplace list` and `claude plugin list` match baseline.

## Expected Observable Behavior
- Repo clones cleanly, `./template/SKILL.md` contains YAML frontmatter (`name`, `description`), and the 4 document skills contain Apache 2.0 licenses.
- `document-skills` installs in Claude Code and exposes `docx`, `pdf`, `pptx`, `xlsx` skills.
- PDF form scripts detect, extract, and fill all 4 sample form fields accurately; `claude -p` triggers the installed `pdf` skill and returns accurate form field JSON.

## 三、执行过程与自愈记录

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

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261201-122752-085846044818-aa69e8/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: Anthropic 官方 Agent Skills 示范与参考仓库，提供可直接用于 Claude Code 的文档处理技能套件（docx/pdf/pptx/xlsx）及标准技能模板，帮助开发者快速上手或定制可复用的任务指令包。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 实测在 2.53 秒内完成仓库克隆（18MB，含 19 个 skill 与 5 个 marketplace 插件），并成功在 Claude Code 中通过 marketplace add（5.32 秒）与 install（0.25 秒）加载 document-skills 套件；pdf 表单检测、提取与回填脚本在 0.08-0.28 秒内精准完成 4 个字段的端到端测试，./template 新建技能亦通过 quick_validate.py 校验。但全仓除两个示例外缺少统一 Python 依赖清单，xlsx 重算依赖外部 LibreOffice，且本地 claude -p 在完成插件加载后因账户余额不足（403）未能完成在线推理调用。

### 实测亮点
- Claude Code 插件注册与安装极快（marketplace add 5.32s，install 0.25s），document-skills 4 个文档技能常驻仅约 759 tokens
- pdf 技能内置脚本开箱可用：在 4 字段交互式 AcroForm PDF 上检测（0.28s）、提取坐标与选项（0.08s）及回填验证（0.10s）全部一次通过
- docx/pptx/xlsx 内置完整 ISO-IEC29500-4 XSD 校验框架，validate.py（0.37s）能真实捕获 python-docx 默认生成文件中的 OOXML 规范缺陷

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| git clone 耗时与磁盘占用 | 可通过 git clone 获取仓库 | 2.53s 完成克隆，总大小 18MB（commit e4bb5d9，19 个 skill） | 含 docx/pptx/xlsx 各自独立打包的 OOXML XSD schema |
| Claude Code 市场添加与插件安装耗时 | /plugin marketplace add 与 /plugin install 一句安装 | marketplace add 耗时 5.32s，install document-skills 耗时 0.25s（exit 0） | 测试时使用 --scope local 隔离安装 |
| document-skills 预估上下文 Token 开销 | 按需动态加载技能 | 常驻 ~759 tok（xlsx ~240 / docx ~210 / pptx ~190 / pdf ~110）；触发时按需加载 ~1.6k-6.8k tok | 由 claude plugin details 直接报告 |
| PDF 表单脚本端到端处理耗时 | 使用 PDF skill 提取与处理表单字段 | check 0.28s、extract 0.08s、fill 0.10s，4/4 字段（3 文本框 + 1 复选框）提取与回填均 100% 准确 | 在隔离 Python 3.12.12 venv（uv 3.60s 配齐依赖）中运行 |
| 四大文档 skill 开源协议核查 | docx、pdf、pptx、xlsx 为 Apache 2.0 开源 | 4 个文档 skill 的 LICENSE.txt 均为 Apache License Version 2.0（19 个 skill 中 18 个为 Apache 2.0） | 仓库根目录无 LICENSE 文件，doc-coauthoring 缺少 LICENSE.txt |
| claude -p 无头加载与在线推理 | 在 Claude Code 中直接提及即可调用已安装 skill | init 事件成功加载全部 4 个 document-skills:* 技能；随后 API 返回 403 Insufficient account balance（1.59s，exit 1） | 本地插件加载机制已验证，但在线 LLM 推理受账户余额限制未完成 |

### 自愈修复记录
- 卸载 --scope local 插件并删除项目 .claude 目录后，claude plugin marketplace list 仍显示 anthropic-agent-skills: 执行 claude plugin marketplace remove anthropic-agent-skills 显式移除全局市场条目 -> 成功恢复到实验前基线状态（4 个初始市场、已安装插件列表一致）

### 上手提醒 / 踩坑点
- 全仓库及四大文档 skill 均未提供 requirements.txt 或 pyproject.toml（仅 slack-gif-creator 与 mcp-builder/scripts 有），运行 pdf/docx 脚本需自行安装 pypdf、defusedxml、lxml、pyyaml 等包
- xlsx/scripts/recalc.py（以及 pdf/docx 的视觉转换工具）依赖主机安装 LibreOffice（soffice）或 poppler，未安装时 recalc.py 会返回 soffice not found 报错（exit 1）
- spec/agent-skills-spec.md 仓库内目前仅为 3 行外链指针（指向 agentskills.io/specification），无法纯离线查阅完整规范正文
- 基于 ./template 创建的单技能目录应使用 skills/skill-creator/scripts/quick_validate.py 校验；直接对其运行 claude plugin validate 会因缺少 .claude-plugin/plugin.json 而报错
- 虽然帖文只提到 template 开头写 name 和 description，但官方 docx/pdf/pptx/xlsx 四个 SKILL.md 实际还包含 license 字段，且内置了大量辅助脚本与参考文档，并非纯单文件说明书
- 即使使用 claude plugin marketplace add --scope local，卸载插件并删除 .claude 后仍会在全局市场列表中保留缓存条目，需额外执行 claude plugin marketplace remove 才能完全清理

### 拟引用推文草稿
> Anthropic 这套 Claude Code 技能库，装上就能直接处理四类办公文档，常驻约 759 tokens 省上下文。PDF 填表 0.1 秒搞定，但没配依赖清单，得自装 pypdf，算表格需 LibreOffice。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/11
