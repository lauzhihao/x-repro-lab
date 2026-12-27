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
