# Hands-On Evaluation Plan: `poteto/brainmaxxing`

## Environment & Route
- **Route**: `prompt_cli` on local macOS headless CLI (no remote Docker containers or GUI/browser required).
- **Local Toolchain**: `git` 2.54.0, `python3` 3.15.3, `claude` CLI 2.1.358 (authenticated via first-party OAuth).
- **Workspace**: `/tmp/xrl-lab-20270102-012414-770849489099-ed91b0/work`
- **Output Artifacts**: `/tmp/xrl-lab-20270102-012414-770849489099-ed91b0/out/{plan.md, execution.md, result.json}`
- **Isolation & Safety**:
  - Read-only inspection confirmed the repo is MIT-licensed pure Markdown, POSIX/bash shell scripts, and stdlib Python with zero external network calls or unsafe commands.
  - All Claude Code CLI evaluations run with `--setting-sources project --strict-mcp-config --no-session-persistence` inside the disposable `sample-app` directory.
  - No secret values, tokens, IPs, proxy URLs, or environment variable names will be recorded in output artifacts.

## Execution Steps
1. **Clone & Inventory Audit**: Clone `https://github.com/poteto/brainmaxxing.git`, measure clone time, record commit SHA, file count, permissions, and verify claimed starter counts (16 principles, 6 skills, 2 hooks).
2. **Sample Target Project & Verbatim Install**: Build a minimal Python order-processing app with passing `unittest` tests, pre-existing `CLAUDE.md`, and pre-existing `.claude/settings.json`. Install `brain/`, `.agents/skills/`, `.claude/hooks/`, merged hook settings, and appended `CLAUDE.md` instructions per README.
3. **Deterministic Hook & Helper Script Tests**:
   - Execute `inject-brain.sh` with the project-directory variable pointed at `sample-app`.
   - Execute unmodified `auto-index-brain.sh` against (a) the untouched starter vault and (b) add/delete note changes; inspect exact `git diff brain/index.md` for macOS portability or indexing bugs.
   - Execute `snapshot.sh` against `brain/` and `.agents/skills/` and measure time/size/header counts.
   - Execute `extract-conversations.py` against synthetic JSONL conversations testing `--batches`, `--min-size`, `--from`/`--to`, `<system-reminder>` stripping, `isMeta` skipping, malformed JSON resilience, and length truncation.
4. **Live Claude Code CLI Hook Firing & Skill Discovery**:
   - Run `claude -p` with `--output-format stream-json --verbose --include-hook-events` against the stock README installation to check `SessionStart` execution, `PostToolUse` firing on `Write` into `brain/`, and whether `.agents/skills/` auto-registers slash commands.
   - Apply targeted self-healing probes only for gaps observed empirically (e.g., `.claude/skills` symlink/copy or `PostToolUse` matcher update) and record exact diffs and outcomes.
5. **Empirical Skill Evaluation (Live `claude -p` Sessions)**:
   - `/reflect` on a realistic simulated session with a correction, a codebase learning, and trivial noise.
   - `/plan` on a multi-module stdlib webhook delivery queue with SQLite dead-letter queue and replay CLI.
   - `/review` on an uncommitted `app/orders.py` diff containing deliberate idempotency, error-swallowing, datetime, and missing-test defects.
   - `/meditate` on seeded outdated, redundant, low-value, orphaned, and boundary-validation notes.
   - `/ruminate` against synthetic JSONL conversation history containing repeated user corrections.
6. **Cleanup & Artifact Generation**: Remove temporary snapshot/extraction files under `/tmp/` and any stray session state, write `execution.md` and validated `result.json`, and run a privacy check on all artifacts.

## Expected Observable Behavior
- Starter vault contains 16 principle notes, 6 skills, and 2 hooks.
- `inject-brain.sh` prints the startup banner and `brain/index.md` contents on session start.
- Hook matcher, GNU-vs-BSD `sed`, `! -name "index.md"`, and `.agents/skills/` discovery behaviors are verified empirically rather than assumed.
- All 5 workflow skills produce structured, principle-grounded outputs matching their `SKILL.md` contracts.

## Route Adjustment (Observed During Execution)
- Live `claude -p` API calls could not complete because the local Anthropic API key returned `401 API key is disabled` (and local `codex` CLI reported `Not logged in`).
- Local `claude -p --setting-sources project` still executed `SessionStart:startup` and emitted the full `system/init` JSON event in ~165–213 ms with zero API calls, so hook execution and `.agents/skills/` vs `.claude/skills` discovery were verified directly against Claude Code 2.1.358.
- Per the local-reasoning rule and the fact card requirement ("Claude Code CLI or compatible frontier LLM CLI"), the five workflow skills (`reflect`, `plan`, `review`, `meditate`, `ruminate`) were evaluated empirically in `sample-app` using fresh local subagents executing each verbatim `SKILL.md` contract.

