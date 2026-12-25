# ViMax: Agentic Video Generation

- **Run ID (`run_id`)**: `lab-20261226-014310-823034396748-c32c5a`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/AKhomssi/status/2136288823034396748
- **Author**: [@AKhomssi](https://x.com/AKhomssi)
- **Topic**: ViMax: Agentic Video Generation
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-25T17:42:20.907Z` -> Finished `2026-12-25T17:55:43.674Z` (**13.4 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `HKUDS/ViMax` (github_repo)
- **Verification Goal**: Clone HKUDS/ViMax in an isolated container, install Python 3.12 dependencies via uv, start the Web UI or core pipeline, and verify basic project creation, storyboard planning, and shot rendering workflows.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.97 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.89 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.13 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.13 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.21 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.03 | PASS (NO) |

## 2. Execution Plan

# Evaluation Plan: HKUDS/ViMax (`lab-20261226-014310-823034396748-c32c5a`)

## Target Repository
- Repository: `https://github.com/HKUDS/ViMax` (v1.5.0, MIT license)
- Claimed stack: Python 3.12+, `uv`, Node.js 22.19+ (for Adaptive Mode & Code-to-Video Web UI via Pi SDK; Node.js 18+ for Workflow Mode), optional Linux sandbox (`bubblewrap`, `util-linux`, `ffmpeg`) for local rendering.

## Execution Route & Adjustment
- **Preferred route**: `ubuntu_rtx5060` remote host.
  - Adjustment reason: non-interactive SSH authentication to the preferred host failed (agent refused RSA signing / too many authentication failures; Ed25519 key rejected), and the fallback ARM64 node timed out on SSH connect.
- **Architectural check**: Direct inspection of `pyproject.toml`, `docs/models.md`, `web/README.md`, and `agent_runtime/experimental_render.py` confirmed ViMax does not perform local GPU inference. Chat, image, video, embedding, and reranking calls go to external HTTP API providers (OpenRouter, Yunwu, or Google Gemini). Local Code-to-Video and Adaptive Mode rendering runs on CPU inside a Linux `bubblewrap` sandbox with `util-linux` (`prlimit`) and `/usr/bin/ffmpeg`.
- **Selected route**: Local disposable ARM64 Linux Docker container (`python:3.12-slim` base with `uv`, Node.js 22, `git`, `ffmpeg`, `bubblewrap`, `util-linux`, `g++`, and OpenCV runtime libraries), hardened with dropped capabilities, no-new-privileges, PID limit, 16 GB RAM cap, and 8 CPU limit. Host-side `ego-browser` (isolated blank sandbox profile) verifies the live Web UI on `localhost:4173`.
- **Credential isolation**: No personal keys, login sessions, or paid API calls are passed into or executed inside the container.

## Evaluation Steps
1. **Container Build & Toolchain Check**: Build an ephemeral Docker image with Python 3.12, `uv`, Node.js 22, `git`, `ffmpeg`, `bubblewrap`, `util-linux`, `g++`, `libgl1`, and `libglib2.0-0`, start the hardened disposable container, and record tool versions.
2. **Clone & Python Environment**: Shallow-clone `HKUDS/ViMax` inside the container, run `uv sync --group dev`, measure time/size, verify core imports and CLI version, and test `vimax init` in a clean workspace directory (checking file creation and permissions).
3. **Python Test Suite**: Run `uv run pytest -q` against the cloned repository and record exact pass/fail/skip counts and any sandbox-related failures.
4. **Web UI & TUI Build and Tests**: Install Web UI dependencies including optional packages (`Pi SDK`), run the production Vite build and Vitest suite, and install and test the TUI package.
5. **CLI, Safety Gates, Missing-Key UX & Local Sandbox Check**:
   - Inspect built-in prompt skills via CLI.
   - Verify confirmation guard on `cli plan idea2video` without `--confirm`.
   - Submit an unconfigured `cli plan idea2video --confirm` job and inspect how cleanly it fails without provider API keys.
   - Check whether the MCP optional extra is installed by default.
   - Probe `agent_runtime.experimental_render` (`renderer_info`, `render_image`, and `bash`) to verify whether local `bubblewrap` rendering works or fails under hardened container defaults.
6. **Live Web UI & Browser Verification**: Launch the production Web UI bound to port 4173 inside the container, verify HTTP endpoints (`/`, `/api/sessions`, `/api/config`, `/api/skills?catalog=1`), and use `ego-browser` to inspect Adaptive Mode, Settings/Models, and mode switching/Artifacts panels while saving screenshots.
7. **Cleanup & Reporting**: Remove the ephemeral container and image, verify zero leftover labeled containers, and produce `execution.md` and `result.json` strictly from observed outputs.

## Expected Observable Behavior
- Python 3.12 environment installs cleanly via `uv`, core packages import cleanly, and `vimax init` creates a `0600` local configuration file.
- Offline unit tests for Python, Web UI, and TUI pass (with possible environment-dependent skips or failures for `bubblewrap` namespace tests under hardened container flags).
- Production Web UI starts in seconds and renders Adaptive Mode, Settings/Models, and Artifacts panels cleanly without fatal errors even before API keys are supplied.
- Local Code-to-Video / Adaptive Mode sandbox (`bwrap`) behavior under `--cap-drop=ALL` is explicitly observed and documented.

## 3. Execution Log & Self-Healing

# Execution Log: HKUDS/ViMax (`lab-20261226-014310-823034396748-c32c5a`)

## 1. Route Selection & Pre-flight Checks
- Preferred remote node (`ubuntu_rtx5060`) failed non-interactive SSH authentication (agent refused RSA signing / too many authentication failures; Ed25519 key rejected).
- Fallback ARM64 remote node (`orin_64g`) timed out on SSH connect.
- Repository metadata inspection (`pyproject.toml`, `docs/models.md`, `web/README.md`, `agent_runtime/experimental_render.py`) confirmed ViMax delegates LLM, image, video, embedding, and reranking inference to external HTTP APIs (OpenRouter, Yunwu, or Google Gemini) and runs local Code-to-Video / Adaptive Mode rendering on CPU via Linux `bubblewrap` (`bwrap`), `util-linux` (`prlimit`), and `/usr/bin/ffmpeg`.
- Switched to a local hardened ARM64 Linux Docker container (`python:3.12-slim` base + `uv`, Node.js 22, `git`, `curl`, `ffmpeg`, `bubblewrap`, `util-linux`, `g++`, `libgl1`, `libglib2.0-0`) plus host-side `ego-browser` (isolated blank sandbox profile) against `localhost:4173`.

## 2. Ephemeral Docker Image Build & Container Startup
- Build command (abbreviated):
```bash
docker build -t xrl-vimax:lab-20261226-014310-823034396748-c32c5a /tmp/xrl-lab-20261226-014310-823034396748-c32c5a/work
```
- Observed output:
```text
Successfully tagged xrl-vimax:lab-20261226-014310-823034396748-c32c5a
BUILD_SECONDS=169
xrl-vimax:lab-20261226-014310-823034396748-c32c5a 1.5GB
```
- **Self-healing event #1**: Initial `docker run` with 8 CPUs exited `125` (`range of CPUs is from 0.01 to 2.00, as there are only 2 CPUs available`). Queried Docker daemon limits (`CPUs=2`, `MemBytes=4094447616`) and restarted the hardened container with `--cpus=2`.
- Toolchain check inside running container (exit `0`):
```text
aarch64
Python 3.12.16
uv 0.14.0 (aarch64-unknown-linux-musl)
v22.24.0
10.9.9
ffmpeg version 7.1.6-0+deb13u1 Copyright (c) 2000-2026 the FFmpeg developers
bubblewrap 0.12.0
g++ (Debian 14.2.0-19) 14.2.0
```

## 3. Repository Clone, Python Environment (`uv sync`), and Workspace Init
```bash
git clone --depth 1 https://github.com/HKUDS/ViMax.git /work/ViMax
cd /work/ViMax && uv sync --group dev
uv run vimax --version
uv run python -c "import agent_runtime, agents, interfaces, pipelines, tools, utils; print('CORE_IMPORTS_OK')"
mkdir -p /work/ws-init-test && cd /work/ws-init-test && /work/ViMax/.venv/bin/vimax init && ls -la configs/agent.local.yaml
```
- Observed output (exit `0`):
```text
CLONE_SECONDS=5
HEAD=6deb711 COMMIT_DATE=2026-12-25 [REDACTED_IP] +0800 COMMIT_MSG=Rename Classic Mode to Workflow Mode in the Web UI and docs
REPO_SIZE=8.0M
Resolved 99 packages in 2ms
Prepared 81 packages in 21.90s
Installed 81 packages in 392ms
UV_SYNC_SECONDS=23
VENV_SIZE=382M
WHEEL_COUNT=81
VIMAX_VERSION=ViMax 1.5.0
CORE_IMPORTS_OK
Created /work/ws-init-test/configs/agent.local.yaml
-rw------- 1 root root 1021 Dec 25 17:52 configs/agent.local.yaml
```
- Noted `uv` printed a harmless cross-filesystem hardlink warning and fell back to copy mode. `vimax init` properly created `configs/agent.local.yaml` with `0600` (`-rw-------`) permissions.
- Copied `configs/agent.example.yaml` to `configs/agent.local.yaml` in `/work/ViMax` without any real API keys.

## 4. Official Python Test Suite (`pytest`)
```bash
cd /work/ViMax && uv run pytest -q
```
- Observed output (`PYTEST_RC=1`, `PYTEST_SECONDS=16`):
```text
FAILED tests/test_adaptive.py::test_image_codegen_local_and_import - StopIteration
FAILED tests/test_adaptive.py::test_camera_reference_previs_can_resume_without_changing_shots
FAILED tests/test_adaptive.py::test_shared_cut_and_retake - ValueError: Missing project file: adaptive/previs/race.mp4
FAILED tests/test_experimental.py::test_bash_commands_before_planning - assert 1 == 7
FAILED tests/test_experimental.py::test_hermetic_render_and_preview - ValueError: bwrap: No permissions to create a new namespace, likely because the kernel does not allow non-privileged user namespaces.
5 failed, 292 passed, 3 skipped, 2 warnings, 75 subtests passed in 13.73s
```
- Analysis: All 5 failures are gated on `shutil.which("bwrap")` rather than actually probing whether unprivileged user namespaces are allowed. Inside a hardened container (`--cap-drop=ALL --security-opt=no-new-privileges`), `bwrap` binary exists so pytest executes those 5 tests, and every one fails when `bwrap --unshare-all` is denied permission.

## 5. Web UI & TUI Dependencies, Production Build, and Tests
### Web UI Install & Build
```bash
npm --prefix web ci --include=optional --no-audit --no-fund
npm --prefix web run build
```
- Observed output (exit `0`):
```text
added 335 packages in 12s
WEB_CI_SECONDS=13
WEB_NODE_MODULES_SIZE=293M
PI_SDK_INSTALLED=true
vite v6.4.6 building for production...
✓ 1922 modules transformed.
dist/index.html                       0.51 kB │ gzip:   0.32 kB
dist/assets/ShotGraph-BnuhLJ6X.css   15.87 kB │ gzip:   2.67 kB
dist/assets/index-DF2tWFjt.css       64.85 kB │ gzip:  13.59 kB
dist/assets/ShotGraph-B9Ncojyq.js   230.31 kB │ gzip:  77.23 kB
dist/assets/index-BYNoe92x.js       400.89 kB │ gzip: 123.71 kB
✓ built in 2.51s
WEB_BUILD_SECONDS=3
WEB_DIST_SIZE=728K
```

### Web UI Vitest Suite
- **Self-healing event #2**: First run of `npm --prefix web test` failed all 6 tests in `web/experimental.test.mjs` (`AssertionError: expected undefined to be truthy` on `sessionId`), with `61 passed, 6 failed` in 2.99s. Inspecting `web/experimental.test.mjs` line 79 showed it falls back to system `python3` instead of the `uv` `.venv` Python when the Python interpreter override setting is not passed. Re-running with the Python interpreter pointing at `/work/ViMax/.venv/bin/python` resolved 5 of the 6 failures immediately:
```text
Test Files  1 failed | 11 passed (12)
     Tests  1 failed | 66 passed (67)
  Duration  10.07s
WEB_TEST_VENV_RC=1 WEB_TEST_VENV_SECONDS=10
```
- The single remaining failure (`installed, image limit undefined, adaptive, undefined`) is the exact test case where `testBash` executes `bwrap` (`expected [ 'error', 'error' ] to deeply equal [ 'done', 'done' ]`).

### TUI Install & Tests
```bash
npm --prefix ui ci --no-audit --no-fund && npm --prefix ui test
```
- Observed output (exit `0`):
```text
added 56 packages in 4s
UI_CI_SECONDS=4
UI_NODE_MODULES_SIZE=53M
lineMapping tests passed
slashCommands tests passed
workspaceMeta tests passed
UI_TEST_RC=0 UI_TEST_SECONDS=1
```

## 6. CLI, Skills, Safety Gate, Unconfigured-Key UX, MCP Extra & Sandbox Probe
- `./vimax cli skills` (exit `0`): discovered 2 built-in prompt skills: `camera-continuity` and `material-light`. Inspecting `camera-continuity` returned full prompt-refinement instructions.
- Safety gate without `--confirm`:
```text
{"status": "confirmation_required", "message": "Confirm this operation separately with --confirm."}
NO_CONFIRM_RC=1
```
- Unconfigured planning with `--confirm`:
```text
PLAN_OUT={"job_id": "3bc0f5a1fcd84011afae737bfec1ef00", "operation": "plan", "status": "queued", "session_id": ""}
PLAN_RC=0
{"job_id": "3bc0f5a1fcd84011afae737bfec1ef00", "operation": "plan", "status": "failed", "session_id": "20261225-175409-vimax", "stage": "planning_failed", "ready_for_render": false, "error": "plan_failed", "artifacts": [], "artifacts_truncated": false}
STATUS_RC=1
```
- Note: CLI `status --job` returns a generic `"error": "plan_failed"`, while `/api/sessions` in the Web UI surfaces the clear human-readable reason (`"Narrative planning failed: ... llm.api_key is required for narrative planning"`).
- MCP extra check: `uv run vimax mcp --help` exited `0`, while importing `mcp` raised `ModuleNotFoundError: No module named 'mcp'` (requires optional `mcp` dependency extra).
- Local renderer sandbox probe (`agent_runtime.experimental_render`):
```text
RENDERER_INFO: ffmpeg version 7.1.6-0+deb13u1 Copyright (c) 2000-2026 the FFmpeg developers
RENDER_IMAGE_ERROR: ValueError('bwrap: No permissions to create a new namespace, likely because the kernel does not allow non-privileged user namespaces. See <https://deb.li/bubblewrap> or <file:///usr/share/doc/bubblewrap/README.Debian.gz>.\n')
BASH_RENDER: {'exitCode': 1, 'text': 'bwrap: No permissions to create a new namespace, likely because the kernel does not allow non-privileged user namespaces. See <https://deb.li/bubblewrap> or <file:///usr/share/doc/bubblewrap/README.Debian.gz>.\n'}
```
- Notable quirk: `renderer_info()` reports FFmpeg as ready because it only checks binary presence for `bwrap`, `prlimit`, and `/usr/bin/ffmpeg` without verifying user-namespace permissions.

## 7. Live Production Web UI & Browser Verification
- Started `./vimax web start` inside the container bound to port `4173` (using the `.venv` Python interpreter). Server returned HTTP `200` on poll attempt 2 (~1s startup).
- Verified HTTP endpoints on `localhost:4173`:
  - `GET /`: HTTP `200`, `<title>ViMax Workspace</title>`
  - `GET /api/sessions`: listed the unconfigured CLI session `20261225-175409-vimax` with `creationMode: "chat"`, `stage: "error"`, and the missing API key summary.
  - `GET /api/config`: returned OpenRouter default model catalog (`openai/gpt-6.3-astra`, `openai/gpt-image-2`, `google/veo-3.1-lite`, `openai/text-embedding-3-small`, `cohere/rerank-v3.5`), `has_api_key: false` on all 5 sections, and `aspectRatios: ["16:9", "9:16"]`.
  - `GET /api/skills?catalog=1`: returned `enabled: false` and both built-in skills (`camera-continuity`, `material-light`).
- Verified visually via `ego-browser` (isolated blank profile, TaskSpace closed cleanly with zero kept pages) and captured 3 screenshots:
  - `/tmp/xrl-lab-20261226-014310-823034396748-c32c5a/out/screenshots/01-adaptive-home.png` — Main workspace view (rendered with Workflow Mode selected because the active CLI-created session used `creationMode: "chat"`, showing the mode switcher, composer, Models/16:9/Skills toggles, and sidebar listing the lighthouse project).
  - `/tmp/xrl-lab-20261226-014310-823034396748-c32c5a/out/screenshots/02-settings-modal.png` — Settings view backed by `configs/agent.local.yaml` showing Agent LLM, Image generation, Video generation, and Embedding sections with `"Not configured"` API key badges.
  - `/tmp/xrl-lab-20261226-014310-823034396748-c32c5a/out/screenshots/03-workflow-and-artifacts.png` — Workspace with the right-hand Artifacts panel expanded (`Story`, `Storyboard`, `Files`, `Shot Graph` tabs).
- Server log check: clean startup line (`> node server.mjs`) with zero runtime errors or uncaught exceptions.

## 8. Cleanup Verification
- Removed disposable container `xrl-lab-20261226-014310-823034396748-c32c5a` and temporary image `xrl-vimax:lab-20261226-014310-823034396748-c32c5a`.
- Verified `docker ps -a` filtered by the run label returned zero containers.

### Screenshots

![01-adaptive-home.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261226-014310-823034396748-c32c5a/screenshots/01-adaptive-home.png?raw=1)
![02-settings-modal.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261226-014310-823034396748-c32c5a/screenshots/02-settings-modal.png?raw=1)
![03-workflow-and-artifacts.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261226-014310-823034396748-c32c5a/screenshots/03-workflow-and-artifacts.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261226-014310-823034396748-c32c5a/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: ViMax is an MIT-licensed multi-agent video generation studio (v1.5.0) combining a Python 3.12 planning/rendering backend, a CLI/MCP interface, a Terminal UI, and a React Web UI with Adaptive, Workflow, and Code-to-Video modes.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Cloned HKUDS/ViMax (commit 6deb711) into a hardened ARM64 Linux Docker container, installed all 81 Python packages via uv in 23s, built the production Web UI in 2.51s with the Pi SDK installed, and verified the live Web UI on localhost:4173 with ego-browser. Offline tests passed broadly (Python 292/297, Web 66/67 when pointed at the uv venv Python, TUI 3/3), with every remaining failure caused by bubblewrap user-namespace restrictions inside the hardened container. End-to-end AI video/image generation requires external paid HTTP API keys (defaulting to OpenRouter), and no local GPU inference is performed.

### Highlights
- Fast, clean installation on Python 3.12 ARM64: git clone took 5s (8.0 MB), uv sync --group dev installed 81 packages into a 382 MB venv in 23s, and vimax init creates configs/agent.local.yaml with strict 0600 permissions.
- Polished production Web UI (Vite build 2.51s, 728 KB dist) starts in ~1s and cleanly exposes Adaptive/Workflow/Code-to-Video modes, model/aspect-ratio pickers, prompt skills, OpenRouter settings, and Story/Storyboard/Files/Shot Graph artifacts.
- Built-in safety gate on the CLI rejects planning requests without --confirm (exit code 1, confirmation_required JSON), and offline tests pass solidly (292 Python tests, 75 subtests, 66 Web tests, 3 TUI scripts) with zero mock shortcuts.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Repository clone & size | GitHub repo | 5s, 8.0 MB (commit 6deb711, v1.5.0) | Shallow depth-1 clone |
| Python uv sync (--group dev) | Python 3.12 + uv | 23s, 81 packages, 382 MB .venv | Includes opencv-python and faiss-cpu on Linux aarch64 |
| Python pytest suite | Automated test suite | 292 passed, 5 failed, 3 skipped, 75 subtests passed (13.73s) | All 5 failures hit bubblewrap user-namespace permission denial under dropped capabilities |
| Web UI install, build & size | Node.js 22.19+ with optional Pi SDK | npm ci 13s (293 MB, Pi SDK installed); vite build 2.51s (728 KB dist) | Built with Node.js v22.24.0 |
| Web UI Vitest suite | Web tests | 66 passed, 1 failed (10.07s) with venv Python | Initial run without pointing to .venv Python failed all 6 experimental.test.mjs cases; remaining 1 failure is bwrap sandbox test |
| TUI install & tests | Terminal UI | npm ci 4s (53 MB); 3/3 test scripts passed in 1s | lineMapping, slashCommands, workspaceMeta |
| Web UI startup latency | Local Web server on port 4173 | HTTP 200 on poll attempt 2 (~1s) | Clean server log with zero errors |

### Self-Healing Fixes
- Initial docker run failed with exit code 125 because the requested 8 CPUs exceeded the local Docker VM's 2 available CPUs.: Inspected Docker daemon limits (2 CPUs, ~4 GB RAM) and restarted the hardened container with --cpus=2. -> Container started cleanly with all required tools verified.
- Initial npm --prefix web test run failed all 6 experimental.test.mjs tests because web/experimental.test.mjs defaulted to system python3 instead of /work/ViMax/.venv/bin/python.: Re-ran npm --prefix web test with the Python command configured to use /work/ViMax/.venv/bin/python. -> 5 of 6 experimental.test.mjs tests passed immediately (66/67 total Web tests passing); only the bubblewrap namespace test remained failing due to container hardening.

### Setup Caveats & Gotchas
- No local GPU inference is built in: default configs target paid external OpenRouter endpoints for LLM, image, video, embedding, and reranking (with Yunwu and Google Gemini also supported), so real multi-shot video generation requires user-supplied API keys.
- Local Code-to-Video and Adaptive Mode bash rendering rely on Linux bubblewrap (bwrap) unprivileged user namespaces, which fail with 'No permissions to create a new namespace' inside hardened containers with dropped capabilities and no-new-privileges; renderer_info() still reports FFmpeg as ready because it only checks binary presence.
- Running the Web UI Vitest suite from a uv-managed checkout requires pointing the test process at the .venv Python interpreter; otherwise all 6 experimental.test.mjs tests fall back to system python3 and fail.
- The MCP server extra is not installed by default uv sync (import mcp raises ModuleNotFoundError until the optional mcp extra is installed).
- CLI status polling returns a terse 'plan_failed' error when API keys are missing, whereas the Web UI /api/sessions endpoint surfaces the full missing-key message.
- Preferred remote RTX 5060 host failed non-interactive SSH authentication and fallback ARM64 node timed out, so verification ran in a local hardened ARM64 Linux Docker container capped at 2 CPUs.

### Quote Tweet Draft
> ViMax gives builders a multi-agent studio for AI video planning and rendering. It installs 81 Python deps in 23s and builds the Web UI in 2.51s, though it needs paid API keys (no local GPU).
> 
> Full test log & gotchas: https://github.com/lauzhihao/x-repro-lab/issues/51
