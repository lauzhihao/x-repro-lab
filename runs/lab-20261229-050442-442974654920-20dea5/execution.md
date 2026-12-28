# Execution Log: AtomicBot-ai/Atomic-Chat (v3.0.0) & Atomic Engine

- **Run ID**: `lab-20261229-050442-442974654920-20dea5`
- **Targets**: `AtomicBot-ai/Atomic-Chat` (`main` tarball, `atomic-chat-core` v0.26.9) and `AtomicBot-ai/atomic-engine` (`atomic-v0.1.66-r14`, `strata-poly` Metal)
- **Date**: 2026-12-29 (UTC+8)
- **Routes Used**:
  1. `ubuntu_rtx5060` (disposable GPU Docker container on `ubuntu-rtx5060`: RTX 5060 8,151 MiB, Driver 580.159.03, Ubuntu 24.04.5 LTS, 16 GiB RAM limit, 8 CPU limit) for `Atomic-Chat`, `atomic-chat-core` v0.26.9, hardware detection, and OpenAI-compatible API serving at `http://localhost:1337/v1`.
  2. `mac_headless` (strictly CLI on Apple M1 Max, 32 GPU cores, 64 GiB unified memory, 10 CPU cores) for real 10.1 GiB MoE (`LFM2.5-24B-A2B-UD-Q3_K_XL.gguf`) inference benchmarking on `atomic-engine` Metal `r14`, because `ubuntu_rtx5060` had only ~1,341–1,793 MiB free VRAM due to a shared host TTS process.

---

## 1. Repository & Release Inspection (Read-Only)

- `AtomicBot-ai/Atomic-Chat` (Apache-2.0, Tauri desktop app, 4,826 stars, latest release `v3.0.0` published 2026-12-25) delegates local inference lifecycle and its OpenAI-compatible HTTP server to its headless Rust/TypeScript companion `atomic-chat-core` (`v0.26.9`, pinned in `package.json`).
- Dynamic expert swapping, Auto mode, and the `strata-poly` native engine live in `AtomicBot-ai/atomic-engine` (C++/CUDA/Metal, 157 stars; latest release with assets: `atomic-v0.1.66-r14` published 2026-12-24, offering Linux x86_64 CUDA 13, Windows x86_64 CUDA 13, and macOS arm64 Metal tarballs).
- `orin_64g` (`orin-64g`) SSH timed out during pre-flight inspection, so it was not used.

---

## 2. Ubuntu RTX 5060 Container Setup & Self-Healing

### 2.1 Disposable Container Launch & Probe

```bash
docker run -d --rm \
  --name xrl-lab-20261229-050442-442974654920-20dea5 \
  --label xrl.run_id=lab-20261229-050442-442974654920-20dea5 \
  --cap-drop=ALL --security-opt=no-new-privileges \
  --pids-limit=256 --memory=16g --cpus=8 --gpus all \
  -v /tmp/xrl-lab-20261229-050442-442974654920-20dea5:/work -w /work \
  local/claude-tokyo:ubuntu24 sleep 7200
```

Probe output (exit `0`):
```text
name, memory.total [MiB], memory.used [MiB], driver_version
NVIDIA GeForce RTX 5060, 8151 MiB, 6358 MiB, 580.159.03
ldd (Ubuntu GLIBC 2.39-0ubuntu8.9) 2.39
git: MISSING | node: /usr/bin/node (v18.19.1) | yarn: MISSING | npm: MISSING
python3: /usr/bin/python3 (3.12.3) | curl: /usr/bin/curl | tar: /usr/bin/tar
xz: MISSING | unzip: MISSING | dpkg-deb: /usr/bin/dpkg-deb | cmake: MISSING | g++: MISSING
cgroup memory.max: 17179869184
```

Key observations:
- Host GPU already had `6,358 MiB / 8,151 MiB` occupied (`/opt/index-tts/.venv/bin/python` holding `6,094 MiB`, plus two small graphics processes holding `75 MiB` and `79 MiB`). Host processes were left untouched.
- Container `node` was `v18.19.1` (below the README requirement `>=20.0.0`), and `git` / `xz` / `unzip` were absent.
- **Self-healing #1 (SSH key selection)**: Default macOS SSH agent refused RSA signing (`Too many authentication failures`). Fixed by connecting with explicit identity and agent disabled.
- **Self-healing #2 (Container Node >=20)**: Downloaded standalone `node-v22.14.0-linux-x64.tar.gz` (51.6 MB in 3s, 15.3 MB/s) into `/work/tools/node` (`v22.14.0`).
- **Self-healing #3 (Container outbound HTTPS)**: Default `curl` stalled on HTTP/2 or IPv6 (`curl (28)` timeout). Forcing IPv4 + HTTP/1.1 (`curl -4 --http1.1`) succeeded immediately for GitHub API, `codeload.github.com`, and `hf-mirror.com`.
- **Self-healing #4 (GitHub release assets & HuggingFace downloads)**: Direct `huggingface.co` timed out in the container (`curl (28)` at 25s), while `hf-mirror.com` hit 74.5–95.2 MB/s. Conversely, `release-assets.githubusercontent.com` timed out/crawled (~6 KB/s) inside the container, so `atomic-chat-core` v0.26.9 and `llama.cpp` b13759 CUDA 12.8 binaries were fetched via macOS, SHA-256 verified, and transferred into the container over SSH.

