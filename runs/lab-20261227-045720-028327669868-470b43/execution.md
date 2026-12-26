# Execution Log: `browser-use/browser-use` (v1.0.12)

Run ID: `lab-20261227-045720-028327669868-470b43`  
Node: `ubuntu_rtx5060` (disposable container using `local/claude-tokyo:ubuntu24`, CPU-only)  
Container flags: `--rm`, run label, fixed name, all capabilities dropped, `no-new-privileges`, PID limit 256, memory 16g, CPUs 8, `/work` bind mount. Telemetry and automatic login prompts were disabled inside the container. Feedback/issue-reporting helpers were never invoked.

---

## 1. Environment Probe & Host Adaptation

Verified repository metadata via GitHub API:
- Repository: `browser-use/browser-use`, primary language `Python`, license `MIT`, stars `124425`, latest release tag `1.0.12` (published `2026-12-08T21:30:45Z`).
- Remote container baseline (`local/claude-tokyo:ubuntu24`): Ubuntu 24.04.5 LTS, Python `3.12.3` with `venv`, Google Chrome `157.0.8103.78` at `/usr/bin/google-chrome`, `curl`, running as non-root `uid=1000(claude)`. `pip`, `uv`, and `git` were not pre-installed.
- Self-healing: SSH connections on the macOS host required disabling the SSH agent forwarding lookup to avoid `agent refused operation` / `Too many authentication failures`.

---

## 2. Bootstrap, Source Fetch & Package Install

Installed standalone `uv` into `/work/.local/bin`, downloaded the `1.0.12` release archive into `/work/repo`, created `/work/.venv`, and installed `browser-use==1.0.12` alongside `pytest`, `pytest-asyncio`, and `pytest-timeout`.

```text
uv 0.14.0 (x86_64-unknown-linux-gnu)
uv_install_s=5.08
tarball_fetch_s=2.23
Using CPython 3.12.3 interpreter at: /usr/bin/python3.12
Resolved 67 packages in 40.43s
Prepared 67 packages in 10.33s
Installed 67 packages in 40ms
pip_install_s=50.90
```

Installed core package versions and disk footprint:

```text
browser-use 1.0.12 (browser-harness 0.1.16)
browser-use==1.0.12
browser-harness==0.1.16
pydantic-ai-slim==2.66.0
pydantic==2.14.3
google-genai==2.34.0
genai-prices==0.2.1
openai==3.76.1
anthropic==2.25.0
mcp==2.3.0
pillow==13.0.0
cdp-use==1.4.5
websockets==15.0.1
fetch-use==0.4.0
Google Chrome 157.0.8103.78
142M    /work/.venv
3.5M    /work/repo
38M     /work/.local/bin/uv
```

Notable dependency drift observed: the pinned PyPI `1.0.12` release depends on `pydantic-ai-slim==2.66.0` and `genai-prices==0.2.1`, whereas the repo's `main` branch `pyproject.toml` has already bumped `pydantic-ai-slim` to `2.80.0` (commented as fixing two CVEs) and `genai-prices` to `0.2.4`.

---

## 3. CLI, Default UX & MCP Server Surface

Commands executed inside the disposable container using `/work/.venv/bin`:

### 3.1 Telemetry Status & Doctor
```text
$ browser-use telemetry status
{
  "enabled": false,
  "disabled_by_env": true,
  "disabled_by_config": false,
  "install_id": null,
  "config_path": "/work/.cache/bh-config/telemetry.json"
}
exit=0

$ browser-use --doctor
browser-use 1.0.12 (browser-harness 0.1.16), Python 3.12.3
  local browser   /usr/bin/google-chrome-stable
  Chrome running  no (Browser('chrome') needs it; the CLI then runs its own Chromium)
  daemon          stopped (the next call starts it)
  cloud key       none: browser-use login (Browser() and the bu-* models need it)
exit=0
```

