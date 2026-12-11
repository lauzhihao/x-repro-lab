# Hands-on Review Plan: `addyosmani/agent-skills`

## Environment & Route
- **Route**: `prompt_cli` on local macOS (headless CLI only; no GUI windows).
- **Local Toolchain**:
  - Node.js `v22.21.1` / npm `10.9.4` / `npx`
  - Git `2.54.0`
  - Python 3 (`tomllib` / `json` validation)
  - Claude Code CLI `2.1.341` (`claude`)
  - Codex CLI `0.174.0` (`codex`)
- **Isolation**: All clones, `npx skills` project-local installs, and sample coding projects remain strictly inside `/tmp/xrl-lab-20261211-124822-313592840411-767c91/work`. No global `$HOME` directories (`~/.claude`, `~/.agents`, `~/.codex`, `~/.gemini`, etc.) will be modified.

## Verification Phases

### Phase 1: Repository Clone & Anatomy Audit
- Clone `https://github.com/addyosmani/agent-skills.git` into `/tmp/xrl-lab-20261211-124822-313592840411-767c91/work/agent-skills` and measure clone time and disk usage.
- Audit the claimed 26 `SKILL.md` skills, 10 lifecycle commands (`commands/*.toml`), cross-tool manifests (`.claude/`, `.claude-plugin/`, `.gemini/`, `.codex-plugin/`, `.opencode/`, `.agents/`, `plugin.json`), 5 specialized subagents (`agents/*.md`), hooks (`hooks/*.sh`), shared references (`references/`), and evaluation cases (`evals/cases/*.json`).

### Phase 2: `npx skills` CLI Discovery & Sandboxed Installation
- Run `npx -y skills add addyosmani/agent-skills --list` and verify all 26 skills are listed.
- Inspect `npx -y skills add --help` for exact project-scoped, non-interactive flags.
- Test single-skill installation (`code-review-and-quality`) in `/tmp/xrl-lab-20261211-124822-313592840411-767c91/work/install-sandbox` and full-catalog installation (all 26 skills) in `/tmp/xrl-lab-20261211-124822-313592840411-767c91/work/install-sandbox-all`. Measure install timings and inspect created directory structure.

### Phase 3: Official Tier 1 Validators, Unit Tests, Hooks, Plugin Check & Tier 2 Evals
- Run all CI Tier 1 structural validators (`validate-skills.js`, `validate-versions.js`, `validate-reference-links.js`, `sync-shared-references.js --check`, `validate-commands.js`, `validate-artifact-paths.js`, Python `tomllib` TOML check, and read-only `claude plugin validate .`).
- Run all 10 Node.js test suites (`node --test ...`).
- Run bash hook regression tests (`session-start-test.sh`, `sdd-cache-test.sh`, `simplify-ignore-test.sh`) after checking `jq` and `/bin/bash` availability.
- Run Tier 2 deterministic trigger & routing eval (`node scripts/run-evals.js --min-rank1 95`).

### Phase 4: AI Coding Agent Hands-On Verification
- Smoke-test headless `claude -p` (with `codex exec` as fallback if needed for sample tasks).
- Run official Tier 3 behavioral evals (`--dry-run` inspection + 1 case each for `test-driven-development` and `code-review-and-quality`).
- Run 2 concrete sample coding tasks in `/tmp/xrl-lab-20261211-124822-313592840411-767c91/work/sample-app`:
  - **Task A (`code-review-and-quality`)**: Review `src/token-auth.js` with 4 planted bugs (timing-unsafe comparison, missing null/type guard, silent catch block, O(n^2) revocation lookup) and verify findings against the skill's review rubric.
  - **Task B (`test-driven-development`)**: Implement `src/rate-limiter.js` from a sliding-window specification using Node's `node:test`, verifying test execution and edge-case coverage.

## Expected Observable Behavior
- All 26 skills and 10 commands exist, pass structural validation, and install cleanly into project-local sandboxes via `npx skills`.
- Tier 1 validators, unit tests, hook tests, and Tier 2 trigger routing (`>=95%` rank-1) pass.
- Representative skills demonstrably guide real AI coding agent behavior on Tier 3 evals and sample coding tasks.