### 2.2 Source Archive & v3.0.0 Linux Release Verification

- Fetched `Atomic-Chat` main archive from `codeload.github.com` (230 MB in 14s, 16.3 MB/s) and extracted to `/work/Atomic-Chat`.
- Confirmed `package.json`: `atomicCore: {'version': '0.26.9', 'repo': 'AtomicBot-ai/atomic-chat-core'}`.
- HTTP HEAD check on `Atomic.Chat_3.0.0_amd64.AppImage`: `HTTP/1.1 200 OK`, `Content-Length: 451734008` (451.7 MB).
- Verified `atomic-chat-core-0.26.9-x86_64-unknown-linux-gnu` and `atomic-chat-app-core-0.26.9-x86_64-unknown-linux-gnu` against release `SHA256SUMS`:
  ```text
  atomic-chat-core-0.26.9-x86_64-unknown-linux-gnu: OK
  atomic-chat-app-core-0.26.9-x86_64-unknown-linux-gnu: OK
  verify-only EXIT=0
  0.26.9
  ```

### 2.3 `atomic-chat-core` Hardware Probe & Backend Recommendation

```text
$ atomic-chat-core hardware info --refresh --json --data-folder /work/atomic-data
cpu: Intel(R) Core(TM) i5-14400F, 10 cores, x86_64 (avx, avx2, f16c)
os_name: Ubuntu 24.04.5 LTS, total_memory: 31920 MiB
gpu[0]: NVIDIA GeForce RTX 5060, total_memory: 8151 MiB, driver_version: 580.159.03,
        compute_capability: "12.0"

$ atomic-chat-core backends recommend --json --data-folder /work/atomic-data
recommendedBackend: "b11463/linux-vulkan-x64", recommendedCategory: "Vulkan"
(elapsed_ms: 8015)

$ atomic-chat-core backends recommend --provider atomic-engine --json --data-folder /work/atomic-data
--provider must be llamacpp-upstream, llamacpp or atomic-prism, not atomic-engine

$ atomic-chat-core backends list --provider llamacpp-upstream --json --data-folder /work/atomic-data
features: avx=true, avx2=true, avx512=false, cuda11=true, cuda12=true, cuda13=true, vulkan=true
remote: b13742 (linux-cuda-12.8-x64, linux-cuda-13.5-x64, linux-vulkan-x64, linux-cpu-x64)
```

Notable CLI caveats observed (all exit code `1` or unexpected defaults):
- `atomic-chat-core serve --help` and `models --help` fail with `Error: Unknown option '--help'` (only top-level `--help` works).
- Default CLI API port is `6767`, not `1337` (must pass `--port 1337` explicitly).
- `backends recommend` and `backends list` reject `--provider atomic-engine`.
- Inside the RTX 5060 Docker container, `backends recommend` selected `b11463/linux-vulkan-x64` (Vulkan) instead of CUDA even though `cuda12: true`, `cuda13: true`, and compute capability `12.0` were detected.

---

## 3. OpenAI-Compatible API Verification at `http://localhost:1337/v1` (Ubuntu RTX 5060)

Downloaded `Qwen2.5-0.5B-Instruct-Q4_K_M.gguf` (469 MB in 6s at 95.2 MB/s via `hf-mirror.com`) and `ggml-org/llama.cpp` `b13759` CUDA 12.8 (`version: 1.2.0-dev (build 13759, commit fb64e154a)`).

### 3.1 CPU Fallback Run (`--n-gpu-layers 0`)

