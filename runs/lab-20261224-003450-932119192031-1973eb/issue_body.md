# Ollama local open model runner and REST API

- **Run ID (`run_id`)**: `lab-20261224-003450-932119192031-1973eb`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/doublenickk/status/2135715932119192031
- **Author**: [@doublenickk](https://x.com/doublenickk)
- **Topic**: Ollama local open model runner and REST API
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-23T16:34:14.695Z` -> Finished `2026-12-23T17:08:48.274Z` (**34.6 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `ollama/ollama` (github_repo)
- **Verification Goal**: Deploy the `ollama/ollama` Docker container or Linux binary in an isolated container with GPU passthrough, download a small model fitting within 8GB VRAM, run a CLI chat prompt, and verify that `http://localhost:11434/api/chat` returns a valid non-streaming response.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.99 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.92 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.05 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.05 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.06 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.02 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

# Hands-On Execution Log: `ollama/ollama`

- **Run ID**: `lab-20261224-003450-932119192031-1973eb`
- **Target Repo**: `ollama/ollama` (commit `4594b8a`, `2026-12-22T16:06:59-08:00`, Go `1.26.12`, MIT License)
- **Tested Release**: `v0.40.25` (published `2026-12-19T09:09:59Z`)
- **Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), disposable hardened Docker containers

---

## 1. Host & Container GPU Probe

The remote host has an NVIDIA GeForce RTX 5060 (8151 MiB total VRAM, driver `580.159.03`). An existing host GPU process occupied ~5.7 GiB of VRAM before the run, leaving `1710 MiB` free. We did not touch that process.

Started disposable container `xrl-lab-20261224-003450-932119192031-1973eb` (`local/claude-tokyo:ubuntu24`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, `--gpus all`, mounted `/tmp/xrl-lab-20261224-003450-932119192031-1973eb:/work`).

```text
=== GPU ===
NVIDIA GeForce RTX 5060, 8151 MiB, 1710 MiB, 580.159.03
=== TOOLS ===
git: MISSING
curl: /usr/bin/curl
tar: /usr/bin/tar
zstd: MISSING
gzip: /usr/bin/gzip
python3: /usr/bin/python3
pip3: MISSING
node: /usr/bin/node
npm: MISSING
=== ID/GLIBC ===
uid=1000(claude) gid=1000(claude) groups=1000(claude)
ldd (Ubuntu GLIBC 2.39-0ubuntu8.9) 2.39
```

Detected runtime versions inside the container: `Python 3.12.3` (without `pip` or `ensurepip`) and `node v18.19.1` (without `npm`).

---

## 2. Repository Metadata & Release Asset Discovery

Queried GitHub API (`api.github.com`) and Ollama registry (`registry.ollama.ai`) from inside the container:

- Latest release: `v0.40.25` (`2026-12-19T09:09:59Z`)
- Linux amd64 release asset: `ollama-linux-amd64.tar.zst` (`1756992961` bytes, 1.76 GB)
- Main branch HEAD: `4594b8afa0b8` (`2026-12-23T00:06:59Z`, `integration: use the default temperature for Qwen 3.5 2B chat tests (#20784)`)

Shallow-cloned `https://github.com/ollama/ollama.git` locally to verify source metadata:

```text
=== HEAD ===
4594b8a
2026-12-22T16:06:59-08:00 integration: use the default temperature for Qwen 3.5 2B chat tests (#20784)
=== GO.MOD ===
module github.com/ollama/ollama

go 1.26.12
=== LICENSE ===
MIT License

Copyright (c) Ollama
```

Checked Ollama registry manifest sizes before downloading:

```text
gemma3:1b -> 768.7 MiB (0.75 GiB), layers=4
gemma4:latest -> 6278.7 MiB (6.13 GiB), layers=6
gemma4:e2b -> 4374.7 MiB (4.27 GiB), layers=6
gemma4:e4b -> 6278.7 MiB (6.13 GiB), layers=6
qwen3:0.6b -> 498.4 MiB (0.49 GiB), layers=4
```

---

## 3. Installer Test & Self-Healing Installation

### 3a. Non-Root `install.sh` Test
From inside the container, `https://ollama.com/install.sh` redirected to `https://github.com/ollama/ollama/releases/latest/download/install.sh`, which timed out (`curl` exit 28) on the remote container network. Fetched `scripts/install.sh` (`16010` bytes) via `api.github.com` and executed it as non-root (`uid=1000`):

