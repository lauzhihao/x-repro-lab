# Hands-On Evaluation Plan: `ollama/ollama`

- **Run ID**: `lab-20261224-003450-932119192031-1973eb`
- **Target Repository**: `ollama/ollama` (Go, MIT license)
- **Node**: `ubuntu_rtx5060` (NVIDIA GeForce RTX 5060 8GB, shared host with existing GPU workload leaving ~1.7 GiB free VRAM)
- **Isolation**: Disposable hardened Docker containers on `ubuntu-rtx5060` using `local/claude-tokyo:ubuntu24` (`--rm`, `--label xrl.run_id=lab-20261224-003450-932119192031-1973eb`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, `--gpus all`) plus disposable `python:3.12-slim` and `node:22-slim` containers for official SDK tests.
- **Host Safety**: No host OS files outside `/tmp/xrl-lab-20261224-003450-932119192031-1973eb` are modified, and no existing host GPU processes are disturbed.

## Test Sequence
1. **Environment & GPU Probe**: Confirm GPU passthrough, glibc version, and available CLI tools inside the disposable container.
2. **Repository & Installer Verification**: Inspect `ollama/ollama` metadata (shallow clone, latest GitHub release tag, Go version, license), test non-root `scripts/install.sh` execution, and install the official Linux amd64 release binary (`v0.40.25`) into `/work/ollama-dist` with SHA-256 verification.
3. **Daemon Startup & CUDA Discovery**: Launch `ollama serve` bound to `localhost:11434` with isolated model storage (`/work/ollama-models`), verify `/api/version`, and inspect logs for RTX 5060 CUDA detection.
4. **Registry Sizing & Model Pull**: Check manifest sizes for `gemma3:1b`, `qwen3:0.6b`, `gemma4:e2b`, and `gemma4:latest` (`gemma4:e4b`). Pull `gemma3:1b` (fitting within ~1.7 GiB free VRAM); conditionally pull `gemma4:e2b` only if `gemma3:1b` downloads in under 3 minutes.
5. **CLI, REST, and OpenAI-Compatible API Benchmarks**: Run `ollama show`, `--verbose` CLI chat, `ollama ps`, GPU VRAM delta check, non-streaming `POST http://localhost:11434/api/chat`, and non-streaming `POST http://localhost:11434/v1/chat/completions`.
6. **Official SDKs**: Run the README snippets with official `ollama` Python and JavaScript client libraries via disposable `python:3.12-slim` and `node:22-slim` containers attached to the server container's network namespace.
7. **Air-Gapped Offline Check**: Replace the networked container with a fresh `--network=none` GPU container mounting the same `/work` directory, confirm external HTTPS fails, restart `ollama serve`, and verify `POST /api/chat` succeeds with GPU offload.
8. **Cleanup**: Remove all labeled remote containers and `/tmp/xrl-lab-20261224-003450-932119192031-1973eb`, and remove the temporary local release archive.

## Expected Observable Behavior
- Ollama `v0.40.25` starts within a few seconds on `localhost:11434` and discovers the NVIDIA GeForce RTX 5060 via CUDA.
- `gemma3:1b` downloads, answers prompts via CLI, `/api/chat`, `/v1/chat/completions`, Python SDK, and JavaScript SDK with measurable latency and tok/s.
- Once model weights are local, inference succeeds with zero external network connectivity inside `--network=none`.
