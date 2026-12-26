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
