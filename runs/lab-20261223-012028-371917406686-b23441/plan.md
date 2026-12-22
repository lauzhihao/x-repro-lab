# Evaluation Plan: enwove/flyx v0.4.2

## Target & Environment
- **Repository / Release**: `enwove/flyx` tag `v0.4.2` (`flyx-0.4.2-linux-x86_64-cuda13.tar.gz`)
- **Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), NVIDIA GeForce RTX 5060 8 GB (8,151 MiB total VRAM), Driver `580.159.03` (CUDA 13.0)
- **Host Contention**: A pre-existing host process (`/opt/index-tts`) occupies ~5,712 MiB VRAM; ~1,719–2,171 MiB VRAM is free. Host processes will NOT be modified.
- **Isolation**: Disposable Docker container `xrl-lab-20261223-012028-371917406686-b23441` running `local/claude-tokyo:ubuntu24` with `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --gpus all -v /tmp/xrl-lab-20261223-012028-371917406686-b23441:/work -w /work`.
- **SSH Note**: Local default SSH uses 1Password IdentityAgent which refuses RSA signing; commands use explicit `-o IdentityAgent=none -o IdentitiesOnly=yes -i ~/.ssh/id_rsa`.

## Steps
1. **Launch Container & Verify Release Binary**:
   - Confirm container baseline (`uname -a`, glibc version, no `nvcc`, no `/usr/local/cuda`, `nvidia-smi`).
   - Download `flyx-0.4.2-linux-x86_64-cuda13.tar.gz` and `SHA256SUMS.txt` from GitHub Releases, verify SHA-256 checksum.
   - Extract, inspect layout and sizes, audit dynamic links with `ldd`, check `./bin/flyx --version` and `--help`.
2. **Pure-GPU Baseline, Dashboard & API Verification (`unsloth/Qwen3-0.6B-GGUF:Q4_K_M`)**:
   - Run `flyx bench` with Hub resolution (`~397 MB` model, fits fully in free VRAM) and record load time, VRAM, prefill/decode tok/s.
   - Start `flyx serve` on loopback port `8080`.
   - Verify `GET /` (JSON index and HTML dashboard), `GET /dashboard`, `GET /v1/models`, `GET /v1/telemetry`, `POST /v1/chat/completions` (non-stream, stream SSE, JSON/tool call), `POST /v1/responses`, and `POST /v1/messages` (Anthropic Messages API).
   - Stop server cleanly and verify VRAM release.
3. **Headline Test: Nemotron-Labs-Cascade-3-30B-A3B Native GGUF (`nemotron_h_moe`)**:
   - Note that `nvidia/Nemotron-Labs-Cascade-3-30B-A3B` hosts BF16 safetensors only (no GGUF), so download community GGUF `netprojects/Nemotron-Labs-Cascade-3-30B-A3B-GGUF` file `Nemotron-Labs-Cascade-3-30B-A3B-LayerFit-Q2_0.gguf` (9.72 GB), fitting within the 16 GB container memory cap.
   - Test `flyx run` with `-v` to inspect unified VRAM/RAM placement and offload planner behavior under tight free VRAM (~1.7–2.1 GB). Apply bounded self-healing (reduced ctx / `--kv fp8` or `nvfp4` / `--vram-reserve` / `expert_path=mapped` / `cpu_ref` fallback) if needed.
   - If CUDA load succeeds, run `flyx bench`, start `flyx serve`, capture `/v1/telemetry` + `nvidia-smi` + `docker stats`, and test both OpenAI `/v1/chat/completions` and Anthropic `/v1/messages` on Cascade-3.
   - Also test `--kv nvfp4` (v0.4.2 feature) on Blackwell `sm_120`.
4. **Cleanup & Reporting**:
   - Stop and verify removal of the disposable container and delete `/tmp/xrl-lab-20261223-012028-371917406686-b23441` on the remote host.
   - Write `execution.md` and `result.json`, validate JSON, and confirm zero leaked IPs, tokens, or env var names.

## Expected Observable Behavior
- Single self-contained release archive passes SHA-256 and runs without CUDA Toolkit, Python packages, or Docker inside the container.
- Built-in web dashboard and OpenAI/Anthropic APIs return HTTP 200 with valid responses and live telemetry.
- Measured prefill/decode throughput and memory placement behavior documented for both `Qwen3-0.6B` (pure GPU) and `Nemotron-Labs-Cascade-3-30B-A3B` (`nemotron_h_moe`, offload/tight-VRAM behavior).
