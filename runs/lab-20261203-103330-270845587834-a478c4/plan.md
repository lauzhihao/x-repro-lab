# Hands-On Verification Plan: `zellige-ai/basinkv`

- **Run ID**: `lab-20261203-103330-270845587834-a478c4`
- **Target Repository**: `https://github.com/zellige-ai/basinkv`
- **Node & Hardware**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), NVIDIA GeForce RTX 5060 (8151 MiB VRAM, compute capability `12.0` / `sm_120`, driver `580.159.03`, host CUDA 13.0)
- **Sandbox Container**: Disposable Docker container (`local/claude-tokyo:ubuntu24`) launched with `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --gpus all`, host workspace bind-mounted at `/work`, and `/usr/local/cuda-13.0` mounted read-only at `/usr/local/cuda`.

## Execution Steps

1. **Container & Toolchain Setup**: Start the disposable container, install `git`, `cmake`, `ninja-build`, `build-essential`, and `ca-certificates` inside `/tmp/apt-*` caches (required under dropped capabilities), and verify `nvcc`, `nvidia-smi`, `cmake`, `git`, and `python3`.
2. **Standalone CUDA Core Verification**: Clone `zellige-ai/basinkv` and run `make ARCH=sm_120 test` plus `make host-check` under `integrations/llamacpp/` to verify BasinKV CUDA kernels directly on RTX 5060 (`sm_120`).
3. **Upstream `llama.cpp` Patch & CUDA Build**: Clone `ggml-org/llama.cpp` at pinned commit `ca123ba76311290ec6ab041dd2058fed8d9f03d2`, apply `integrations/llamacpp/apply_llamacpp_wiring.py`, and compile `llama-server`, `llama-bench`, and `llama-cli` with `-DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES=120 -DCMAKE_BUILD_TYPE=Release` via Ninja (`-j4`).
4. **Model Acquisition**: Download `Qwen3-4B-Instruct-2507-Q4_K_M.gguf` (~2.33 GiB, native 256K context, 36-layer GQA) into `/work/models/`.
5. **VRAM & Throughput Scaling (`llama-bench`)**: Measure decode speed and sampled peak GPU VRAM for Stock (`--oasiskv 0`) vs. BasinKV (`Quest+INT8` and `Sphere+WHT-INT4`) across `8K`, `16K`, `32K`, `64K`, `128K`, and attempt `256K`, confirming where Stock OOMs on 8 GB VRAM.
6. **End-to-End `llama-server` Passkey & `OKVS1` Prefix Cache Test**: Launch `llama-server` with `--oasiskv` and `--oasiskv-cache-mode mixed`, test ~32K-token needle-in-a-haystack retrieval beyond the GPU hot-slab window (testing both `--oasiskv-alpha 0.25` and auto alpha if needed), and measure repeated-prefix speedup via `OKVS1` RAM/NVMe caching.
7. **Cleanup & Reporting**: Tear down the remote container and `/tmp` directory, then write `execution.md` and `result.json`.

## Expected Observable Behavior

- Standalone CUDA test suite passes on `sm_120`.
- `apply_llamacpp_wiring.py` applies cleanly to pinned `llama.cpp` commit `ca123ba76311290ec6ab041dd2058fed8d9f03d2` and builds without errors.
- Stock `llama.cpp` fits up to `32K` on 8 GB VRAM and hits CUDA OOM at `64K+`, whereas BasinKV bounds GPU VRAM (~3.3–3.8 GiB) and sustains flat decode throughput at `64K` and `128K+`.
- `llama-server` retrieves a needle placed well outside the GPU hot slab and accelerates repeated long-prefix requests via `OKVS1` caching.