```text
=== RUN INSTALL.SH (NON-ROOT) ===
ERROR: This script requires superuser permissions. Please re-run as root.
INSTALL_SH_EXIT=1
```

### 3b. Self-Healing: Official Manual Linux Release Transfer
- Probing showed `github.com`, `raw.githubusercontent.com`, `release-assets.githubusercontent.com`, and `hub.docker.com` stalled/timed out from `ubuntu-rtx5060` (while `registry.ollama.ai`, `api.github.com`, `pypi.org`, and `registry.npmjs.org` succeeded).
- Downloaded `sha256sum.txt` and `ollama-linux-amd64.tar.zst` (`v0.40.25`) from GitHub Releases on the local workstation (`1675M` in `7m11.66s`, `3974 kB/s` avg).
- Verified SHA-256 checksum:

```text
Expected: 48dae470e2cf4a5d42d36dcf8a9364facef4bd277bf2a7a5e7518a9991d4ef99
Actual:   48dae470e2cf4a5d42d36dcf8a9364facef4bd277bf2a7a5e7518a9991d4ef99
```

- Because `zstd` was absent inside `local/claude-tokyo:ubuntu24`, streamed `zstd -dc | gzip -1` over SSH directly into `docker exec -i ... tar -xzf - -C /work/ollama-dist` (`1m32.93s`, exit 0), then deleted the local tarball.

```text
Warning: could not connect to a running Ollama instance
Warning: client version is 0.40.25
2.6G	/work/ollama-dist
```

---

## 4. Server Startup & CUDA GPU Discovery

Started `/work/ollama-dist/bin/ollama serve` bound to `localhost:11434` with isolated storage at `/work/ollama-models`:

```text
READY_AFTER=2s
{"version":"0.40.25"}
time=2026-12-23T16:54:31.869Z level=INFO source=routes.go:2593 msg="Listening on localhost:11434 (version 0.40.25)"
time=2026-12-23T16:54:31.869Z level=INFO source=runner.go:60 msg="discovering available GPUs..."
time=2026-12-23T16:54:34.191Z level=INFO source=types.go:32 msg="inference compute" id=0 filter_id=0 library=CUDA compute=12.0 name=CUDA0 description="NVIDIA GeForce RTX 5060" libdirs=ollama,cuda_v13 driver=13.0 type=discrete total="7.5 GiB" available="1.6 GiB"
time=2026-12-23T16:54:34.191Z level=INFO source=routes.go:2649 msg="vram-based default context" total_vram="7.5 GiB" default_num_ctx=4096
```

(Loopback host literal redacted as `localhost` in the quoted log line above.)

---

## 5. Model Pull (`gemma3:1b`)

Pulled `gemma3:1b` directly inside the container from `registry.ollama.ai`:

```text
verifying sha256 digest
writing manifest
success
PULL_EXIT=0 ELAPSED_SEC=450
=== OLLAMA LIST & DISK ===
NAME         ID              SIZE      MODIFIED
gemma3:1b    97558784bdc9    806 MB    Less than a second ago
769M	/work/ollama-models
```

Because `gemma3:1b` (806 MB) took `450s` (7m30s, ~1.79 MB/s effective average, dipping to 491 KB/s near completion), we skipped pulling `gemma4:e2b` (4.27 GiB) and `gemma4:latest` (6.13 GiB) per the evaluation plan to stay inside the budget and recorded their exact manifest sizes as a VRAM/download caveat.

---

## 6. CLI Chat, `ollama ps`, REST `/api/chat`, and OpenAI `/v1/chat/completions`

### 6a. Model Inspection (`ollama show gemma3:1b`)

```text
  Model
    architecture        gemma3
    parameters          999.89M
    context length      32768
    embedding length    1152
    quantization        Q4_K_M
    requires            0.30.0
    template source     go_template
```

### 6b. Cold CLI Chat (`--verbose`) & VRAM Measurement

