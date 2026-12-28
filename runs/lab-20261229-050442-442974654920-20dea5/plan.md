# Hands-On Evaluation Plan: AtomicBot-ai/Atomic-Chat (v3.0.0) & Atomic Engine

## Hybrid Execution Route & Hardware Constraints
Because real hardware probes uncovered a shared-GPU VRAM constraint on `ubuntu_rtx5060`, we split verification cleanly across two headless environments:

1. **`ubuntu_rtx5060` (`ubuntu-rtx5060`, disposable GPU Docker container)**
   - Container: `xrl-lab-20261229-050442-442974654920-20dea5` (`local/claude-tokyo:ubuntu24`, `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --gpus all`).
   - Observed constraint: Host RTX 5060 (8,151 MiB total, driver 580.159.03) already has 6,358 MiB used by a host TTS process (6,094 MiB) plus two small graphics processes (154 MiB), leaving ~1,793 MiB free VRAM. Host processes will not be disturbed.
   - Network self-healing: Direct outbound HTTPS stalled on IPv6/HTTP2; forcing IPv4 and HTTP/1.1 (`curl -4 --http1.1`) works immediately.
   - Tooling self-healing: Container ships Node v18.19.1 (below >=20) and omits `git`, `xz`, `unzip`; download standalone Node v22 tarball and GitHub source archive into `/work`.
   - Scope: Clone/extract `AtomicBot-ai/Atomic-Chat`, download and SHA-256 verify `atomic-chat-core` v0.26.9, serve `Qwen2.5-0.5B-Instruct Q4_K_M` (~490 MB) over `http://localhost:1337/v1` (non-streaming + SSE streaming + clean shutdown), check v3.0.0 Linux release artifact availability, and verify `atomic-engine-0.1.66-linux-x86_64-cuda13.tar.gz` (`atomic-v0.1.66-r14`) binary + CUDA 13 library loading.

2. **`mac_headless` (Apple M1 Max, 64 GB unified memory, 10 cores — strictly CLI, no GUI)**
   - Working dir: `/tmp/xrl-lab-20261229-050442-442974654920-20dea5/work/mac-eval` (deleted after benchmark).
   - Scope: Download and SHA-256 verify `atomic-engine-0.1.66-macos-arm64-metal.tar.gz` (`atomic-v0.1.66-r14`), inspect `strata-poly --help` and `atomic-engine` repo sources to confirm supported MoE GGUFs and `--auto` mode, run a real MoE GGUF (targeting ~8-15 GB, e.g. `LFM2.5-24B-A2B` or `Muse-Glimmer-1.5-30B` pending compatibility check), capture startup Auto/hardware logs, and benchmark short + ~4K-token prompts (tok/s, TTFT, wall time, RSS memory).

Note: `orin_64g` SSH timed out during pre-flight, and the post's 53.4 GB `Mistral 5 NemoChonk Nano 95B` RTX 4090 benchmark exceeds the 8 GB RTX 5060 VRAM / 16 GB container RAM cap.

## Cleanup & Artifacts
- Stop all daemons, remove the remote Docker container and remote temp dir, and remove local `mac-eval` weights before finishing.
- Write `execution.md` and `result.json` under `/tmp/xrl-lab-20261229-050442-442974654920-20dea5/out/` with zero IPs, proxy URLs, tokens, or env var names.
