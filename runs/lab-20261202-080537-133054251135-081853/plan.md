# Hands-on Evaluation Plan: `larashero3-dotcom/lieflat-less-ai-tone`

## 1. Environment & Tools
- **Execution Route**: `prompt_cli` on local macOS headless CLI (`python3` 3.9.6, `git`, `claude` Code CLI 2.1.332 with `codex-cli` 0.171.0 as fallback).
- **Workspace**: `/tmp/xrl-lab-20261202-080537-133054251135-081853/work`
- **Artifacts Directory**: `/tmp/xrl-lab-20261202-080537-133054251135-081853/out`
- **Isolation & Safety**: All files and skill copies remain strictly inside `/tmp/xrl-lab-20261202-080537-133054251135-081853/`; no global `~/.claude` modifications, no `env`/`printenv` calls, and no secrets/IPs/proxies recorded.

## 2. Deployment & Test Steps
1. **Repository Clone & Audit**:
   - Clone `https://github.com/larashero3-dotcom/lieflat-less-ai-tone.git` into `/tmp/xrl-lab-20261202-080537-133054251135-081853/work/lieflat-less-ai-tone`.
   - Record clone duration, disk footprint, commit SHA, file inventory, `LICENSE` terms, and confirm `scripts/*.py` use standard library only with no external network/telemetry calls.
2. **Deterministic Script Verification (`scripts/*.py`)**:
   - Reproduce `examples/agent-memory-case/` using `scripts/detect.py` (`--json` before/after + `--candidates`) and `scripts/report.py` (both Markdown and `--format html`), comparing reproduced JSON outputs against bundled `数据-改前检测.json` and `数据-改后复测.json`.
   - Run `scripts/compare-human-ai.py`, `scripts/check-structure.py`, and `scripts/check-translationese.py` against a small synthetic corpus directory pair (`human/` and `ai/`).
   - Probe `scripts/detect.py` edge cases: short text (<200 chars), English-only text, and clean human-style Chinese text with zero A/B hits.
3. **Live Two-Stage Skill Workflow Test (`claude` CLI)**:
   - Install the skill locally inside an isolated project directory (`live_skill_test/.claude/skills/lieflat-less-ai-tone/`).
   - Author a ~1,300–1,600 Chinese-character tech blog draft (`draft.md`) embedding A-level, B-level, F-level, semantic-level (`同义重命名`, `衔接连环`), and protected X-level / human-style items (`序数词`, `这意味着`, `设问句`, concrete numbers/names).
   - **Stage 1**: Invoke `claude -p` in JSON output mode asking it to apply `lieflat-less-ai-tone` to `draft.md`. Verify it runs `detect.py`, evaluates semantic candidates, delivers a metric-based detection report with examples/suggestions/exclusions, and **does NOT modify `draft.md` or output a premature rewrite**.
   - **Stage 2**: Resume the exact `session_id` with `"按建议改"`. Verify minimal rewriting, re-testing, before/after comparison report generation, measurable drop in A/B/F hits via independent `detect.py` runs, high text similarity (`difflib`), and preservation of X-level items and factual details.
4. **Artifact Output & Validation**:
   - Save detailed chronological `execution.md` (Chinese) and structured `result.json`, validate JSON schema, and verify privacy hygiene.

## 3. Expected Observable Behavior
- All 5 Python scripts run cleanly with zero third-party packages on Python 3.9.6.
- Bundled example metrics (`数据-改前检测.json`, `数据-改后复测.json`) are reproducible via `scripts/detect.py`.
- In the live `claude` CLI test, Stage 1 respects the two-stage stop-gate (report only, no premature rewrite), and Stage 2 performs targeted minimal edits reducing AI-tone indicators while preserving protected X-level structures and facts.