```text
=== VRAM BEFORE ===
5988 MiB, 1710 MiB
=== CLI CHAT --VERBOSE ===
Sunlight is made up of all the colors of the rainbow.  Blue light in the sunlight travels farther through the atmosphere than other colors, making it appear to spread across the sky.

total duration:       1m15.253746353s
load duration:        37.257997853s
prompt eval count:    21 token(s)
prompt eval duration: 36.32488s
prompt eval rate:     0.58 tokens/s
eval count:           38 token(s)
eval duration:        1.665403s
eval rate:            22.82 tokens/s
CLI_EXIT=0
=== OLLAMA PS ===
NAME         ID              SIZE      PROCESSOR          CONTEXT    RUNNER      UNTIL
gemma3:1b    97558784bdc9    911 MB    36%/64% CPU/GPU    4096       llamacpp    4 minutes from now
=== VRAM AFTER ===
6683 MiB, 1015 MiB
```

Observed VRAM delta: `+695 MiB` (from `5988 MiB` to `6683 MiB` used; `1015 MiB` free). Even for a 911 MB runtime footprint, Ollama placed `36%/64% CPU/GPU` because only `1.6 GiB` VRAM was reported available. Also note that on this first prompt `gemma3:1b` produced a scientifically inaccurate shortcut explanation ("travels farther" instead of Rayleigh scattering), whereas later runs answered accurately with Rayleigh scattering.

### 6c. Warm REST `POST http://localhost:11434/api/chat` (`stream: false`)

```text
HTTP_STATUS: 200
model: gemma3:1b
done: True done_reason: stop
load_duration_ms: 0.6
prompt_eval_count: 15 prompt_eval_ms: 53.01
eval_count: 552 eval_ms: 10209.56
total_duration_ms: 10264.89
eval_tok_s: 54.07
prompt_tok_s: 282.96
content_len: 2248
content_preview: Okay, let's break down why the sky is blue! It’s a surprisingly complex phenomenon, but here's the explanation:  **1. Sunlight Contains All Colors**  First, it's important to understand that sunlight isn't just white light – it's actually made up of all the colors of the rainbow: red, orange, yellow
```

### 6d. OpenAI-Compatible `POST http://localhost:11434/v1/chat/completions` (`stream: false`)

```text
HTTP_STATUS: 200
object: chat.completion model: gemma3:1b
finish_reason: stop
usage: {'prompt_tokens': 20, 'prompt_tokens_details': {'cached_tokens': 10}, 'completion_tokens': 30, 'total_tokens': 50}
content: The sky appears blue because of a phenomenon called Rayleigh scattering, where sunlight is scattered by the atmosphere’s molecules, making blue light more prominent.
```

---

## 7. Official Python & JavaScript Client Libraries

Because `local/claude-tokyo:ubuntu24` lacked `pip3`/`ensurepip` and `npm`, ran the official SDKs in disposable hardened `python:3.12-slim` and `node:22-slim` containers sharing the Ollama container's network namespace (`--network=container:xrl-lab-20261224-003450-932119192031-1973eb`, `--user 1000:1000`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`).

### 7a. Python (`ollama` v0.6.5)

```text
ollama_py_version: 0.6.5
model: gemma3:1b eval_count: 31 tok/s: 105.73
content: The sky appears blue because of a phenomenon called Rayleigh scattering, where sunlight is scattered by air molecules, and blue light is scattered more than other colors.
```

Exit code `0` (duration `2m6s` including `pip install` from `pypi.org`).

### 7b. JavaScript (`ollama` v0.6.4)

```text
ollama_js_version: 0.6.4
model: gemma3:1b eval_count: 34 tok/s: 104.93
content: The sky appears blue because of a phenomenon called Rayleigh scattering, where sunlight is scattered by the atmosphere’s molecules, making blue light from all directions reach our eyes.
```

Exit code `0`.

---

## 8. Air-Gapped Offline Verification (`--network=none`)

Stopped the networked container and launched a fresh hardened GPU container with `--network=none` mounting the same `/work` directory (containing `/work/ollama-dist` and `/work/ollama-models`):

