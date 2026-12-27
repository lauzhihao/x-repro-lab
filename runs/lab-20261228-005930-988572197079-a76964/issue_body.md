# CLI giving AI agents multi-platform internet read and search access

- **Run ID (`run_id`)**: `lab-20261228-005930-988572197079-a76964`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/trending_repos/status/2137156988572197079
- **Author**: [@trending_repos](https://x.com/trending_repos)
- **Topic**: CLI giving AI agents multi-platform internet read and search access
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-27T16:58:51.924Z` -> Finished `2026-12-27T17:19:27.294Z` (**20.6 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `Panniantong/Agent-Reach` (github_repo)
- **Verification Goal**: Clone and install Panniantong/Agent-Reach in a Python 3.10+ environment, inspect its CLI commands and agent integration setup, and run smoke tests reading and searching public unauthenticated content from supported platforms such as GitHub, Reddit, YouTube subtitles, and V2EX.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.96 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.86 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.20 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.06 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.08 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.25 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.10 | PASS (NO) |

## 2. Execution Plan

# Hands-On Evaluation Plan: Panniantong/Agent-Reach

Run ID: `lab-20261228-005930-988572197079-a76964`  
Target repository: `https://github.com/Panniantong/Agent-Reach` (`main`, `v1.6.3`, MIT License)

## Environment & Isolation
- **Node**: `ubuntu_rtx5060` remote host (`ubuntu-rtx5060`), running all repository code inside a disposable Docker container.
- **Image**: `local/claude-tokyo:ubuntu24` (overriding default command with `sleep infinity` for interactive CLI testing).
- **Container Constraints**: `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`, mounted scratch directory at `/work`, working directory `/work`, isolated user-space home directory under `/work/home`.
- **Safety Boundaries**: No host OS changes outside the scratch directory, no mounted credentials or personal sessions, no automated login or CAPTCHA bypass attempts. Read-only unauthenticated smoke tests only.

## Deployment & Verification Steps
1. **Baseline Tool Probe**: Verify availability and versions of `python3`, `pip3`, `uv`, `git`, `curl`, `node`, `npm`, `gh`, and `ffmpeg` inside the container. Install user-space `uv` under `/work[REDACTED_PATH]/bin` if missing, and fall back to source tarball download if `git` is missing.
2. **Clone & Install**: Clone `Panniantong/Agent-Reach` into `/work/Agent-Reach`, create an isolated Python virtualenv at `/work/venv`, and perform an editable install with `[dev]` dependencies (avoiding the unrelated PyPI package named `agent-reach`).
3. **CLI Setup & Diagnostics**: Run `agent-reach version`, `agent-reach setup`, `agent-reach skill`, `agent-reach channels`, and `agent-reach doctor --text`. Record JSON outputs, default channel activation, and timing.
4. **Unit Test Suite**: Execute `pytest -q` in `/work/Agent-Reach` and record pass/fail/skip counts and runtime.
5. **Unauthenticated Live Smoke Tests**: Time each call and record `ok`, `backend`, item counts, error codes, and trimmed payload previews:
   - **GitHub (default)**: repository search, repository read, and unified URL auto-routing (`agent-reach read`).
   - **V2EX (default)**: hot topics listing and full topic+replies read.
   - **YouTube (default)**: video search, metadata lookup, and subtitle extraction on public captioned video(s).
   - **Bilibili (default)**: unauthenticated search/info and unauthenticated subtitle request (verifying graceful `NEED_LOGIN` handling).
   - **Web (default)**: web search and page read.
   - **Reddit (optional)**: anonymous `public-web` fallback for search/read without enabling browser tools, plus a site-only action (`subreddit`) to confirm error handling.
   - **Xueqiu / Twitter / XiaoHongShu (optional/experimental)**: unauthenticated read/search checks to inspect whether public fallback or graceful setup/login errors occur.
6. **Cleanup**: Remove the disposable container and temporary remote scratch directory, then confirm zero leftover containers with the run label.

## Expected Observable Behavior
- Every CLI command outputs a single JSON object with `schema_version`, `ok`, and structured `items` or `error` (`code`, `message`, `hint`).
- Default public channels (`github`, `youtube`, `v2ex`, `web`, and non-subtitle `bilibili` queries) succeed without API keys or platform logins.
- Login-gated actions fail cleanly with `NEED_LOGIN` or `NEED_SETUP` and actionable hints rather than crashing or attempting bypasses.

## 3. Execution Log & Self-Healing

# Hands-On Execution Log: Panniantong/Agent-Reach

Run ID: `lab-20261228-005930-988572197079-a76964`  
Repository: `Panniantong/Agent-Reach` (`main`, commit `af15a76`, `2026-12-24T13:38:02Z`, version `1.6.3`, MIT License)  
Sandbox: Disposable Docker container on `ubuntu-rtx5060` (`local/claude-tokyo:ubuntu24`, `--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`, mounted scratch dir at `/work`, isolated user-space home under `/work/home`).

## 1. Container Launch & Baseline Tool Probe
Container started cleanly overriding the default command with `sleep infinity`. Baseline probe results:

```text
python3: /usr/bin/python3 | Python 3.12.3
pip3: MISSING
uv: MISSING
git: MISSING
curl: /usr/bin/curl | curl 8.5.0
node: /usr/bin/node | v18.19.1
npm: MISSING
gh: MISSING
ffmpeg: MISSING
```

## 2. User-Space Self-Healing #1 & #2: Install `uv`, Fetch Tarball, Editable Install
Because `uv`, `git`, and `pip3` were absent inside the disposable container, `uv` `0.14.0` was installed into `/work[REDACTED_PATH]/bin`, repository source was fetched via GitHub's `main.tar.gz` archive (instead of `git clone`), and an editable install with `[dev]` dependencies was created in `/work/venv`:

```text
uv_install_ms=6328 (uv 0.14.0)
commit_sha: af15a76 date: 2026-12-24T13:38:02Z
tarball_fetch_ms=2160
venv_install_ms=59630 (28 packages resolved in 41.26s, prepared in 18.24s, installed in 30ms)
Installed: agent-reach==1.6.3 (editable), yt-dlp==2026.8.19, pytest==9.2.0, ruff==0.17.8, mypy==2.5.0
```

## 3. Initial CLI Inspection & Setup Failure Discovery
```text
agent-reach version   -> rc=0, 202ms  | {"schema_version": 1, "ok": true, "action": "version", "result": {"version": "1.6.3", "install_method": "editable"}, "error": null}
agent-reach setup     -> rc=0, 251ms  | 3/5 default channels ok (github, v2ex, web); youtube & bilibili failed (UPSTREAM_BROKEN)
agent-reach skill     -> rc=0, 104ms  | installed at /work[REDACTED_PATH]/skills/agent-reach/SKILL.md
agent-reach channels  -> rc=0, 106ms  | 14 channels total (5 default, 6 optional, 3 experimental)
agent-reach doctor    -> rc=0, 111ms  | youtube & bilibili reported needs_setup
```

Exact channel inventory returned by `agent-reach channels`:
- **default (5)**: `github`, `youtube`, `bilibili`, `v2ex`, `web`
- **optional (6)**: `reddit`, `xiaohongshu`, `linkedin`, `boss`, `xueqiu`, `xiaoyuzhou`
- **experimental (3)**: `twitter`, `facebook`, `instagram`

Diagnosing the setup failure revealed two linked details:
1. `python3 -m venv /tmp/test_venv` failed because system Python 3.12.3 lacked `ensurepip` (`python3.12-venv` not installed).
2. `agent_reach/runtime/tools.py:332` spawns `[sys.executable, "-m", "venv", str(venv)]` instead of using `uv`. On the second attempt (`agent-reach add youtube` / `add bilibili`), because the partial skeleton `venv/bin/python` already existed, `tools.py` skipped recreating it and failed with `No module named pip`.

## 4. Unit Test Suite
```text
pytest -q (in /work/Agent-Reach)
744 passed in 17.71s
[pytest_rc=0 pytest_ms=18008]
```

## 5. Self-Healing #3: Switch to `uv`-Managed Python 3.12.16 & Rerun Setup
Installed `uv`-managed standalone CPython `3.12.16` (ships `ensurepip`), removed the broken skeleton tool venvs under `/work[REDACTED_PATH]/tools/{ffmpeg,bili-cli}`, recreated `/work/venv` in `588ms`, and reran `agent-reach setup`:

```text
uv_python_install_ms=6441 (cpython-3.12.16-linux-x86_64-gnu, 29.6MiB)
venv_recreate_ms=588 (ensurepip=ok)
agent-reach setup -> rc=0, 313873ms (~5m14s)
  github   ok=True  tools=[]
  youtube  ok=True  tools=[ffmpeg 0.8.2 (private)]
  bilibili ok=True  tools=[bili-cli 0.6.2 (private)]
  v2ex     ok=True  tools=[]
  web      ok=True  tools=[]
```

Disk usage after successful setup (measured before unadded browser-channel tests):
- `/work[REDACTED_PATH]`: `383M` (grew to `399M` after `cloakbrowser` auto-install side effect below)
- `/work[REDACTED_PATH]`: `130M`
- `/work[REDACTED_PATH]/share/uv`: `104M`
- `/work/venv`: `7.9M` (hardlinked via `uv` cache)
- `/work/Agent-Reach`: `3.8M`

## 6. Timed Unauthenticated Live Smoke Tests (21 Cases)

| Case | Exit / Status | Time | Backend | Items | Observed Output / Error |
|---|---|---:|---|---:|---|
| `github_search` | `rc=0`, `ok=True` | `538ms` | `github-api` | `3` | Top hit: `Panniantong/Agent-Reach` (`gh` skipped due to pause after `NEED_SETUP`) |
| `github_read_slug` | `rc=0`, `ok=True` | `1484ms` | `github-api` | `1` | Returned full README (`text_len=12140`) |
| `unified_read_github_url` | `rc=0`, `ok=True` | `835ms` | `github-api` | `1` | Auto-routed URL to `github-api` (`text_len=12140`) |
| `v2ex_hot` | `rc=1`, `ok=False` | `135ms` | `None` | `0` | `UPSTREAM_BROKEN`: `[Errno 101] Network is unreachable` |
| `youtube_search` | `rc=1`, `ok=False` | `1224ms` | `None` | `0` | `UPSTREAM_BROKEN`: `yt-dlp` `ConnectionResetError(104, 'Connection reset by peer')` |
| `youtube_read` | `rc=1`, `ok=False` | `650ms` | `None` | `0` | `UPSTREAM_BROKEN`: `yt-dlp` `ConnectionResetError(104, 'Connection reset by peer')` |
| `youtube_subtitle_primary` | `rc=1`, `ok=False` | `729ms` | `None` | `0` | `UPSTREAM_BROKEN`: `yt-dlp` `ConnectionResetError(104, 'Connection reset by peer')` |
| `youtube_subtitle_fallback` | `rc=1`, `ok=False` | `94ms` | `None` | `0` | `UPSTREAM_BROKEN`: circuit breaker (`yt-dlp is temporarily paused; retry later`) |
| `bilibili_hot` | `rc=0`, `ok=True` | `703ms` | `bili-cli` | `3` | Returned trending BV videos (titles, URLs, authors, descriptions) |
| `bilibili_search` | `rc=0`, `ok=True` | `888ms` | `bili-cli` | `2` | Returned matching BV videos for `"python"` (`text_len=0` in search items) |
| `bilibili_read` | `rc=0`, `ok=True` | `564ms` | `bili-cli` | `1` | Returned video detail (`BV1rpWjevEip`, `text_len=157`) |
| `bilibili_subtitle_no_login` | `rc=1`, `ok=False` | `649ms` | `None` | `0` | `NEED_LOGIN`: `Bilibili is not logged in` (clean QR login hint, no crash) |
| `web_search` | `rc=0`, `ok=True` | `968ms` | `exa` | `3` | Returned `Panniantong/Agent-Reach` (`text_len=5216`) and `docs/install.md` (`text_len=1975`) |
| `web_read_example` | `rc=1`, `ok=False` | `30195ms` | `None` | `0` | `jina`: `Errno 101 Network is unreachable`; `exa`: `TIMEOUT` |
| `reddit_search_unadded` | `TIMEOUT` | `60045ms` | — | — | Hung inside worker thread auto-installing `cloakbrowser` |
| `reddit_subreddit_unadded` | `TIMEOUT` | `60053ms` | — | — | Hung inside worker thread auto-installing `cloakbrowser` |
| `xueqiu_quote_aapl` | `rc=0`, `ok=True` | `283ms` | `tencent` | `1` | `苹果 (AAPL)` -> `苹果 345.67 (0.95%)` |
| `xueqiu_quote_sh600519` | `rc=0`, `ok=True` | `279ms` | `tencent` | `1` | `贵州茅台 (SH600519)` -> `贵州茅台 1531.49 (0.31%)` |
| `xueqiu_search_unadded` | `rc=0`, `ok=True` | `332ms` | `tencent` | `2` | `Apple (AAPL)`, `apple hospitality reit, inc (APLE)` |
| `twitter_search_unadded` | `TIMEOUT` | `60064ms` | — | — | Hung inside worker thread auto-installing `cloakbrowser` |
| `xiaohongshu_search_unadded` | `rc=0`, `ok=True` | `1007ms` | `public-web` | `2` | Via `public-web/exa` (`completeness_verified: false`); returned 2 unrelated XiaoHongShu notes for query `"python"` (titles about Claude Code and a color-check tool) |

Note on sample URLs: query token query-strings were omitted from this log.

### `agent-reach check` & Post-Check `doctor --text`
- `agent-reach check github` -> `ok=true` (`github-api` search `639ms` passed; `gh` returned `NEED_SETUP`).
- `agent-reach check bilibili` -> `search` (`992ms`), `read` (`bili-cli` `443ms`, `bilibili-api` `88ms`), and `hot` passed; overall `ok=false` due to `subtitle` needing login (`needs_login`).
- Post-check `agent-reach doctor --text` updated `github` to `ready` and `bilibili` to `needs_login (needs login for: subtitle)`.

## 7. Root-Cause Verification of Sandbox Network Errors & Unadded-Channel Hangs

### Outbound connectivity check (`curl`, status only)
```text
https://api.github.com/zen            -> 200
https://example.com/                  -> 200
https://www.v2ex.com/api/topics/hot.json -> curl: (28) Connection timed out after 8002ms (000)
https://www.youtube.com/              -> curl: (35) Recv failure: Connection reset by peer (000)
https://www.reddit.com/               -> curl: (35) Recv failure: Connection reset by peer (000)
```
Thus `v2ex`, `youtube`, and `reddit` direct calls were blocked/reset by the sandbox container's direct outbound network, not broken code in Agent-Reach.

### Stack trace of `reddit subreddit python --limit 2` hang
Invoking `RedditChannel()._opencli_subreddit(name="python", limit=2, timeout=20)` with an 8-second alarm captured the exact call chain:

```text
agent_reach/channels/reddit.py:96       -> _opencli_subreddit
agent_reach/channels/reddit.py:21       -> opencli_call
agent_reach/backends/opencli.py:64      -> environment
agent_reach/runtime/browser_binding.py:35 -> session_reuse.prepare
agent_reach/runtime/session_reuse.py:99 -> browser.ensure_running
agent_reach/runtime/browser.py:601      -> setup
agent_reach/runtime/browser.py:868      -> ensure_chrome
agent_reach/runtime/browser.py:350      -> cloak.setup
agent_reach/backends/cloak.py:16        -> tools.ensure("cloakbrowser")
agent_reach/runtime/tools.py:551        -> _install -> _install_pip (line 334: pip install subprocess)
```
Listing `/work[REDACTED_PATH]/tools/` confirmed `cloakbrowser/` was created during those queries despite `SKILL_en.md` stating ordinary queries never change dependencies.

## 8. Cleanup
Removed the disposable container and temporary scratch directory on `ubuntu-rtx5060` and verified zero leftover containers matching label `xrl.run_id=lab-20261228-005930-988572197079-a76964`.

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261228-005930-988572197079-a76964/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: MIT-licensed Python 3.10+ CLI that gives local AI agents unified JSON-formatted read-only search and reading across 14 web and social platforms with an installable agent skill.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Agent-Reach v1.6.3 (commit af15a76) installed cleanly from source in a Python 3.12 container, passed all 744 unit tests in 17.71s, and returned fast structured JSON without API keys for GitHub (538-1484ms), Bilibili hot/search/read (564-888ms), Xueqiu quotes/search (279-332ms via Tencent), Exa web search (968ms), and XiaoHongShu public-web fallback (1007ms). However, setup failed on Ubuntu 24.04 system Python without ensurepip/python3-venv and took 313.9s (~5m14s) after switching to uv-managed Python 3.12.16, while unadded browser-backed channels (reddit, twitter) silently triggered a pip install of cloakbrowser during ordinary queries and timed out at 60s.

### Highlights
- 744/744 unit tests passed in 17.71s with consistent schema_version=1 JSON output and built-in UPSTREAM_BROKEN circuit breaker (94ms fast-fail on repeated YouTube calls).
- Zero-key public reads worked out of the box across GitHub (538-1484ms, full 12,140-char README and URL auto-routing), Bilibili hot/search/read (564-888ms), Xueqiu quotes/search (279-332ms), and Exa web search (968ms).
- Clean login boundary handling on Bilibili subtitles (returned NEED_LOGIN in 649ms with QR login guidance rather than crashing or attempting automated login).

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| pytest unit test suite | not specified | 744 passed in 17.71s | Editable [dev] install on Python 3.12.3 |
| Initial setup duration (5/5 default channels) | one-command local install | 313.9s (5m14s); 399 MB tools + 130 MB cache | After switching to uv-managed Python 3.12.16; installs imageio-ffmpeg 0.8.2 and bili-cli 0.6.2 via pip |
| GitHub search / read / URL auto-route | zero API fees | 538ms / 1484ms / 835ms (ok=true, github-api) | Returned 3 search items and full 12,140-char README without gh CLI |
| Bilibili hot / search / read / subtitle (no login) | search & info without login; subtitles need QR login | 703ms / 888ms / 564ms (ok=true, bili-cli); subtitle 649ms (NEED_LOGIN) | Matches README claim cleanly |
| Xueqiu quote AAPL / SH600519 / search | quotes without login | 283ms / 279ms / 332ms (ok=true, tencent) | Worked even without running agent-reach add xueqiu |
| Web search (Exa) & XiaoHongShu public-web fallback | zero API fees web search and public fallback | 968ms (exa, 3 items) / 1007ms (public-web/exa, 2 items) | XiaoHongShu fallback flagged completeness_verified=false and returned loosely matched off-topic notes for query 'python' |
| Unadded reddit / twitter CLI calls | ordinary queries never change dependencies; public-web first | TIMEOUT at 60s (created .agent-reach/tools/cloakbrowser) | Call chain silently invokes tools.ensure('cloakbrowser') via pip install inside worker thread |

### Self-Healing Fixes
- Container lacked uv, git, and pip3: Installed uv 0.14.0 into user-space /work[REDACTED_PATH]/bin and downloaded the GitHub main.tar.gz source archive via curl -> Resolved; editable [dev] install completed in 59.6s
- agent-reach setup failed on youtube (ffmpeg:venv) and bilibili (bili-cli:venv) because system Python 3.12.3 lacked ensurepip, leaving partial skeleton venvs that failed with 'No module named pip' on rerun: Installed uv-managed standalone CPython 3.12.16 (with ensurepip), removed the broken skeleton tool venvs, recreated /work/venv, and reran agent-reach setup -> Resolved; all 5/5 default channels reported ok=true (ffmpeg 0.8.2 and bili-cli 0.6.2 installed)

### Setup Caveats & Gotchas
- PyPI name collision: docs/install.md warns the PyPI package named 'agent-reach' is unrelated; install only from the GitHub release zip or source.
- agent_reach/runtime/tools.py:332 runs [sys.executable, '-m', 'venv', ...] instead of uv; on Ubuntu 24.04 without python3.12-venv/ensurepip, setup fails and leaves broken skeleton venvs that crash reruns with 'No module named pip' until manually deleted.
- First-time setup takes ~5m14s and ~529 MB (.agent-reach + cache) because pip installs imageio-ffmpeg 0.8.2 and bilibili-cli 0.6.2 in separate private venvs.
- Despite SKILL_en.md stating ordinary queries never change dependencies, unadded browser-backed channels (reddit subreddit/search, twitter search) silently triggered cloakbrowser pip installation via browser.ensure_running() and timed out at 60s.
- In this sandbox's direct outbound network, v2ex, youtube (yt-dlp), and r.jina.ai failed with Network is unreachable or Connection reset by peer (confirmed via curl), so V2EX and YouTube live reads could not be verified end-to-end.
- XiaoHongShu unadded public-web fallback via Exa returned 2 unrelated notes for query 'python' (flagged completeness_verified=false).
