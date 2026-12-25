# Execution Log: `mvanhorn/last30days-skill`

- **Run ID**: `lab-20261226-013026-441099424003-0f6cc3`
- **Repository**: `https://github.com/mvanhorn/last30days-skill`
- **Commit SHA**: `d95277f2d684b4004383158cd71772e82dfd5cdb` (committed `2026-12-21 [REDACTED_IP] -0800`)
- **Package Version**: `5.1.2` (`requires-python = ">=3.12"`, `dependencies = []`)
- **Environment**: Local headless macOS CLI (ARM64), system Python `3.15.3`, Node `v22.21.1`, `npx` `10.9.4`, `uv` (CPython `3.12.12` for test suite), zero-config isolated temporary home and config directories, browser cookies disabled (`--no-browser-cookies`), macOS Keychain lookup disabled, optional provider keys cleared in invocation subshells.
- **No GUI windows opened; no global skill install performed; no HTML publishing used.**

---

## 1. Clone & Metadata Verification

```text
git clone --depth 1 https://github.com/mvanhorn/last30days-skill.git work/repo
```
- Cloned cleanly (`76M` working tree).
- Key entrypoints present:
  - `skills/last30days/SKILL.md` (`31K`)
  - `skills/last30days/scripts/last30days.py` (`275K`)
  - `skills/last30days/scripts/run-python.sh` (`1.1K`)
- `pyproject.toml`: `name = "last30days-skill"`, `version = "5.1.2"`, `requires-python = ">=3.12"`, `dependencies = []`.

---

## 2. Project-Scoped Installation Check (`npx skills add`)

Tested project-scoped install (without the global flag) inside `work/skill-install-test` using the isolated temporary home directory:

```text
npx --yes skills add mvanhorn/last30days-skill -p -a codex -y --no-telemetry
```
- **Exit code**: `0`
- **Wall-clock time**: `20.21s`
- Detected agent host non-interactively, cloned repository, found 1 skill (`last30days`), copied into `./.agents/skills/last30days`, and wrote `./skills-lock.json` (`337` bytes).
- Verified installed script executes cleanly:
  - `python3 ./.agents/skills/last30days/scripts/last30days.py --help` exited `0`.
  - `sh ./.agents/skills/last30days/scripts/run-python.sh -c "import sys; print('run-python.sh ok:', sys.version.split()[0])"` printed `run-python.sh ok: 3.15.3` (exit `0`).

---

## 3. Zero-Config Diagnostics, Doctor Probe, and Mock Smoke Test

### 3.1 Diagnose (default command search path with host GitHub CLI present)
```text
python3 skills/last30days/scripts/last30days.py --diagnose --include-research-backend --no-browser-cookies
```
- **Exit code**: `0`
- `available_sources`: `["reddit", "hackernews", "polymarket", "github", "grounding"]`
- `local_mode`: `true`
- `browser_cookies`: `mode: "off"`, `reads_values: false`
- Auto-detected host `gh` CLI (`has_github: true`), upgrading GitHub to the authenticated tier without any repo-local config.

### 3.2 Diagnose (strict keyless, command search path restricted to omit host GitHub CLI)
- **Exit code**: `0`
- `available_sources`: `["reddit", "hackernews", "polymarket", "github", "grounding"]`
- `research_backend`: `"local"`
- `has_github`: `false`
- `external_commands.gh`: `false`
- `local_mode`: `true`

### 3.3 Doctor Live Probe
```text
python3 skills/last30days/scripts/last30days.py doctor --probe --json --no-browser-cookies
```
- Probed 13 free/CLI sources (10s timeout each).
- Overall status counts across 39 registered sources: `working: 4`, `unverified: 1`, `not-working: 1`, `could-be-on: 33`.
- Key zero-config source probes:
  - `hackernews`: `working` (`HTTP 200`)
  - `polymarket`: `working` (`HTTP 200`)
  - `github`: `working` (`HTTP 200`, auto-detected `gh version 2.106.0 (2026-11-25)`)
  - `reddit`: `unverified` (`HTTP 429 (rate-limited twice; the lane retries with backoff)`)
  - `web`: `not-working` / `degraded` (`keyless search floor (no paid key; lower quality)`)
  - `jobs`, `patents`: `could-be-on` (on-demand for company topics, no key required)
  - `digg`, `arxiv`, `techmeme`, `news_rss`, `trustpilot`, `yahoo_finance`: `could-be-on` (external Printing Press CLI not installed)
  - `podcasts`, `youtube`: missing `yt-dlp`
- `rust_core` initially reported `state: "not_installed"`, `fallback: "python"`.

### 3.4 Offline Mock Smoke Test
```text
python3 skills/last30days/scripts/last30days.py "Claude Code" --mock --emit=compact --no-browser-cookies
```
- **Exit code**: `0`, internal elapsed `0.0s`.
- Emitted structured markdown with safety notice, degraded-run banner (noting no host-authored `--plan` JSON was passed), and ranked evidence clusters.

