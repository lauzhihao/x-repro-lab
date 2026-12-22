# Hands-On Review Plan: `mukul975/Anthropic-Cybersecurity-Skills`

## Route & Environment
- **Route**: `prompt_cli` on local macOS (headless CLI only; no GUI windows, no remote containers needed because the repo is a Markdown/YAML/JSON/Python agent skills library plus `npx` installer and local AI agent evaluation).
- **Local tools**: `git`, `node` v22.21.1, `npm`/`npx`, `python3` 3.15.3, `gh`, `claude` (Claude Code 2.1.355), `codex` (codex-cli 0.179.0).
- **Workspace**: `/tmp/xrl-lab-20261222-230621-352998088733-93fd99/work`
- **Artifacts**: `/tmp/xrl-lab-20261222-230621-352998088733-93fd99/out/{plan.md,execution.md,result.json}`
- **Safety guardrails**: No execution of offensive/exploitation scripts, no writes to user-global agent configs (`~/.claude`, `~/.codex`, `~/.agents`), all `npx skills` installs isolated inside a sandbox directory, no secret/IP/proxy/env dumps.

## Verification Phases
1. **Clone & baseline inspection**: Shallow clone `mukul975/Anthropic-Cybersecurity-Skills`, record clone duration, disk footprint, latest commit, plugin manifests (`.claude-plugin/`), `tools/README.md`, and `mappings/README.md`.
2. **`npx skills` CLI installation test (isolated)**: Inspect npm package metadata for `skills`, run `npx -y skills add --help`, run discovery/listing against `mukul975/Anthropic-Cybersecurity-Skills`, and perform a project-local non-interactive install of 2 defensive skills into `work/npx-sandbox`. Document UX caveats for bare `npx skills add`.
3. **Built-in validation & linting suite (`tools/*.py`)**: Run `validate-agentskills.py`, `validate-skill.py`, `lint-descriptions.py`, `detect-collisions.py`, and `generate-index.py` (check mode or copy to measure drift). Create an isolated `.venv` if optional Python dependencies are missing.
4. **Full-corpus quantitative & static code-quality audit**: Measure exact skill/domain counts, framework mapping counts (ATT&CK, NIST CSF 2.0, D3FEND, NIST AI RMF, F3, ATLAS), directory/section completeness, frontmatter & full-body token budgets (per-skill and aggregate), static AST validation and SHA-256 uniqueness of `scripts/*.py`, manual spot-checks across domains, and `mappings/` JSON integrity.
5. **Empirical AI agent CLI evaluation (defensive synthetic fixtures)**: Compare baseline vs skill-guided non-interactive CLI runs (`claude -p`, falling back to `codex exec` if needed) on synthetic Windows Security/Sysmon event logs (`events.json`) and a misconfigured Kubernetes manifest (`k8s-deploy.yaml`).

## Expected Observable Behavior
- Shallow clone completes cleanly; exact skill/domain/framework counts can be reconciled against post (`817 skills / 29 domains`) and README (`818 badge / 817 body / 34 domains`).
- `npx skills` recognizes the repo and installs selected defensive skills locally in agentskills.io format.
- Validators report real pass/fail/warning counts; static audit reveals whether helper scripts are genuinely tailored or templated.
- Agent CLI produces structured, framework-mapped triage and remediation outputs guided by the installed skill playbooks.