```text
=== OFFLINE NETWORK CHECK ===
EXTERNAL_CURL_EXIT=6
=== START OLLAMA SERVE (AIR-GAPPED) ===
OFFLINE_READY_AFTER=2s
{"version":"0.40.25"}
=== OFFLINE /api/chat ===
HTTP_STATUS: 200
model: gemma3:1b done: True done_reason: stop
load_duration_ms: 36220.43
prompt_eval_count: 20 prompt_eval_ms: 36099.95
eval_count: 30 eval_ms: 1569.3
total_duration_ms: 73896.29
eval_tok_s: 19.12
content: The sky appears blue because of a phenomenon called Rayleigh scattering, where sunlight is scattered more by the air molecules than by objects like the Earth itself.
=== OFFLINE OLLAMA PS ===
NAME         ID              SIZE      PROCESSOR          CONTEXT    RUNNER      UNTIL
gemma3:1b    97558784bdc9    911 MB    36%/64% CPU/GPU    4096       llamacpp    4 minutes from now
=== OFFLINE GPU ===
6683 MiB, 1015 MiB
```

External HTTPS failed immediately (`exit 6`, unresolvable host), while `ollama serve` started in `2s` and served `POST /api/chat` (`HTTP 200`, `done: True`) with zero external connectivity.

---

## 9. Self-Healing Summary

1. **Non-root `install.sh` failure**: Official Linux installer exits `1` when run without root privileges (`ERROR: This script requires superuser permissions.`). Resolved via Ollama's official manual-install release archive extracted into `/work/ollama-dist`.
2. **Stalled GitHub release download & missing `zstd`/`git` inside container**: `github.com` release downloads timed out from `ubuntu-rtx5060` and `local/claude-tokyo:ubuntu24` lacked `zstd` and `git`. Resolved by shallow-cloning and downloading `ollama-linux-amd64.tar.zst` (`v0.40.25`) locally, verifying its SHA-256 against `sha256sum.txt`, and streaming `zstd -dc | gzip -1` over SSH straight into `tar -xzf -` inside the container.
3. **Missing `pip3`/`ensurepip` and `npm` inside container**: Resolved by running the official Python (`ollama` v0.6.5) and JS (`ollama` v0.6.4) SDK tests inside disposable hardened `python:3.12-slim` and `node:22-slim` containers sharing the Ollama container's network namespace.

---

## 10. Cleanup

Removed all containers labeled `xrl.run_id=lab-20261224-003450-932119192031-1973eb` and deleted `/tmp/xrl-lab-20261224-003450-932119192031-1973eb` on `ubuntu-rtx5060`, plus the temporary local `ollama-linux-amd64.tar.zst` archive.

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261224-003450-932119192031-1973eb/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Ollama packages llama.cpp behind a local CLI, native REST API, OpenAI-compatible HTTP endpoint, and Python/JavaScript SDKs so developers can download and run open-weight LLMs locally or offline.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Deployed official Ollama v0.40.25 (matching repo commit 4594b8a) in a hardened GPU Docker container on an RTX 5060 host (~1.7 GiB free VRAM), pulled gemma3:1b (806 MB), and verified CLI chat, native /api/chat, OpenAI /v1/chat/completions, Python SDK v0.6.5, and JS SDK v0.6.4. Warm generation reached 54.07 tok/s (552 tokens) and 104.93-105.73 tok/s (31-34 tokens) even under a 36%/64% CPU/GPU split, and a fresh --network=none container confirmed zero-internet inference succeeds after weights are downloaded.