- **Self-healing #5 (Flag parsing)**: Passing `--n-gpu-layers -1` failed with `Error: Option '--n-gpu-layers' argument is ambiguous. To specify an option argument starting with a dash use '--n-gpu-layers=-XYZ'.` The script fell back cleanly to CPU (`--n-gpu-layers 0`) first, then GPU (`--n-gpu-layers=-1`) was verified separately below.
- `server status --json`: `running: true`, `url: "http://localhost:1337/v1"` (loopback), `models: ["qwen2.5-0.5b-instruct-q4_k_m"]`, `requires_api_key: false`.
- `GET /v1/models`: `HTTP_STATUS=200 TIME=0.001168s`, returns `context_length: 4096`, `owned_by: "llama.cpp-upstream"`.
- `POST /v1/chat/completions` (non-streaming, `"Say hello in one word"`):
  - Response: `"Hello!"` (`HTTP_STATUS=200 TIME=0.127678s`)
  - `timings`: `prompt_n: 34`, `prompt_ms: 87.827` (**387.12 tok/s**), `predicted_n: 3`, `predicted_ms: 29.854` (**66.99 tok/s**).
- `POST /v1/chat/completions` (streaming SSE, `"Write a Python function named add(a, b) that returns a + b."`):
  - Returned valid OpenAI SSE `chat.completion.chunk` stream containing `def add(a, b):\n    return a + b` and terminated with `data: [DONE]` (`HTTP_STATUS=200 TIME=0.343018s`).
  - `timings`: `prompt_n: 21`, `prompt_ms: 99.597` (**210.85 tok/s**), `predicted_n: 17`, `predicted_ms: 239.964` (**66.68 tok/s**).
- VRAM usage: `6,358 -> 6,509 MiB` (+151 MiB CUDA context even with `--n-gpu-layers 0`).
- `atomic-chat-core shutdown`: cleanly closed port 1337 (`curl (7) Couldn't connect`) and returned VRAM to `6,358 MiB`.

### 3.2 GPU Offload Run (`--n-gpu-layers=-1`)

```text
qwen2.5-0.5b-instruct-q4_k_m is serving at http://localhost:1337/v1 (loopback)
VRAM before: 6,358 MiB used / 1,341 MiB free / 8,151 MiB total
VRAM after:  6,941 MiB used /   758 MiB free / 8,151 MiB total (+583 MiB)
```

`POST /v1/chat/completions` (`"Explain in two sentences what a mixture-of-experts model is."`, `max_tokens: 64`, `temperature: 0`):
- `HTTP_STATUS=200 TIME=0.104592s`
- Response: `"A mixture-of-experts model is a type of machine learning model that combines the expertise of multiple experts to improve the accuracy and reliability of predictions."`
- `timings`: `prompt_n: 43`, `prompt_ms: 31.625` (**1,359.68 tok/s**), `predicted_n: 30`, `predicted_ms: 56.076` (**517.16 tok/s**).
- After `shutdown`: VRAM cleanly restored to `6,358 MiB used / 1,341 MiB free`.

The redundant 679 MB `atomic-engine-0.1.66-linux-x86_64-cuda13.tar.gz` download was skipped on `ubuntu_rtx5060` because free VRAM (~1.3–1.8 GiB) cannot run multi-GB MoE inference.

---

## 4. `atomic-engine` (`strata-poly` Metal `atomic-v0.1.66-r14`) Evaluation on Apple M1 Max (64 GiB)

- Downloaded `atomic-engine-0.1.66-macos-arm64-metal.tar.gz` (3.94 MB, SHA-256 `8d6b39d886de630e9a4cb25b3dd39b875ab0fb2ee832e6ad90a2b47efed3e06c` — matches release `SHA256SUMS`).
- Shallow-cloned `AtomicBot-ai/atomic-engine` for `terminal/tools/strata_tokenizer.py` (installed `regex` in a throwaway venv; confirmed native `lfm2` tokenizer support).
- Downloaded `LFM2.5-24B-A2B-UD-Q3_K_XL.gguf` (10.1 GiB / 10,947,100,928 bytes) via `hf-mirror.com` on Ubuntu in 2m20s (74.5 MB/s) and transferred to Mac over SSH in 4m49s.
- Verified SHA-256 `d54834c785c7e265f1cb7375e47aa6f55a0b7cfab75816254c4d2e0c82fd5efc` — bit-for-bit match with `docs/MAC.md`.
- Binary string inspection confirmed architectures in `r14`: `nemochonk`, `lfm2moe`, `qwen4exp`, `qwen35moe`, `gemma4`, `inkling`, `deepseek`, `glm` (`muse`: 0 references in `r14`).

### 4.1 `--auto` Flag Behavior on Non-Nano Model

```text
$ ./atomic-engine-metal/strata-poly --serve --model models/LFM2.5-24B-A2B-UD-Q3_K_XL.gguf --auto
EXIT: 1
STDERR: NemoChonk: invalid Nano context
```

In `atomic-v0.1.66-r14`, `--auto` is hardcoded to the NemoChonk Nano model path rather than serving as a general Auto flag across all supported MoE architectures.

