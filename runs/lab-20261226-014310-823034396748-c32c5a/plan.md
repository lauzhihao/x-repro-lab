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