### Highlights
- Fast startup and CUDA discovery: ollama serve v0.40.25 reached ready state in 2s and detected NVIDIA GeForce RTX 5060 (CUDA compute 12.0, driver 13.0) inside a non-root --cap-drop=ALL container.
- Strong warm throughput across APIs and SDKs: gemma3:1b hit 282.96 tok/s prompt eval and 54.07 tok/s generation on a 552-token /api/chat response, 105.73 tok/s via Python SDK v0.6.5, and 104.93 tok/s via JS SDK v0.6.4.
- Verified air-gapped inference: inside a fresh --network=none container where external HTTPS failed with exit 6, ollama serve started in 2s and returned HTTP 200 (done: true) from POST /api/chat.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| ollama_release_version | latest release | v0.40.25 (main commit 4594b8a) | Official Linux amd64 archive sha256 verified; extracted size 2.6G |
| server_startup_time | fast local startup | 2s (networked and --network=none) | Detected RTX 5060 CUDA compute 12.0, 7.5 GiB total / 1.6 GiB available VRAM |
| gemma3_1b_pull_time | local model download | 450s for 806 MB (769M on disk) | gemma4:e2b is 4.27 GiB and gemma4:latest/e4b is 6.13 GiB per registry manifests |
| cli_cold_chat_gemma3_1b | ollama run works locally | load 37.26s, prompt 0.58 tok/s (21 tok), eval 22.82 tok/s (38 tok), total 1m15.25s | First cold load on shared GPU; 36%/64% CPU/GPU split |
| rest_api_warm_chat_gemma3_1b | POST /api/chat stream:false returns valid response | HTTP 200, load 0.6ms, prompt 282.96 tok/s (15 tok), eval 54.07 tok/s (552 tok), total 10.26s | done=true, done_reason=stop |
| openai_compat_chat_completions | REST API for local integration | HTTP 200, 30 completion tokens (10 cached prompt tokens) | POST /v1/chat/completions returned accurate Rayleigh scattering answer |
| python_sdk_chat | pip install ollama works | ollama v0.6.5, 31 tokens at 105.73 tok/s | Run in disposable python:3.12-slim container |
| js_sdk_chat | npm i ollama works | ollama v0.6.4, 34 tokens at 104.93 tok/s | Run in disposable node:22-slim container |
| gpu_vram_delta_gemma3_1b | runs on laptop/consumer GPU | +695 MiB (5988 -> 6683 MiB used, 1015 MiB free) | ollama ps reported 911 MB footprint split 36%/64% CPU/GPU at default 4096 context |
| offline_airgapped_api_chat | runs with no internet | HTTP 200, external curl exit 6, load 36.22s, eval 19.12 tok/s (30 tok), total 73.90s | Fresh --network=none container using pre-downloaded /work/ollama-models |

### Self-Healing Fixes
- Official install.sh failed inside non-root container (exit 1: superuser permissions required) and timed out reaching GitHub redirects from the container.: Fetched scripts/install.sh via api.github.com to confirm the root check, then used Ollama's official manual-install Linux amd64 release archive instead. -> Confirmed expected non-root failure mode and transitioned cleanly to unprivileged archive install.
- GitHub release asset downloads stalled from the remote GPU host and local/claude-tokyo:ubuntu24 lacked zstd and git.: Shallow-cloned the repo and downloaded ollama-linux-amd64.tar.zst (v0.40.25) locally, verified SHA-256 against sha256sum.txt, and streamed zstd -dc | gzip -1 over SSH into tar -xzf - inside the container. -> Extracted 2.6G official v0.40.25 distribution cleanly in 1m33s without modifying host OS files.
- local/claude-tokyo:ubuntu24 lacked pip3/ensurepip and npm for SDK verification.: Ran official Python (ollama v0.6.5) and JS (ollama v0.6.4) client checks inside disposable hardened python:3.12-slim and node:22-slim containers sharing the Ollama container's network namespace. -> Both SDKs installed cleanly and returned valid responses at >104 tok/s.

### Setup Caveats & Gotchas
- No-internet only applies after initial downloads: the Linux release archive (1.76 GB) and model weights (806 MB for gemma3:1b; 4.27 GiB for gemma4:e2b; 6.13 GiB for gemma4:latest/e4b) require internet access first.
- The official install.sh exits 1 without root privileges (superuser permissions required); unprivileged containers must extract the manual release archive instead.
- Cold first-inference latency is substantial (~36-37s load and ~36s first prompt eval observed on both networked CLI and air-gapped API runs) before dropping to sub-millisecond load on warm requests.
- Tight free VRAM triggers automatic CPU/GPU splitting even for 1B models: with ~1.6-1.7 GiB free VRAM, gemma3:1b (911 MB runtime) ran at 36%/64% CPU/GPU rather than 100% GPU.
- README featured model gemma4:latest (6.13 GiB) and gemma4:e2b (4.27 GiB) exceed 1.7 GiB free VRAM and require substantially larger downloads (~7.5x and ~5.5x gemma3:1b, which took 450s here).
- Small 1B models are not ChatGPT-parity: gemma3:1b gave an inaccurate shortcut explanation on the cold CLI prompt before correctly describing Rayleigh scattering on subsequent prompts.

### Quote Tweet Draft
> Ollama lets devs run open-weight LLMs locally or offline via CLI, OpenAI-compatible API, and SDKs. The server starts in 2s and gemma3:1b hits 54 tok/s warm, though the first cold load took 37s.
> 
> Full hands-on test log & gotchas in the reply below.