### 3.2 Default `Agent()` Without Cloud Key
```python
from browser_use import Agent
Agent("Check page title").run_sync()
```
Result:
```text
EXCEPTION_TYPE=MissingAPIKeyError
EXCEPTION_MSG=The default model (bu-4.0) needs a Browser Use API key. Sign in once: `browser-use login` (over SSH or in a container: `browser-use login --device-code`).
...
No key: Agent(task, llm=ChatOpenAI(...), browser=Browser('chromium')) runs your own model on a local browser.
```

### 3.3 MCP Stdio Server (`browser-use --cli-mcp`)
Sent JSON-RPC `initialize`, `notifications/initialized`, and `tools/list` over stdio:
```text
mcp_handshake_ms=611.6
initialize_serverInfo= {"name": "browser-use", "version": "1.0.12"}
protocolVersion= 2024-11-05
tools_count= 4
  - browser_exec: Execute Python in the browser-use session...
  - browser_screenshot: Capture the current page and return it as an image...
  - browser_login: Sign in to Browser Use Cloud for cloud browsers...
  - browser_feedback: When your Browser Use integration runs, or fails, send the Browser Use team one feedback message...
```

---

## 4. Real-Chrome End-to-End Verification (`e2e_verify.py`)

Executed `/work/e2e_verify.py` against real local headless Google Chrome `157.0.8103.78` (`Browser('chromium', headless=True)`), a benign local HTML/JS web application on `localhost`, and a self-contained deterministic OpenAI-compatible `/v1/chat/completions` server on `localhost` inside the container (zero external API keys).

Tests covered:
1. Cold browser start, temp profile creation/removal, and zero-leak cleanup.
2. Multi-step interactive workflow: navigate catalog, filter table (`Cluster` -> 1 visible row), capture screenshot `01_initial_page.png`, locate `#open-booking` via `Accessibility.getFullAXTree` + `DOM.getBoxModel`, click via `click_at_xy`, fill `#full-name` / `#email`, update native `<select id="plan">` to `pro` with bubbling `input`/`change` events, type secret `promo_code` via `type_secret`, submit form, capture screenshot `02_form_submitted.png`, combine Turn 1 REPL variable (`initial_title`) with Turn 2 DOM extraction, and return typed Pydantic `structured_output` via `finish_from_repl`.
3. Public website navigation and JS-rendered extraction on `https://example.com`.
4. `allowed_domains=['localhost']` enforcement against `https://example.com`.
5. `keep_alive=True` REPL variable and open-tab persistence across two consecutive `agent.run()` calls with `agent.add_new_task(...)`.

Observed JSON report (`exit=0`):
```json
{
  "cold_start_cleanup": {
    "cold_start_ms": 665.6,
    "tmp_exists_running": true,
    "tmp_exists_after_stop": false,
    "leaked_procs_after_stop": 0
  },
  "local_interactive_e2e": {
    "wall_ms": 1562.1,
    "is_done": true,
    "steps": 3,
    "openai_requests_count": 3,
    "structured_output": {
      "initial_title": "Lab Portal - Service Catalog",
      "confirmation_code": "CONF-2026-8841",
      "name": "Alice Reviewer",
      "email": "[REDACTED_EMAIL]",
      "plan": "pro",
      "promo_applied": "yes",
      "promo_in_dom_match": "<secret:promo_code>",
      "total": "$39/mo",
      "plan_change_events": 1,
      "row_count_after_filter": 1
    },
    "secret_redacted_in_final": true,
    "secret_redacted_in_messages": true,
    "secret_applied_in_dom": true,
    "repl_persistence_ok": true,
    "plan_change_events": 1,
    "row_count_after_filter": 1,
    "shot1_bytes": 30063,
    "shot2_bytes": 41241,
    "leaked_procs_after_run": 0
  },
  "public_example_dot_com": {
    "wall_ms": 1581.1,
    "is_done": true,
    "steps": 2,
    "extracted": {
      "title": "Example Domain",
      "h1": "",
      "href": "https://iana.org/help/example-domains",
      "url": "https://example.com/"
    },
    "matches_example_domain": false
  },
  "domain_restriction": {
    "blocked": true,
    "message": "PermissionError: blocked: example.com is not in allowed_domains (localhost)"
  },
  "keep_alive_follow_up": {
    "first_result": "40",
    "second_result": "42|Lab Portal - Service Catalog",
    "persisted_repl_and_tab": true,
    "leaked_procs_after_stop": 0
  },
  "peak_rss_mb": 155.77
}
```