---

## 4. Live Zero-Config Multi-Source Runs (Strict Keyless, No Host `gh` CLI)

All live runs used isolated temporary home/config directories, `--no-browser-cookies`, `--auto-resolve`, disabled Keychain lookup, cleared optional provider keys, and a restricted command search path without `gh`.

### 4.1 Run 1: `"Peter Steinberger"` (README canonical example, default, JSON)
```text
python3 skills/last30days/scripts/last30days.py "Peter Steinberger" --emit=json --output work/runs/peter-steinberger.json --no-browser-cookies --auto-resolve
```
- **Exit code**: `0`
- **Wall-clock time**: `35.21s` (`26.4s` internal engine timer; delta includes first-run auto-install of native Rust core `v5.1.2`, `2.0M` Mach-O ARM64 binary downloaded with checksum verification and protocol handshake into the isolated user-local data directory).
- Verified afterward via `doctor --json` that `rust_core` transitioned to `state: "active"`, `verified: true`, `installed_version: "5.1.2"`, `platform_asset: "last30days-core-darwin-arm64"`.
- **Source outcomes**:
  - `hackernews`: `ok` — fetched 60, filtered 24 low-engagement, prefix filter removed 27/30, returned **3 stories** (`2026-12-07` to `2026-12-21`, 2,604-byte JSON output).
  - `reddit`: `unreachable` — `HTTP 403: Blocked` on global site search (cached as blocked for 6 h); web fallback returned 0 threads (`brave error, ddg skipped, startpage throttled`).
  - `github`: `no-results` — unauthenticated REST queried twice (`10` results each time), all 10 dropped as irrelevant.
  - `jobs`: `no-results` — no supported job board found.
  - `grounding` (web): `unreachable` — 0 results.
  - `polymarket`: not scheduled by the bare deterministic planner.
- **Result quality finding**: All 3 returned Hacker News stories were **first-name collision false positives** (`"Peter Thiel Called Me Traitor"`, `Peter Shor`, `Why Fields Medal Winner Peter Scholze Refuses to Use AI`). Despite returning only 3 colliding HN items and 0 Reddit/GitHub/Web/Jobs items, the stderr summary still printed `Research quality: 3/4 core sources. Missing: YouTube.`

### 4.2 Run 2: `"OpenAI"` (`--quick`, JSON)
```text
python3 skills/last30days/scripts/last30days.py "OpenAI" --quick --emit=json --output work/runs/openai-quick.json --no-browser-cookies --auto-resolve
```
- **Exit code**: `0`
- **Wall-clock time**: `22.84s` (`21.6s` internal)
- **Output size**: `22,061` bytes, `15` ranked results (`2026-12-05` to `2026-12-24`).
- **Source outcomes**: `hackernews: ok` (`6` stories), `jobs: ok` (`878` fetched roles, `9` surfaced in ranked results), `reddit: unreachable` (`0` threads), `grounding: unreachable` (`0` results). GitHub was skipped under `--quick`.

### 4.3 Run 3: `"OpenAI"` (default depth, JSON)
```text
python3 skills/last30days/scripts/last30days.py "OpenAI" --emit=json --output work/runs/openai-default.json --no-browser-cookies --auto-resolve
```
- **Exit code**: `0`
- **Wall-clock time**: `18.36s` (`16.7s` internal)
- **Output size**: `58,401` bytes, `39` ranked results (`2026-11-27` to `2026-12-24`).
- **Source outcomes**: `hackernews: ok` (`12` stories, top 5 enriched with comments), `github: ok` (`10` unauthenticated REST issues/PRs including `openai/codex#65809`, `duckdb/dux#104`, `home-assistant/core#196853`, `PostHog/posthog#146983`), `jobs: ok` (`878` fetched roles, `17` surfaced), `reddit: unreachable` (`0` threads, site search skipped via 6 h block cache; web fallback throttled/errored), `grounding: unreachable` (`0` results).
- **Notable error logged**: `[Company] Wikidata lookup failed for 'OpenAI': ValueError: unexpected Wikidata response for wbsearchentities` — bare planner did not run `polymarket` or `patents` in this run.

### 4.4 Run 4: `"OpenAI"` (`--quick`, local HTML brief)
```text
python3 skills/last30days/scripts/last30days.py "OpenAI" --quick --emit=html --output work/runs/openai-brief.html --no-browser-cookies --auto-resolve
```
- **Exit code**: `0`
- **Wall-clock time**: `20.16s`
- Produced self-contained HTML file (`12,508` bytes) with inline CSS and light/dark `prefers-color-scheme` support. Never published.

