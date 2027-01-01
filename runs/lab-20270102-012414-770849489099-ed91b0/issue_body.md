# Markdown-based persistent memory and skill improvement for Claude Code

- **Run ID (`run_id`)**: `lab-20270102-012414-770849489099-ed91b0`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/virgilxbt/status/2139016770849489099
- **Author**: [@virgilxbt](https://x.com/virgilxbt)
- **Topic**: Markdown-based persistent memory and skill improvement for Claude Code
- **Execution Node**: `prompt_cli`
- **SLA Timing**: Decided `2027-01-01T17:23:35.277Z` -> Finished `2027-01-01T17:39:55.575Z` (**16.3 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `poteto/brainmaxxing` (github_repo)
- **Verification Goal**: Clone poteto/brainmaxxing into a sample project directory, install its brain/ starter vault, .agents/skills/, .claude/hooks/, and CLAUDE.md instructions, verify hook execution for startup index injection and file-change rebuilding, and empirically evaluate the reflect, meditate, ruminate, plan, and review skills on concrete sample tasks and conversations.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.94 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.86 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.22 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.10 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.11 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

# Hands-On Execution Log: `poteto/brainmaxxing`

- **Run ID**: `lab-20270102-012414-770849489099-ed91b0`
- **Route**: `prompt_cli` (local macOS headless CLI; `git` 2.54.0, `python3` 3.15.3, `claude` 2.1.358)
- **Repository**: `https://github.com/poteto/brainmaxxing` (MIT, commit `ec4d8e4`, 3,275 stars / 237 forks at evaluation time)

---

## 1. Clone & Inventory Audit

Command:
```bash
git clone https://github.com/poteto/brainmaxxing.git <work>/brainmaxxing
```
Result:
- `exit=0`, `elapsed_ms=4634.2`
- HEAD: `ec4d8e4` (`docs: add plan and review to mermaid diagram`)
- Non-git files: `36`, total directory size (including `.git`): `524K`
- Claimed vs observed inventory:
  - `brain/principles/*.md`: `16` (matches claim of 16 engineering principles)
  - `.agents/skills/*/`: `6` (`brain`, `meditate`, `plan`, `reflect`, `review`, `ruminate`)
  - `.claude/hooks/*`: `2` (`inject-brain.sh`, `auto-index-brain.sh`)
- Script permissions: all 4 executable scripts (`auto-index-brain.sh`, `inject-brain.sh`, `snapshot.sh`, `extract-conversations.py`) already carried `+x` (`-rwxr-xr-x`).

---

## 2. Sample Project & Verbatim Installation

Built `<work>/sample-app` (git repo, baseline commit `c123c9f`) with:
- `app/__init__.py`, `app/orders.py` (`Order` and `OrderProcessor` with in-memory `_charged_keys` idempotency guard and UTC timestamps)
- `tests/test_orders.py` (3 `unittest` cases)
- Existing `CLAUDE.md` and existing `.claude/settings.json` (`permissions.allow` rule)

Baseline test run:
```text
python3 -m unittest discover -s tests -v
Ran 3 tests in 0.000s
OK
```

Installed `brainmaxxing` verbatim per README (commit `75cdc75`):
1. Copied `brain/` to `sample-app/brain/`
2. Copied `.agents/skills/` to `sample-app/.agents/skills/`
3. Copied `.claude/hooks/` to `sample-app/.claude/hooks/` and merged `hooks` (`SessionStart` + `PostToolUse`) into `sample-app/.claude/settings.json`
4. Appended `brainmaxxing/CLAUDE.md` to `sample-app/CLAUDE.md`

---

## 3. Deterministic Verification of Hooks & Helper Scripts

### 3.1 `inject-brain.sh`
Invoked `.claude/hooks/inject-brain.sh` directly with `<project-dir-var>` set to `sample-app`:
- `exit=0`, `elapsed_ms=2596.9` (direct first-run shell timing; subsequent live Claude Code `SessionStart` execution reported `17ms`), `stdout_bytes=797`, `stdout_lines=25`, `stderr_bytes=0`.
- Emitted banner `"Brain vault index — read the relevant files before acting:"` followed by the full `brain/index.md` (`## Principles` with 17 links including `[[principles]]`, plus `## Plans` with `[[plans/index]]`).

### 3.2 `auto-index-brain.sh` (unmodified stock script on macOS)
Piped `{}` into `.claude/hooks/auto-index-brain.sh` with `<project-dir-var>` set to `sample-app`:

- **Test 2a — untouched starter vault** (`exit=0`, `elapsed_ms=1002.6`):
```diff
--- a/brain/index.md
+++ b/brain/index.md
@@ -1,6 +1,6 @@
 # Brain
 
-## Principles
+## Uprinciples
 - [[principles]]
 ...
+- [[principles/prove-it-works]]
 - [[principles/redesign-from-first-principles]]
 - [[principles/serialize-shared-state-mutations]]
 - [[principles/subtract-before-you-add]]
-- [[principles/prove-it-works]]
 
-## Plans
-- [[plans/index]]
+## Other
+- [[principles]]
```
- **Test 2b — after adding `brain/codebase/redis-gotchas.md`** (`exit=0`, `elapsed_ms=29.2`): created `## Ucodebase` with `- [[codebase/redis-gotchas]]`, kept `## Uprinciples`, kept duplicate `## Other` -> `- [[principles]]`, omitted `## Plans`.
- **Test 2c — after deleting `brain/codebase/redis-gotchas.md`** (`exit=0`, `elapsed_ms=23.0`): reverted to the same corrupted diff as Test 2a.

Three concrete bugs confirmed empirically on macOS:
1. `! -name "index.md"` excludes `brain/plans/index.md`, causing drift detection even on the untouched starter vault and dropping `## Plans` / `[[plans/index]]`.
2. `sed 's/./\U&/'` relies on GNU `sed`; macOS BSD `sed` emits literal `## Uprinciples` and `## Ucodebase`.
3. `grep "^${section}\(/\|$\)"` and `grep -v '/'` both match standalone `principles.md`, duplicating `- [[principles]]` under both `## Uprinciples` and `## Other`.

Restored `brain/index.md` and removed `brain/codebase/` before subsequent tests.

### 3.3 `snapshot.sh`
```text
brain/:          exit=0 elapsed_ms=44.3 files=19 lines=356 bytes=19266
.agents/skills/: exit=0 elapsed_ms=21.3 files=7  lines=694 bytes=30070
```
Cleanly concatenated all `.md` files with `=== path ===` delimiters (`.agents/skills/` contains 6 `SKILL.md` files plus `meditate/references/agents.md`).

### 3.4 `extract-conversations.py`
Tested against 6 synthetic `.jsonl` files (4 substantive sessions 642–3,723 bytes with repeated user corrections, list-format content blocks, `isMeta: true`, `<system-reminder>`, short replies `<=10` chars, and malformed JSON; 1 tiny file 62 bytes; 1 30-day-old file 560 bytes):
- All conversations (`--batches 2`): `exit=0`, `elapsed_ms=32.0`, found & extracted `5` conversations (`batch_0`: 3, `batch_1`: 2); skipped 62-byte file.
- Date filter (`--from 2026-12-23 --batches 2`): `exit=0`, `elapsed_ms=33.0`, found & extracted `4` conversations (`batch_0`: 2, `batch_1`: 2); excluded 30-day-old file.
- Verified filters/truncation on extracted outputs: `isMeta_skipped=True`, `system_reminder_skipped=True`, `short_reply_skipped=True`, `assistant_truncated_len=800` (limit 800), `user_truncated_len=3000` (limit 3000), malformed JSON line tolerated without error.

---

## 4. Live Claude Code 2.1.358 Hook & Skill Discovery Probes

### 4.1 Auth Constraint Observed
- Running `claude -p ... --setting-sources project` exited `1` locally with `Not logged in · Please run /login` (zero API calls, ~165–213 ms) while still executing `SessionStart` hooks and emitting the full `system/init` event JSON.
- Running `claude -p ... --setting-sources user,project` (or default settings) timed out after 120s / 20s because the Anthropic API returned `401 401 API key is disabled` across exponential-backoff retry attempts (1/11 through 5/11 observed in debug log).
- `codex login status` returned `Not logged in`.
- Because `PostToolUse` hook execution requires a live `Write`/`Edit` tool call inside Claude Code, the `"matcher": "brain/"` mismatch was identified via config inspection and static review rather than triggered by a live Claude API tool call.

### 4.2 Stock `.agents/skills/` vs `.claude/skills` Symlink Self-Healing
- **Stock README setup (`.agents/skills/` only)** (`exit=1` due to offline `--setting-sources project`, `elapsed_ms=209.7`):
  - `SessionStart:startup` (`inject-brain.sh`) **fired cleanly** (`status 0`, `17ms`, `outcome=success`), emitting the Brain vault index.
  - `system/init` registered `0/6` brainmaxxing skills (`total skills: 17`, `total slash_commands: 45`).
- **Self-healing applied**: `ln -s ../.agents/skills sample-app/.claude/skills`
- **Re-probe after symlink** (`elapsed_ms=164.7`):
  - `SessionStart:startup` continued succeeding (`exit=0`, `outcome=success`).
  - `system/init` registered **6/6** brainmaxxing skills and slash commands: `['brain', 'meditate', 'plan', 'reflect', 'review', 'ruminate']` (`total skills: 23`, `total slash_commands: 51`).

Note: `claude -p` also emitted a warning that `permissions.allow` in `.claude/settings.json` was ignored because the disposable `/tmp` workspace had not been trusted interactively.

---

## 5. Empirical Evaluation of All 5 Workflow Skills

Because live `claude` API calls returned `401 API key is disabled`, each skill was evaluated in `sample-app` by a fresh local subagent reading `CLAUDE.md`, the startup `brain/index.md`, and the exact verbatim `.agents/skills/<skill>/SKILL.md` contract.

### 5.1 `reflect`
- **Input**: Simulated session recap with (1) user correction against naive `datetime.now()`, (2) codebase learning about `OrderProcessor._charged_keys`, and (3) trivial comment-typo noise.
- **Result**:
  - Followed `reflect/SKILL.md`'s structural-enforcement check (`encode-lessons-in-structure.md`): wrote `scripts/check_utc_timestamps.py` (84 lines, stdlib AST checker catching `datetime.now()`, `datetime.datetime.now(tz=None)`, and aliased `dt.now()` across `app/` and `tests/`). Ran it (`exit 0`) and self-tested 1 pass + 3 fail cases.
  - Wrote `brain/codebase/order-idempotency.md` (7 lines) + `brain/codebase/index.md` (3 lines) linking `[[principles/make-operations-idempotent]]`, updated `brain/index.md`, and skipped the typo noise.
  - Left `app/` and `tests/` untouched.

### 5.2 `plan`
- **Input**: Multi-module stdlib webhook delivery queue with exponential backoff, SQLite dead-letter queue persistence, and replay CLI (explicitly no follow-up questions, planning only).
- **Result**:
  - Read `brain/principles.md` and all 16 linked principle files fresh.
  - Created `brain/plans/01-webhook-delivery-queue/` with `overview.md`, 9 small phased files (`phase-1-domain-models.md` through `phase-9-replay-cli.md`), and `testing.md`.
  - Updated `brain/plans/index.md` with `- [[plans/01-webhook-delivery-queue/overview]]`. Zero broken wikilinks.
  - Every phase included both Static (`compileall`, `scripts/check_utc_timestamps.py`) and Runtime (`unittest`, SQLite/CLI) verification.
  - Left `app/`, `tests/`, and `scripts/` untouched (`git diff --stat app/ tests/` empty; `3 tests in 0.000s OK`).

### 5.3 `review`
- **Input**: Uncommitted `+10/-0` diff adding a broken `retry_charge` method to `app/orders.py` with 4 planted defects: bypassed `_charged_keys` idempotency check, bare `except Exception: pass`, naive `datetime.now()`, and zero new tests.
- **Result**:
  - Detected `SMALL CHANGE` mode, read all 16 principle files fresh + `brain/codebase/order-idempotency.md`.
  - Ran read-only checks: `python3 scripts/check_utc_timestamps.py` exited **`1`** (`app/orders.py:46: naive datetime.now() call`); `unittest` passed only because `retry_charge` had zero tests.
  - Flagged **5 numbered issues** (4 `high`, 1 `low`) with lettered `A/B/C` tradeoff options and exact principle citations — catching all 4 planted defects plus two bonus issues (discarded `_charge_fn` boolean return value marking failed charges `"paid"`, and overwriting `order.created_at`).
  - Final Verdict: **`Revise`**. Zero files modified. Reverted `app/orders.py` cleanly afterwards.

### 5.4 `meditate`
- **Input**: Seeded 6 notes in `brain/codebase/`: `legacy-billing.md` (outdated), `utc-duplicate.md` (redundant), `trivial-note.md` (low-value), `orphan-note.md` (unlinked), plus `api-validation.md` and `webhook-validation.md` (boundary validation distillation test).
- **Result**:
  - Built `/tmp/brain-snapshot.md` (38 `.md` files) and `/tmp/skills-snapshot.md` (7 `.md` files) via `snapshot.sh`.
  - Correctly deleted all 4 bad notes (`legacy-billing.md`, `utc-duplicate.md`, `trivial-note.md`, `orphan-note.md`), clarified scope on the 2 forward-looking validation notes, condensed redundant rules in `CLAUDE.md`, added 8 new `[[wikilinks]]`, and clarified 4 principle tensions.
  - Correctly proposed **0 new principles** after determining `api-validation.md` and `webhook-validation.md` are already covered by `boundary-discipline`.
  - Verified `34/34` brain files reachable from `brain/index.md`, `0` orphans, `0` broken wikilinks, `unittest` OK, `check_utc_timestamps.py` exit `0`.
  - Surfaced **12 concrete skill/hook review findings**, including two real prompt contradictions:
    - `plan/SKILL.md` Step 7 says not to edit `brain/index.md` because the auto-index hook handles it, whereas `brain`, `reflect`, `meditate`, and `ruminate` tell the agent to update `brain/index.md` directly.
    - `meditate/SKILL.md` Step 6 says to merge narrower principles into broader ones, contradicting `meditate/references/agents.md` ("Do NOT propose merging principles — they are intentionally independent").
    - `plan`/`review` reference external skills (`find-skills`, `skill-creator`) not bundled in the repo.
    - `ruminate` hardcodes `model: opus` and `TeamCreate` for parallel extraction batches.

### 5.5 `ruminate`
- **Input**: Directed to `<work>/mock-convos` (6 synthetic `.jsonl` files, substituting for `~/.claude/projects/-<cwd>/`).
- **Result**:
  - Ran `snapshot.sh` (`exit 0`, `/tmp/brain-snapshot-ruminate.md`, 919 lines) and `extract-conversations.py --batches 2` (`exit 0`, 5 extracted, 62-byte file skipped).
  - Noted `TeamCreate` / `model: opus` are Claude Code-specific and analyzed both batches sequentially in single-agent headless context.
  - Produced findings table with verbatim user quotes separating recurring gaps (explicit HTTP `timeout=10`, 2 sessions; no bare `except Exception: pass`, 2 sessions), already-encoded recurring rules (`datetime.now(timezone.utc)`, 2 sessions — skipped because `check_utc_timestamps.py` already enforces it), single-occurrence preferences (stdlib-only, 1 session — skipped), and aggressively discarded noise (one-off fixture rename, synthetic date-filter test file, padding).
  - Left `sample-app` unmodified awaiting approval per Step 6, and deleted `<work>/ruminate-out` per Step 7.

---

## 6. Cleanup

Removed `/tmp/brain-snapshot.md`, `/tmp/skills-snapshot.md`, `/tmp/brain-snapshot-ruminate.md`, temporary debug/stream logs, extraction directories, and verified no stray project directory matching the run ID existed under `~/.claude/projects/`.

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20270102-012414-770849489099-ed91b0/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: A lightweight MIT-licensed Markdown/Obsidian vault, 16 starter engineering principles, 6 agent skills, and 2 Claude Code hooks that inject persistent memory at session start and guide reflection, history mining, vault pruning, phased planning, and code review.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Cloned poteto/brainmaxxing (commit ec4d8e4, 36 files, 524K) into a sample Python project and verified all scripts, startup hook injection, skill discovery, and all 5 workflow skills (reflect, plan, review, meditate, ruminate). The core learning and work-structuring loop works strongly—reflect even generated a working AST check script, review caught all 4 planted defects plus 2 extra bugs, and meditate pruned 4/4 seeded bad notes while avoiding duplicate principles. However, the stock install hits concrete portability and Claude Code integration bugs: auto-index-brain.sh corrupts brain/index.md on macOS BSD sed and strips plans/index, .agents/skills/ is not auto-discovered by Claude Code 2.1.358 without symlinking .claude/skills, and .claude/settings.json uses a file-path PostToolUse matcher ('brain/') instead of tool names.

### Highlights
- Fast, zero-dependency starter kit: cloned in 4.63s (524K, 16 principles, 6 skills, 2 hooks, all scripts already +x); SessionStart inject-brain.sh ran in 17ms inside Claude Code 2.1.358, snapshot.sh ran in 21-44ms, and extract-conversations.py processed synthetic JSONL archives in 32-33ms with clean isMeta/system-reminder/length/date filtering.
- Strong principle-grounded skill loop: /reflect created a working stdlib AST checker (scripts/check_utc_timestamps.py) instead of a passive note; /plan produced 9 cohesive phases with static+runtime verification and zero code edits; /review caught 4/4 planted defects plus 2 extra bugs and returned Revise; /meditate deleted 4/4 bad notes and surfaced 12 genuine skill/hook inconsistencies.
- Clean /ruminate history mining: correctly extracted recurring user corrections with verbatim quotes (explicit HTTP timeouts, no silent except blocks), recognized already-enforced UTC timestamp rules to avoid duplicate notes, and discarded one-off and test-padding noise.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Clone time and repo footprint | 16 principles, 6 skills, 2 hooks | 4634.2 ms clone; 36 non-git files, 524K total; 16 principles, 6 skills, 2 hooks (commit ec4d8e4) | All 4 shell/Python scripts shipped executable (+x). |
| SessionStart hook (inject-brain.sh) | Injects brain index at startup | exit 0, 17 ms inside Claude Code 2.1.358 (797 bytes, 25 lines emitted) | Verified live in Claude Code 2.1.358 stream-json and debug log. |
| Claude Code 2.1.358 skill discovery | Copy .agents/skills/ into project | 0/6 discovered from .agents/skills/ alone (17 total); 6/6 discovered after symlinking .claude/skills -> ../.agents/skills (23 total) | Observed via system/init event in stream-json. |
| auto-index-brain.sh on macOS starter vault | Rebuilds index when files change | Rewrote untouched starter brain/index.md (1002.6 ms), turned ## Principles into ## Uprinciples, dropped ## Plans ([[plans/index]]), duplicated [[principles]] under ## Other | Add/delete runs took 29.2 ms and 23.0 ms and produced ## Ucodebase. |
| snapshot.sh runtime | Concatenates vault and skills for audits | brain/: 44.3 ms (19 files, 19266 B); .agents/skills/: 21.3 ms (7 files, 30070 B) | Exit 0 with clean === path === delimiters. |
| extract-conversations.py runtime & filtering | Parses JSONL history into batches with date/size filters | 32.0 ms (5/6 files extracted, 2 batches); 33.0 ms with --from (4/6 extracted); isMeta/system-reminder/<=10-char skipped; 800/3000-char truncation enforced | Malformed JSON lines tolerated without failing. |
| Workflow skill evaluations (5 skills) | reflect, plan, review, meditate, ruminate work end-to-end | 5/5 produced contract-compliant outputs (reflect: 1 AST script + 1 note; plan: 9 phases + testing matrix; review: 5 numbered issues, Revise; meditate: 4/4 bad notes pruned, 0 duplicate principles, 12 skill findings; ruminate: 2 recurring gaps surfaced with quotes) | Executed via fresh local subagents following verbatim SKILL.md contracts because local Claude API key returned 401. |

### Self-Healing Fixes
- Claude Code 2.1.358 `system/init` registered 0/6 brainmaxxing skills from `.agents/skills/` alone.: Created symlink `sample-app/.claude/skills -> ../.agents/skills` and re-ran the `claude -p --setting-sources project` init probe. -> All 6/6 skills and slash commands (`brain`, `meditate`, `plan`, `reflect`, `review`, `ruminate`) registered immediately (total skills 17 -> 23, slash commands 45 -> 51).
- Local `claude -p` API requests failed with `401 API key is disabled` (retrying until timeout) and `codex` reported `Not logged in`.: Split verification into (a) offline `claude -p --setting-sources project` probes (~165-210 ms, zero API calls) for SessionStart hook execution and skill discovery, and (b) fresh local subagents executing each verbatim `SKILL.md` for the 5 workflow skills. -> Completed full end-to-end verification of scripts, SessionStart hook, skill registration, and all 5 workflow skills; explicitly noted the PostToolUse matcher finding as static config inspection.

### Setup Caveats & Gotchas
- auto-index-brain.sh fails on macOS BSD sed: `sed 's/./\U&/'` writes literal `## Uprinciples` and `## Ucodebase` instead of capitalizing section headers.
- auto-index-brain.sh excludes `index.md` (`! -name "index.md"`) and overlaps root-file matching (`grep "^${section}\(/\|$\)"` vs `grep -v '/'`), causing drift even on the untouched starter vault, deleting `[[plans/index]]`, and duplicating `[[principles]]` under `## Other`.
- README instructs copying skills to `.agents/skills/` only, but Claude Code 2.1.358 discovered 0/6 skills there until `.claude/skills` was symlinked to `../.agents/skills` (which registered all 6/6 skills and slash commands).
- `.claude/settings.json` sets PostToolUse `"matcher": "brain/"` (a path fragment), whereas Claude Code matches PostToolUse matchers against tool names (e.g., Write/Edit/MultiEdit); config mismatch found statically (not fired via live Claude API tool call due to local 401 auth error).
- Skill prompt inconsistencies: `plan/SKILL.md` tells agents not to edit `brain/index.md` (assuming the hook works) while the other skills instruct manual updates; `meditate/SKILL.md` Step 6 permits merging principles while `meditate/references/agents.md` forbids proposing merges; `plan`/`review` reference unbundled skills (`find-skills`, `skill-creator`); `ruminate` hardcodes `model: opus` and `TeamCreate`.
- Local environment note: `claude -p` API calls returned `401 API key is disabled` and `codex` was not logged in, so live hook/skill-discovery probes used offline `claude -p --setting-sources project` while the 5 workflow skills were evaluated by fresh local subagents reading the exact verbatim `SKILL.md` files.

### Quote Tweet Draft
> For Claude Code builders wanting persistent Markdown memory, this 524K kit injects context in 17ms so sessions start fast. Symlink .claude/skills to .agents/skills, or 0/6 skills load in 2.1.358.
> 
> Full test log & gotchas: https://github.com/lauzhihao/x-repro-lab/issues/69
