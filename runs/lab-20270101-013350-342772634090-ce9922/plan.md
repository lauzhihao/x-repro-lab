# Hands-On Verification Plan: `ollama/ollama`

- **Run ID**: `lab-20270101-013350-342772634090-ce9922`
- **Target Repository**: `ollama/ollama` (latest release `v0.40.26`)
- **Node & Sandbox**: `ubuntu_rtx5060` (`ubuntu-rtx5060`) inside a disposable Docker container based on `local/claude-tokyo:ubuntu24` (`--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, `--gpus all`, mounted workspace at `/work`).
- **GPU Context**: NVIDIA GeForce RTX 5060 (8151 MiB total VRAM, driver `580.159.03`). Existing host GPU workloads occupy part of the VRAM, leaving ~1546 MiB free VRAM; all tests leave host processes untouched.

## Deployment & Test Steps

1. **Container Launch & GPU Check**
   - Launch the disposable container and confirm RTX 5060 visibility via `nvidia-smi`.
2. **Installer Verification & Manual Release Archive Deployment**
   - Execute the README installer (`curl -fsSL https://ollama.com/install.sh | sh`) inside the unprivileged container to observe behavior and capture any prerequisite errors (expected root and `zstd` checks).
   - Install standalone `uv` into `/work/bin`, create `/work/venv`, and install `zstandard` plus the official `ollama` Python client.
   - Download `ollama-linux-amd64.tar.zst` and `sha256sum.txt` from the latest GitHub release, verify the SHA256 checksum, extract into `/work/ollama` using Python `zstandard` + `tarfile`, and check version and disk footprint.
3. **Daemon Startup & GPU Discovery**
   - Start `ollama serve` bound to `localhost:11434` with model storage under `/work/models`.
   - Poll `http://localhost:11434/api/version` for startup latency and inspect the server log for CUDA/GPU discovery lines.
4. **Model Pulls, CLI, API & Modelfile Tests**
   - **Small GPU-resident model (`qwen2.5:0.5b`)**:
     - Pull and measure download time; verify with `ollama list`.
     - Run non-interactive `ollama run --verbose` and inspect `ollama ps` + `nvidia-smi` for GPU residency and VRAM delta.
     - Run an interactive pseudo-TTY CLI chat session via Python `pty`, verify response and clean `/bye` exit.
     - Call `POST http://localhost:11434/api/chat` (`stream: false`) and OpenAI-compatible `POST http://localhost:11434/v1/chat/completions`, recording exact token rates.
     - Create and run a custom `Modelfile` model (`haiku-qwen`).
   - **Gemma 4 family check (`gemma4:e2b`, ~4.6 GB; fallback `gemma3:1b` if pull stalls)**:
     - Unload prior models, pull `gemma4:e2b`, test `/api/chat` (`stream: false`, capturing both content and thinking fields if present), check `ollama ps` and `nvidia-smi` for GPU/CPU layer split, and run `ollama run --verbose`.
5. **Official Client SDK Checks**
   - Run the README Python client snippet (`from ollama import chat`) via `/work/venv/bin/python`.
   - Download standalone Node.js v22 LTS into `/work/node`, install the official `ollama` npm package in `/work/js-test`, and run the README ESM `ollama.chat(...)` snippet.
6. **Cleanup & Artifact Generation**
   - Remove the disposable container and remote temporary directory, confirm complete cleanup, then write `execution.md` and `result.json`.

## Expected Observable Behavior

- `ollama serve` initializes cleanly on `localhost:11434` and detects the RTX 5060 GPU via CUDA.
- `qwen2.5:0.5b` fits completely in the available free VRAM (`100% GPU`) and passes CLI, interactive TTY, `/api/chat`, `/v1/chat/completions`, `Modelfile`, Python SDK, and JavaScript SDK checks.
- `gemma4:e2b` runs via automatic GPU/CPU split under constrained free VRAM (with observed latency and memory split recorded).