### 4.5 Run 5: `"OpenAI"` (`--search=hackernews,polymarket,github --emit=compact`)
```text
python3 skills/last30days/scripts/last30days.py "OpenAI" --search=hackernews,polymarket,github --emit=compact --no-browser-cookies --auto-resolve
```
- **Exit code**: `0`
- **Wall-clock time**: `40.79s` (`39.0s` internal)
- **Output size**: `70,147` bytes.
- Company resolution succeeded (`[Resolve] OpenAI: company OpenAI`), unlocking **USPTO Patents** automatically alongside **Polymarket**, **Jobs**, **HN**, and **GitHub**:
  - `hackernews`: `12` stories (top 5 enriched with comments)
  - `polymarket`: `20` unique events fetched, `1` filtered out, `12` markets surfaced
  - `github`: `10` issues/PRs (unauthenticated REST)
  - `jobs`: `878` open Ashby roles aggregated into structured Hiring Signals (e.g., AI & ML: `637` roles, Data & Analytics: `440` roles, Enterprise readiness: `428` roles, Infrastructure & reliability: `421` roles)
  - `patents`: `11` applications published, `10` patents granted, `10` first US publications filed under `OpenAI OpCo, LLC` (confirmed), with abstracts and first claims linked to USPTO PDFs.
- Confirmed architecture boundary: `--emit=compact` emits structured ranked evidence plus a `## Before you write the report` instruction footer — narrative synthesis is performed by the hosting LLM agent, not an internal LLM call.

### 4.6 Run 6: `"OpenAI"` (`--search=polymarket --emit=json`)
- **Exit code**: `0`, elapsed `38.3s` internal (`49,534` bytes, `35` ranked results: `8` Polymarket + `27` Jobs; `12` Polymarket markets matched before final ranking cap).
- Live Polymarket markets observed (`2026-12-25`):
  - `Largest IPO by market cap in 2026?` (liquidity `1,101,745`, volume `269,664`)
  - `What will OpenAI's IPO valuation be?` (liquidity `59,741`, volume `653,630`)
  - `OpenAI IPO Closing Market Cap` (liquidity `188,657`, volume `407,292`)
  - `OpenAI IPO by...?` (liquidity `93,779`, volume `266,894`)
  - `OpenAI announces bankruptcy by...?` (liquidity `85,843`, volume `29,521`)

### 4.7 Run 7: `"OpenAI"` (`--search=hackernews,polymarket --emit=md`)
- **Exit code**: `0`, output size `66,867` bytes. Rendered clean Markdown evidence pack with Hiring Signals and Patent Digest.

---

## 5. Automated Evaluation Harness & Unit Test Suite (Python 3.12 via `uv`)

### 5.1 Offline Search-Quality Eval Harness
```text
uv run --python 3.12 pytest tests/eval -x -s
```
- **Exit code**: `0`
- **Result**: `107 passed, 2 skipped in 1.57s` (wall-clock `5.36s` including virtual environment setup and dev dependency install).

### 5.2 Full Parallel Test Suite
```text
uv run --python 3.12 pytest -n auto --dist worksteal
```
- **Exit code**: `1`
- **Result**: `6 failed, 15607 passed, 45 skipped, 508 subtests passed in 110.79s` (wall-clock `111.56s`).
- Failed tests in parallel mode:
  - 5 tests in `tests/test_star_prompt.py` (`test_five_runs_across_two_days_triggers_once_with_gh_ready`, `test_already_starred_204_silently_dismisses_forever`, `test_star_repo_binds_token_to_verified_login_and_handles_errors_and_timeouts`, `test_post_render_hook_emits_stderr_marker_only_and_counts_comparison_reports`, `test_concurrent_runs_only_claim_offer_once`)
  - 1 test in `tests/test_grok_audit.py` (`test_audit_child_registers_with_subproc_cleanup`)

### 5.3 Serial Rerun of the 6 Parallel Failures
- Re-ran all 6 tests sequentially without `-n auto`:
- **Exit code**: `0`, `6 passed` in `14s`. Confirmed all 6 failures were parallel subprocess-contention flakes on macOS.

---

## 6. Self-Healing & Environment Notes

- **Python 3.15.3 compatibility**: System Python `3.15.3` executed the skill CLI, `run-python.sh`, diagnostics, doctor probes, and all live multi-source runs with zero errors. Dev/test dependencies were run under Python `3.12.12` via `uv` to match repository CI (`requires-python = ">=3.12"`).
- **Strict keyless isolation**: Because a logged-in `gh` CLI was present on the host, the first diagnostic run auto-detected it for GitHub's authenticated tier. All live runs were executed with a restricted command search path omitting `gh` so zero-config behavior was measured honestly.
- **Parallel pytest flake check**: Re-ran the 6 parallel failures serially to distinguish real regressions from worker contention; all 6 passed.
