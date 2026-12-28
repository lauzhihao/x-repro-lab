# Atomic Chat Local AI App and Inference Engine with Dynamic Expert Swapping

- **Run ID (`run_id`)**: `lab-20261229-050442-442974654920-20dea5`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/k2sbhai/status/2137613442974654920
- **Author**: [@k2sbhai](https://x.com/k2sbhai)
- **Topic**: Atomic Chat Local AI App and Inference Engine with Dynamic Expert Swapping
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-28T21:04:06.575Z` -> Finished `2026-12-28T21:32:02.125Z` (**27.9 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `AtomicBot-ai/Atomic-Chat` (github_repo)
- **Verification Goal**: Install or run AtomicBot-ai/Atomic-Chat locally on Ubuntu Linux, verify the OpenAI-compatible server at http://localhost:1337/v1 responds to chat completion requests, and test Auto mode hardware detection and inference speed with a locally fitting GGUF model (noting that the post's 53.4 GB Mistral 5 NemoChonk Nano 95B benchmark used an RTX 4090, which exceeds the 8GB VRAM of ubuntu_rtx5060).

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.94 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.13 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.25 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.07 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.03 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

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

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261229-050442-442974654920-20dea5/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Atomic Chat (with its atomic-chat-core daemon and atomic-engine/strata-poly backend) is an Apache-2.0 local AI desktop app and inference engine that runs open-weight GGUFs locally with hardware auto-tuning, speculative drafting, and an OpenAI-compatible HTTP API.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: We verified AtomicBot-ai/Atomic-Chat's headless core (v0.26.9) on Ubuntu RTX 5060 serving Qwen2.5-0.5B-Instruct over localhost:1337/v1 (GPU offload hit 517.2 tok/s decode and 1,359.7 tok/s prompt read with clean SSE streaming and shutdown) and benchmarked atomic-engine's Metal strata-poly (atomic-v0.1.66-r14) on Apple M1 Max 64 GiB with the 10.1 GiB LFM2.5-24B-A2B-UD-Q3_K_XL MoE GGUF (916.4 tok/s 4K prompt read and 38.2-42.7 tok/s decode, 51.5x faster 4K prefill than --no-metal-optimize). The post's 53.4 GB NemoChonk Nano 95B RTX 4090 numbers could not be reproduced verbatim because the Ubuntu RTX 5060 had only 1.3-1.8 GiB free VRAM alongside a shared host process and a 16 GiB container cap, and several real CLI/Auto-mode caveats surfaced.

### Highlights
- atomic-chat-core v0.26.9 verified SHA-256 checksums, detected RTX 5060 (compute capability 12.0, driver 580.159.03), and served valid OpenAI JSON + SSE streams on localhost:1337/v1 with GPU offload at 517.2 tok/s decode (1,359.7 tok/s prompt, 104.6 ms round trip, +583 MiB VRAM) and clean shutdown restoring VRAM.
- strata-poly Metal (r14) loaded LFM2.5-24B-A2B-UD-Q3_K_XL (10.1 GiB, 2,432/2,432 experts in 9.5 GiB cache, 7 CPU threads, autotune=on) in 19.52 s on M1 Max 64 GiB and hit 916.4 tok/s on a 4,096-token prompt (4.47 s TTFT, 7.82 s full wall time, 38.2 tok/s decode, 40/107 drafts accepted).
- Enabling default --metal-optimize yielded a 51.5x speedup on 4,096-token prompt processing (916.4 vs 17.8 tok/s) and 1.40x faster short-prompt decode (42.7 vs 30.4 tok/s) compared to --no-metal-optimize, cutting full 4K request time from 233.84 s to 7.82 s.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| NemoChonk Nano 95B (53.4 GB) decode / 4K prompt / full answer | 116.6 tok/s / 4,094 tok/s / 2.1 s (RTX 4090, 16 CPU threads, Auto mode) | Not runnable on test nodes | ubuntu_rtx5060 has 8,151 MiB total VRAM (1,341-1,793 MiB free due to shared host TTS process) and 16 GiB container RAM cap; orin_64g SSH timed out. |
| LFM2.5-24B-A2B (10.1 GiB) 4K prompt read & decode (strata-poly Metal, --metal-optimize) | Not claimed for M1 Max (docs/MAC.md reports 37.5 tok/s short decode on M1 Pro 32 GiB) | 916.4 tok/s 4K PP (4.47 s), 38.2 tok/s 4K decode, 7.82 s full answer, 42.7 tok/s short decode, 10.4 GiB RSS | Apple M1 Max 64 GiB (all 2,432/2,432 experts resident in 9.5 GiB cache, no RAM/SSD swapping triggered); 4,096 prompt tokens, 128 output tokens, temp 0. |
| LFM2.5-24B-A2B (10.1 GiB) 4K prompt read & decode (strata-poly Metal, --no-metal-optimize) | Baseline comparison | 17.8 tok/s 4K PP (230.44 s), 36.9 tok/s 4K decode, 233.84 s full answer, 30.4 tok/s short decode, 10.4 GiB RSS | Identical prompt and max-context=8192; confirms --metal-optimize delivers 51.5x faster 4K prompt processing. |
| atomic-chat-core localhost:1337/v1 (Qwen2.5-0.5B-Instruct Q4_K_M, RTX 5060 GPU) | OpenAI-compatible server at http://localhost:1337/v1 | HTTP 200 in 104.6 ms; 1,359.7 tok/s prompt, 517.2 tok/s decode (+583 MiB VRAM) | Served via llama.cpp b13759 CUDA 12.8 with --port 1337 --n-gpu-layers=-1; CPU mode also verified at 66.99 tok/s decode with valid SSE streaming. |

### Self-Healing Fixes
- Default macOS SSH agent refused RSA key for ubuntu-rtx5060 ('Too many authentication failures').: Connected with explicit RSA identity file and SSH agent disabled. -> SSH succeeded reliably for all remote steps.
- Disposable Ubuntu container shipped Node v18.19.1 (<20) and lacked git, xz, and unzip.: Downloaded standalone Node v22.14.0 Linux x64 tarball into /work/tools/node and fetched repo source via codeload archive. -> Node v22.14.0 ran download-core.mjs --verify-only cleanly (exit 0).
- Container outbound HTTPS stalled on IPv6/HTTP2, direct huggingface.co timed out, and GitHub release-assets stalled inside container.: Forced IPv4 HTTP/1.1, used hf-mirror.com for GGUF downloads (74.5-95.2 MB/s), and fetched GitHub release binaries via macOS with SHA-256 verification before pushing over SSH. -> All source, core, llama.cpp, and GGUF artifacts were verified bit-for-bit against upstream checksums.
- atomic-chat-core rejected '--n-gpu-layers -1' as ambiguous and non-Nano strata-poly rejected 'CLEAR'.: Used '--n-gpu-layers=-1' for the RTX 5060 GPU run and removed 'CLEAR' from the LFM2.5 benchmark driver. -> Both GPU API serving on port 1337 and paired short/4K Metal benchmarks completed cleanly.

### Setup Caveats & Gotchas
- In atomic-v0.1.66-r14, strata-poly --auto is hardcoded to NemoChonk Nano and immediately exits 1 with 'NemoChonk: invalid Nano context' on LFM2.5-24B-A2B; use model-specific flags (--max-context, --metal-optimize) instead.
- The first --metal-optimize run on M1 Max hit a transient fatal Metal GPU error mid-decode at token 58 ('kIOGPUCommandBufferCallbackErrorInnocentVictim'); a clean repeat run completed warmup, short, and 4K prompts with exit 0.
- Non-Nano strata-poly rejects the CLEAR protocol command ('ERR expected: GEN <max_new> ...'), and the r14 Metal archive logs 'engine=0.1.63-metal-poly' instead of 0.1.66.
- atomic-chat-core CLI defaults to port 6767 rather than 1337, requires '--n-gpu-layers=-1' (equals syntax) for negative values, throws Unknown option '--help' on subcommands, and rejects '--provider atomic-engine' in its 'backends' subcommand.
- Inside the RTX 5060 Docker container, 'atomic-chat-core backends recommend' selected b11463/linux-vulkan-x64 (Vulkan) instead of CUDA despite detecting compute capability 12.0 and cuda13=true.
