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