Verification of `example.com` markup via `curl`:
- The live `https://example.com` page currently contains `<title>Example Domain</title>`, a `<p>` paragraph, and `<script src=/s.js></script>` with no `<h1>` element. Browser Use correctly executed the page script and extracted the dynamically injected link `https://iana.org/help/example-domains`.

### Screenshots Visually Inspected
- `/tmp/xrl-lab-20261227-045720-028327669868-470b43/out/screenshots/01_initial_page.png` (29 KB): Catalog page filtered to `Cluster`, displaying 1 row (`Browser Cluster | Pro | $49/mo`) and the `Open Booking Form` button.
- `/tmp/xrl-lab-20261227-045720-028327669868-470b43/out/screenshots/02_form_submitted.png` (40 KB): Filled booking form (`Alice Reviewer`, `[REDACTED_EMAIL]`, `Pro ($49/mo)`, masked password dots) and green confirmation receipt (`CONF-2026-8841`, `Promo Applied: yes`, `Total: $39/mo`).

---

## 5. Official Repository Pytest Suite (`tests/ci`)

### First Attempt (Collection Failure)
Running `pytest tests/ci -q --timeout=120` directly failed collection with 2 errors:
- `tests/ci/test_domains.py`: `ModuleNotFoundError: No module named 'tests'` (fix: invoke via `python -m pytest`).
- `tests/ci/test_workflows.py`: `ModuleNotFoundError: No module named 'yaml'` (fix: install `pyyaml==6.0.3` dev dependency).

### Second Attempt (Full Suite via `python -m pytest`)
Installed `pyyaml==6.0.3` and ran `/work/.venv/bin/python -m pytest tests/ci -q --timeout=120`:
```text
76 failed, 1067 passed, 4 skipped, 3 warnings in 797.75s ([REDACTED_IP])
pytest_exit=1
```

Failure breakdown from the log:
- `REPL worker failed to start`: 32 occurrences
- `tab-crashed`: 30 occurrences
- `can't start new thread`: 14 occurrences
- `Resource temporarily unavailable`: 14 occurrences
- `pthread_create`: 12 occurrences
- Duplicate-log assertions (likely handler duplication within one long pytest session): `test_compat.py::test_0x_tuning_knobs_warn_and_construct`, `test_compaction.py::test_summarizer_failure_keeps_the_history_and_is_tried_again`, `test_loop.py::test_a_model_request_deadline_is_logged_in_tenths_of_a_second`.
- Single retry mismatch: `test_loop.py::test_a_response_cut_off_mid_way_is_retried_once[anthropic]` returned `error` after 1 request (`ModelConnectionError`).

### Root-Cause Check (Isolated Files & Thread Measurement)
Checked `/dev/shm` size (`64M`) and re-ran three failing files individually inside a fresh container (keeping the 256-PID limit):
- `test_ultrafast.py`: `13 failed, 9 passed in 6.72s` (`BlockingIOError: [Errno 11] Resource temporarily unavailable` / `REPL worker exited`)
- `test_domains.py`: `8 failed, 31 passed in 14.20s` (Chrome C++ fatal error: `Check failed: !thread_handle_.is_null()` -> `tab-crashed`)
- `test_telemetry.py`: `13 failed, 209 passed, 7 warnings, 1 error in 63.06s` (`BlockingIOError` / `can't start new thread`)

Measured total container threads with one idle headless Google Chrome `157.0.8103.78` instance on `about:blank`:
```text
threads_with_1_chrome=182
chrome_threads_count=29
```
A single idle browser session consumes 182 of the 256 allowed container threads/PIDs (74 threads of headroom), explaining the thread-exhaustion and tab-crash failures under the hardened 256-PID container limit.

---

## 6. Cleanup

Removed `/tmp/xrl-lab-20261227-045720-028327669868-470b43` on the remote host and confirmed zero containers remained with the run label.
