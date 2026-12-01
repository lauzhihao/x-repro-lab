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
