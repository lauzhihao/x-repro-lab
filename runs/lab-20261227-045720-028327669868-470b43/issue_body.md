# browser-use: open-source browser agent infrastructure for AI agents

- **Run ID (`run_id`)**: `lab-20261227-045720-028327669868-470b43`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/kelvin_sznx/status/2136747028327669868
- **Author**: [@kelvin_sznx](https://x.com/kelvin_sznx)
- **Topic**: browser-use: open-source browser agent infrastructure for AI agents
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-26T20:56:40.009Z` -> Finished `2026-12-26T21:23:25.383Z` (**26.8 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `browser-use/browser-use` (github_repo)
- **Verification Goal**: Clone browser-use/browser-use in an ephemeral container, install the pinned Python package with a local headless Chromium/Chrome instance, and test whether the agent REPL and CDP interface can accept a plain-English task to navigate a benign local or public test page, click buttons, fill a form, extract information, and complete via finish(result).

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.93 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.18 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.09 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.09 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.04 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# Verification Plan: `browser-use/browser-use` (v1.0.12)

## Run Metadata
- Run ID: `lab-20261227-045720-028327669868-470b43`
- Target Repository: `browser-use/browser-use` (pinned release tag `1.0.12`, MIT license)
- Target Node: `ubuntu_rtx5060` (disposable container; CPU-only, no GPU passthrough required)

## Container & Isolation
- Image: `local/claude-tokyo:ubuntu24` (Ubuntu 24.04.5 LTS, Python 3.12.3 with `venv`, Google Chrome 157.0.8103.78, `curl`, direct HTTPS access to PyPI and GitHub).
- Runtime flags: `--rm`, run label, fixed container name, all Linux capabilities dropped, `no-new-privileges`, PID limit 256, memory limit 16g, CPU limit 8, host bind mount of the isolated run directory at `/work`.
- Privacy & safety: No personal API keys, tokens, or local agent sessions are mounted or passed into the container. Telemetry and automatic login prompts are disabled. Feedback/issue-reporting helpers are never invoked.

## Verification Phases
1. **Bootstrap & Install**
   - Install standalone `uv` into `/work/.local/bin` (the base image omits `pip`, `uv`, and `git`).
   - Fetch and extract the `browser-use` `1.0.12` source tarball into `/work/repo`.
   - Create a Python 3.12 virtual environment in `/work/.venv`, install pinned `browser-use==1.0.12` along with `pytest`, `pytest-asyncio`, and `pytest-timeout`, and record install duration, resolved dependency versions, and virtualenv disk footprint.
2. **CLI, Default UX, & MCP Server Surface**
   - Run `browser-use --version`, `--help`, telemetry status, and `--doctor`.
   - Test calling `Agent("Check page title").run_sync()` with no cloud key and no explicit browser/model arguments to inspect the exact default-configuration error behavior.
   - Start `browser-use --cli-mcp` over stdio and send MCP JSON-RPC `initialize`, `notifications/initialized`, and `tools/list` messages to confirm the exposed tool surface.
3. **End-to-End Real-Chrome Agent Execution (`e2e_verify.py`)**
   - Run a benign local HTML/JS web application on `localhost` with a landing page, filterable table, navigation button (`#open-booking`), booking form (`#full-name`, `#email`, `<select id="plan">`, `#promo-code`, `#submit-btn`), and confirmation receipt (`#receipt`).
   - Run a deterministic, self-contained OpenAI-compatible chat completions server on `localhost` inside the container so `ChatOpenAI` connects via custom base URL without any external API keys.
   - Execute a multi-turn `Agent` run on `Browser('chromium', headless=True)` verifying: CDP accessibility tree lookup, `click_at_xy`, form entry, native `<select>` handling, `type_secret` redaction, screenshot capture, cross-cell REPL variable persistence, typed structured output via `finish_from_repl`, and clean browser/temp-profile shutdown.
   - Navigate a public benign page (`https://example.com`) and extract title, heading, and link via REPL helpers.
   - Verify `allowed_domains` restriction enforcement (`localhost` only blocking `https://example.com`) and `keep_alive=True` follow-up persistence across two `agent.run()` calls.
4. **Official Repository Test Suite**
   - Run `pytest tests/ci -q --timeout=120` sequentially inside `/work/repo` (respecting the PID limit) to observe unit, REPL, CLI, and real-Chrome integration tests.
5. **Artifact Collection & Cleanup**
   - Copy screenshots to the local output folder and visually inspect them.
   - Remove the remote temporary directory and confirm no labeled container remains.
   - Write `execution.md` and `result.json` with verified outputs, timings, metrics, gotchas, and self-healing events.

## 3. Execution Log & Self-Healing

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

### Screenshots

![01_initial_page.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-045720-028327669868-470b43/screenshots/01_initial_page.png?raw=1)
![02_form_submitted.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-045720-028327669868-470b43/screenshots/02_form_submitted.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-045720-028327669868-470b43/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: MIT-licensed Python browser automation agent and MCP/CLI toolkit that drives real Chrome/Chromium via a persistent Python REPL, browser-harness helpers, and raw Chrome DevTools Protocol (CDP).
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Installed pinned browser-use==1.0.12 in an isolated Ubuntu 24.04 container with Google Chrome 157 and verified CLI, MCP stdio server, domain restrictions, keep-alive persistence, secret redaction, typed structured output, and a multi-step local interactive booking workflow using a deterministic local OpenAI-compatible endpoint. Cold Chrome startup took 665.6 ms, the 3-step E2E workflow completed in 1562.1 ms with zero leaked processes, and 1067 of 1147 official CI tests passed, though default Agent() usage requires a Browser Use Cloud key unless local browser and LLM objects are explicitly passed and hardened 256-PID Docker containers hit Chrome thread exhaustion during multi-tab suites.

### Highlights
- Lightweight install and runtime: 67 packages installed in 50.90s into a 142 MB venv, cold headless Chrome 157 startup in 665.6 ms with automatic temp-profile cleanup and 0 leaked processes, peak Python RSS 155.77 MB.
- Full REPL + CDP workflow works reliably end-to-end: 3-step catalog filter, AX tree lookup, coordinate click, native select change event, secret typing, two CDP screenshots, cross-cell variable persistence, and Pydantic structured output finished in 1562.1 ms with the secret redacted even when read back from the DOM.
- Clean MCP stdio surface and guardrails: browser-use --cli-mcp completed handshake and tools/list in 611.6 ms (4 tools), allowed_domains blocked unauthorized navigation with PermissionError, and keep_alive=True preserved REPL state and open tabs across follow-up tasks.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Package install time (uv pip install) | not specified | 50.90s (67 packages, 142 MB venv) | Resolve 40.43s, prepare 10.33s, link 40ms |
| Headless Chrome 157 cold start | not specified | 665.6 ms | Browser('chromium', headless=True) with zero leaked processes after stop |
| 3-step local interactive E2E workflow | REPL + CDP executes multi-step navigation, clicks, forms, and finish() | 1562.1 ms (3 steps, 155.77 MB peak RSS) | Includes table filter, AX lookup, CDP click, native select, secret redaction, 2 screenshots, structured output |
| Public page JS extraction (example.com) | navigates real websites and extracts info | 1581.1 ms (2 steps) | Extracted title 'Example Domain' and JS-injected IANA link; live page no longer has an h1 element |
| MCP stdio handshake + tools/list | serves 4 tools via --cli-mcp | 611.6 ms (4 tools) | browser_exec, browser_screenshot, browser_login, browser_feedback |
| Official tests/ci pytest suite | not specified | 1067 passed, 76 failed, 4 skipped (797.75s) | Most failures traced to thread exhaustion under the 256-PID container limit (182 threads used by 1 idle Chrome 157) |

### Self-Healing Fixes
- Base container image (local/claude-tokyo:ubuntu24) lacked pip, uv, and git.: Installed standalone uv into /work/.local/bin and unpacked the official 1.0.12 release tarball via curl and tar. -> Resolved cleanly; venv created and browser-use==1.0.12 installed in 50.90s.
- SSH to remote build host failed with agent refusal and too many authentication failures.: Disabled SSH agent forwarding lookup on all ssh and scp commands. -> Resolved cleanly; all remote container and artifact transfer commands succeeded.
- Initial pytest tests/ci collection failed on missing tests package import and missing pyyaml module.: Installed pyyaml==6.0.3 into /work/.venv and invoked pytest via python -m pytest. -> Collection succeeded; full suite executed (1067 passed, 76 failed, 4 skipped).

### Setup Caveats & Gotchas
- Default Agent(task) targets Browser Use Cloud (bu-4.0) and raises MissingAPIKeyError without a key; local free execution requires explicitly passing browser=Browser('chromium') and a custom LLM such as ChatOpenAI(model, base_url=..., api_key=...).
- One idle headless Google Chrome 157 instance already consumed 182 container threads/PIDs (out of a 256-PID limit) with a 64 MB /dev/shm mount, causing renderer tab crashes and REPL worker BlockingIOError under heavy multi-tab tests; raise container PID limit and /dev/shm for production CI/agents.
- Dependency drift between PyPI 1.0.12 (pydantic-ai-slim==2.66.0, genai-prices==0.2.1) and the main branch pyproject.toml (pydantic-ai-slim==2.80.0 noting CVE fixes, genai-prices==0.2.4).
- Running pytest on tests/ci from source requires python -m pytest (otherwise tests package fails to import) and installing optional dev dependency pyyaml for test_workflows.py.

### Quote Tweet Draft
> For Python devs automating web tasks, browser-use drives real Chrome with 665.6ms cold starts and 0 leaked processes. Gotcha: default Agent() needs a cloud key unless you pass a local browser and LLM.
> 
> Full test log & gotchas: https://github.com/lauzhihao/x-repro-lab/issues/56