### 4.2 Default `--metal-optimize` Run 1 (Transient Fatal Metal Error)

Startup detected:
```text
strata-poly: Metal optimize=on memory=balanced kv=fp16
strata-poly: Metal topology: Apple M1 Max (apple9-or-older, 32 GPU cores, 4 mGPUs, gen=13, var=C, RAM=64.0 GiB, autotune=on)
strata-poly: post-cache VRAM audit: +409 MiB (graphs=48 MiB, stage=361 MiB) -> effective reserve 665 MiB
strata-poly: loaded in 27.8 s; 2432 of 2432 routed experts in VRAM (9.5 GiB), 7 CPU threads
strata-poly: conversation cache sized from the free RAM: 3328 MiB for up to 4 parked conversations
INFO ... engine=0.1.63-metal-poly
```

- `warmup_math` (23 prompt, 32 gen): PP `4,365 ms` (5.3 tok/s cold first run), decode `568.4 ms` (**56.3 tok/s**, 6/8 drafts accepted), RSS `10,584.6 MiB`. Output: `'<think>\nWe need to answer: 17 + 25 = 42...'`.
- `short_moe_summary` (28 prompt): PP `372 ms` (75.3 tok/s), then aborted at token 58 with:
  ```text
  strata metal: command buffer failed: Discarded (victim of GPU error/recovery) (00000005:kIOGPUCommandBufferCallbackErrorInnocentVictim)
  strata serve: fatal GPU error (window: command buffer failed): the engine ends so that the server can start it again
  ```

### 4.3 `CLEAR` Protocol Check

When testing `CLEAR` between requests on non-Nano `strata-poly`, the worker returned:
```text
ERR expected: GEN <max_new> <id,id,...> or GENI <max_new> image_pad=<id> <file> <id,id,...>
```
**Self-healing #6**: Removed `CLEAR` from the benchmark harness for LFM2.5 and re-ran both configurations cleanly end-to-end.

### 4.4 Clean Paired Benchmark: `--metal-optimize` vs `--no-metal-optimize` (`LFM2.5-24B-A2B-UD-Q3_K_XL.gguf`, 10.1 GiB, `max-context=8192`)

| Configuration | Load Time | RSS Peak | Warmup (23p/32g) PP / Decode | Short (28p/128g) PP / Decode | 4K (4,096p/128g) PP | 4K Decode (128g) | 4K Wall Time | Drafts (4K) | Exit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Default (`--metal-optimize`)** | **19.52 s** | 10,641.6 MiB | 116.0 / 55.5 tok/s | **59.6 / 42.7 tok/s** (3.507 s) | **916.4 tok/s** (4,469.6 ms) | **38.2 tok/s** (3,346.9 ms) | **7.819 s** | 40 / 107 | `0` |
| `--no-metal-optimize` | 19.91 s | 10,601.0 MiB | 36.8 / 48.8 tok/s | 35.9 / 30.4 tok/s (5.039 s) | 17.8 tok/s (230,440.4 ms) | 36.9 tok/s (3,468.1 ms) | 233.841 s | 41 / 87 | `0` |

Observations:
- Enabling `--metal-optimize` (default) produced a **51.5× speedup on 4K prompt processing** (`916.4` vs `17.8 tok/s`, reducing 4,096-token full answer wall time from `233.841 s` to `7.819 s`) and a **1.40× speedup on short-prompt decode** (`42.7` vs `30.4 tok/s`).
- Both runs placed `2432 of 2432 routed experts in VRAM (9.5 GiB)` with `7 CPU threads` and `conversation_cache_mib=3840`/`4096` (`all_cached=1`), so unified memory held the entire 10.1 GiB model without SSD/RAM swapping.
- Both runs produced coherent technical answers summarizing MoE gating/top-k routing and `atomic-engine` OpenAI/Anthropic APIs from the 4,096-token README prompt.
- Note: The `atomic-v0.1.66-r14` Metal binary prints `engine=0.1.63-metal-poly` in its `INFO` line.

---

## 5. Cleanup Verification

- **Remote `ubuntu_rtx5060`**: Removed disposable container `xrl-lab-20261229-050442-442974654920-20dea5` and deleted `/tmp/xrl-lab-20261229-050442-442974654920-20dea5`. Verified `docker ps -a --filter label=xrl.run_id=lab-20261229-050442-442974654920-20dea5` empty and `REMOTE_TMP_CLEAN`.
- **Local `mac_headless`**: Deleted `work/mac-eval` and `work/gh-assets` (including the 10.1 GiB GGUF and temporary venv). Confirmed `work/` is empty and only `out/` artifacts remain.
