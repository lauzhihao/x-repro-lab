# Multi-source social search agent skill

- **Run ID (`run_id`)**: `lab-20261226-013026-441099424003-0f6cc3`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/ScottyBeamIO/status/2136444441099424003
- **Author**: [@ScottyBeamIO](https://x.com/ScottyBeamIO)
- **Topic**: Multi-source social search agent skill
- **Execution Node**: `prompt_cli`
- **SLA Timing**: Decided `2026-12-25T17:29:35.506Z` -> Finished `2026-12-25T17:39:06.935Z` (**9.5 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `mvanhorn/last30days-skill` (github_repo)
- **Verification Goal**: Install the last30days skill in an available Agent Skills CLI host (or inspect and execute its Python/skill pipeline), run sample `/last30days` queries on zero-config sources (Reddit, HN, Polymarket, GitHub), and verify that it retrieves recent items and produces a synthesized brief.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.85 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.17 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.07 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.07 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.16 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.03 | PASS (NO) |

## 2. Execution Plan

# Execution Plan: `mvanhorn/last30days-skill`

- **Run ID**: `lab-20261226-013026-441099424003-0f6cc3`
- **Target Repo**: `https://github.com/mvanhorn/last30days-skill`
- **Execution Route**: `prompt_cli` on local headless macOS CLI (no remote Docker container or GPU needed; the repository is pure Python >=3.12 with zero third-party runtime dependencies, plus optional Rust/Go components).

## Isolation & Privacy Controls
- All cloning, package installation tests, isolated config/home directories, and run outputs stay strictly inside `/tmp/xrl-lab-20261226-013026-441099424003-0f6cc3/work`.
- Never install globally, never read real user home configuration, never read browser cookies (always pass `--no-browser-cookies`), and disable macOS Keychain lookup so every run truly tests zero-config behavior.
- Clear optional paid-provider keys in the invocation subshell without inspecting the ambient environment.
- No GUI windows, no publishing flags, and no CAPTCHA/paywall/rate-limit bypasses. If any public source returns 403/429/bot challenge, record its graceful degradation honestly.

## Steps
1. **Clone & Inspect Metadata**: Shallow-clone `mvanhorn/last30days-skill`, record commit SHA, package version, declared runtime dependencies, and verify `skills/last30days/SKILL.md` and `skills/last30days/scripts/last30days.py`.
2. **Verify Claimed Install Path**: Test project-scoped `npx skills add mvanhorn/last30days-skill` (without global install flag) inside an isolated directory, verify installed tree layout, and confirm the installed script runs `--help` and passes the `run-python.sh` wrapper check.
3. **Zero-Config Diagnostics & Mock Smoke Test**: Run `--diagnose --include-research-backend`, `doctor --probe --json`, and a `--mock --emit=compact` smoke test using isolated home/config dirs and Keychain disabled. Test system Python first; fall back to Python 3.12 via `uv` if needed.
4. **Live Zero-Config Multi-Source Queries**:
   - Canonical README person query: `"Peter Steinberger"` (`--emit=json`, `--emit=compact`).
   - Company/broad tech query: `"OpenAI"` comparing `--quick` vs default profile (`--emit=json`).
   - Local output formats check: `--emit=html` (local file only, never published), `--emit=md`, `--emit=brief`.
   - Measure wall-clock times, total items, per-source item counts (Reddit, Hacker News, Polymarket, GitHub, and any active keyless extras), item date ranges, and per-source errors/degradations.
5. **Automated Eval Harness & Test Suite**:
   - Run `uv run --python 3.12 pytest tests/eval -x -s` (offline search-quality eval harness).
   - Run `uv run --python 3.12 pytest -n auto --dist worksteal` (full unit/contract test suite).
   - Optionally check `cargo test` inside `rust/` if time allows.
6. **Final Artifacts & Privacy Audit**: Write `execution.md` and `result.json`, validate JSON syntax, confirm no IP addresses, proxy URLs, API keys, tokens, or environment variable names appear in outputs, and ensure clean workspace state.

## Expected Observable Behavior
- Project-scoped skill install downloads `skills/last30days` without requiring global installation or API keys.
- Diagnostics report local backend and zero-config keyless sources (Reddit, Hacker News, Polymarket, GitHub, and optional extras).
- Live queries return recent (last ~30 days) scored items across multiple sources and render structured outputs (JSON, compact text, Markdown, HTML brief) ready for host-agent synthesis.
- Offline eval harness and test suite execute and report exact pass/fail counts.

## 3. Execution Log & Self-Healing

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

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261226-013026-441099424003-0f6cc3/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Multi-source agent skill and zero-dependency Python CLI that gathers, scores, and structures recent (30-day) signals from social, developer, prediction-market, hiring, and patent sources so a hosting LLM agent can synthesize a single brief.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Project-scoped installation via npx skills add worked cleanly in 20.21s, and strict zero-config live runs pulled real recent data from Hacker News, GitHub unauthenticated REST, Polymarket, OpenAI Ashby jobs (878 roles), and USPTO patents (11 applications, 10 grants) while emitting JSON, compact, Markdown, and local HTML briefs. Automated checks passed strongly (107 passed/2 skipped in tests/eval; 15,607 passed in parallel pytest plus 6/6 parallel subprocess flakes passing on serial rerun), but keyless Reddit was blocked (HTTP 403/429 and throttled web fallbacks) and the bare README example query returned false-positive name collisions without a host-authored plan.

### Highlights
- Zero runtime Python dependencies and clean 20.21s project-scoped npx skills add install; ran cleanly on both Python 3.15.3 and 3.12.12, and auto-installed its checksum-verified 2.0 MB native Rust core (v5.1.2) on the first live run.
- Strong live zero-config coverage on company topics: OpenAI returned 12 HN stories, 10 GitHub issues/PRs, 12 Polymarket markets (e.g., 1.1M liquidity IPO market), 878 Ashby job postings aggregated into Hiring Signals, and 11 USPTO patent applications / 10 grants in 18-41s.
- High test maturity: offline search-quality eval harness passed 107/107 executed tests in 1.57s, and full pytest suite passed 15,607 tests in 110.79s with the 6 parallel subprocess failures all passing 6/6 when rerun serially.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Project-scoped npx skills add install time | One-command install | 20.21s (exit 0) | Non-interactive with -p -a codex -y --no-telemetry; copied into ./.agents/skills/last30days |
| Zero-config live query: Peter Steinberger (JSON) | Searches Reddit, HN, Polymarket, GitHub | 35.21s wall (26.4s internal), 3 HN items, 0 Reddit/GitHub/Jobs/Web | First live run also auto-installed 2.0 MB Rust core v5.1.2; all 3 HN hits were first-name 'Peter' collisions without a host --plan |
| Zero-config live query: OpenAI (--quick vs default, JSON) | Zero-config multi-source + company careers | Quick: 22.84s (15 ranked: 6 HN, 9 Jobs from 878); Default: 18.36s (39 ranked: 12 HN, 17 Jobs from 878, 10 GitHub) | --quick skipped GitHub; Reddit returned 0 (HTTP 403 cached); Wikidata flake skipped Polymarket and Patents in Run 3 |
| Zero-config live query: OpenAI (--search=hackernews,polymarket,github, compact) | Polymarket, patents, and careers pages work keyless | 40.79s (39.0s internal), 70,147 bytes: 12 HN, 12 Polymarket, 10 GitHub, 878 Jobs, 11 patent apps / 10 grants | Company resolution succeeded here and automatically activated USPTO patents alongside Polymarket |
| Local output formats | Synthesized brief output | HTML: 12,508 bytes (20.16s); Markdown: 66,867 bytes; Compact: 70,147 bytes | Engine emits ranked evidence and report instructions; narrative synthesis is performed by the host LLM |
| Offline eval harness & full pytest suite (Python 3.12) | CI validated | eval: 107 passed, 2 skipped (1.57s); full suite: 15,607 passed, 6 failed, 45 skipped (110.79s), 6/6 passed serially (14s) | All 6 parallel failures were subprocess-contention flakes under -n auto on macOS |

### Self-Healing Fixes
- Host GitHub CLI auto-detected by diagnose, upgrading GitHub away from strict keyless unauthenticated mode: Ran live evaluations with a restricted command search path containing only Python and core Unix utilities so GitHub CLI was excluded -> Verified true zero-config unauthenticated GitHub REST behavior (10 OpenAI issues/PRs retrieved)
- Six tests failed during parallel pytest -n auto execution on macOS: Re-ran only the 6 failing test cases sequentially without parallel workers -> All 6/6 passed in 14s, confirming worker-contention flakiness rather than code failures

### Setup Caveats & Gotchas
- Keyless Reddit returned 0 threads in every live run from this network: site search hit HTTP 403 (cached as blocked for 6 h), doctor probe hit HTTP 429 twice, and Brave/DDG/Startpage web fallbacks errored or were throttled.
- Running bare without a host-authored --plan caused the canonical 'Peter Steinberger' query to return 3 unrelated HN stories matching only 'Peter' (Peter Thiel, Peter Shor, Peter Scholze), and stderr still printed 'Research quality: 3/4 core sources. Missing: YouTube.'
- Wikidata company lookup intermittently raised a ValueError in Run 3, causing the bare deterministic planner to skip Polymarket and Patents until company resolution succeeded on later runs.
- The first live run automatically downloads a 2.0 MB prebuilt native Rust core binary into the user-local data directory (checksum-verified with Python fallback), which strict or air-gapped environments should account for.
- If a logged-in GitHub CLI is available on the host, the tool silently detects it to upgrade GitHub queries to the authenticated tier; we restricted the command search path during live runs to test true keyless behavior.
- Six tests (five in test_star_prompt.py and one in test_grok_audit.py) failed under parallel pytest -n auto on macOS due to subprocess contention, though all six passed when rerun serially.
- The Python engine does not synthesize final prose itself in zero-config mode; it outputs ranked evidence packs intended for the hosting LLM agent to write the final brief.

### Quote Tweet Draft
> For builders needing 30-day topic briefs, last30days-skill installs in 20.21s and pulled HN, GitHub, Polymarket, 878 jobs, and patents in 40.79s. Caveat: keyless Reddit hit 403/429 (0 threads).
> 
> Full test log & gotchas: https://github.com/lauzhihao/x-repro-lab/issues/50
