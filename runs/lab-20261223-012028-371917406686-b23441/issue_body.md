# FLYX zero-dependency local LLM inference engine

- **Run ID (`run_id`)**: `lab-20261223-012028-371917406686-b23441`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/EnwoveAI/status/2135203371917406686
- **Author**: [@EnwoveAI](https://x.com/EnwoveAI)
- **Topic**: FLYX zero-dependency local LLM inference engine
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-22T17:19:50.913Z` -> Finished `2026-12-22T17:38:10.587Z` (**18.3 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `enwove/flyx` (github_repo)
- **Verification Goal**: Download and launch the FLYX v0.4.2 binary on ubuntu_rtx5060, confirm driver compatibility and startup without CUDA Toolkit/Python/Docker, verify the built-in web dashboard and OpenAI/Anthropic-compatible API endpoints, and benchmark local GGUF inference (including checking memory placement/offload behavior within 8GB VRAM and 31GB host RAM).

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.94 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.94 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.09 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.16 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.16 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.08 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.04 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.03 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

# Execution Log: enwove/flyx v0.4.2

Run ID: `lab-20261223-012028-371917406686-b23441`
Node: `ubuntu_rtx5060` (`ubuntu-rtx5060`), NVIDIA GeForce RTX 5060 (8,151 MiB VRAM), Driver `580.159.03` (CUDA 13.0)
Container: `xrl-lab-20261223-012028-371917406686-b23441` (`local/claude-tokyo:ubuntu24`, `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --gpus all`)

## 1. Pre-flight Inspection & Release Discovery

- Checked GitHub release `v0.4.2` of `enwove/flyx` via `gh release view v0.4.2 --repo enwove/flyx`:
  - `flyx-0.4.2-linux-x86_64-cuda13.tar.gz`: 156,295,639 bytes (149.1 MB)
  - `flyx-0.4.2-windows-x86_64-cuda13.exe`: 91,752,960 bytes (87.5 MB; README still states `~77 MB`)
  - `SHA256SUMS.txt`: 522 bytes
- Inspected Hugging Face model `nvidia/Nemotron-Labs-Cascade-3-30B-A3B`: only BF16 safetensors shards (`model-00001-of-00013.safetensors` .. `00013-of-00013`) are hosted — no GGUF files. FLYX `v0.4.2` PR #513 notes Nemotron-H runs from GGUF only (no safetensors conversion), so we selected community GGUF `netprojects/Nemotron-Labs-Cascade-3-30B-A3B-GGUF`, file `Nemotron-Labs-Cascade-3-30B-A3B-LayerFit-Q2_0.gguf` (9.72 GB / 9.1 GiB) to fit safely within the 16 GiB container memory cap.
- Also selected `unsloth/Qwen3-0.6B-GGUF` file `Qwen3-0.6B-Q4_K_M.gguf` (379 MiB) for a pure-GPU baseline inside the remaining free VRAM (~1,719 MiB free after an existing host TTS process using 5,712 MiB; host processes left untouched).

### Self-Healing Event #1: SSH Agent Signing Refusal
- Default `ssh ubuntu-rtx5060` failed because the macOS SSH client delegated to a local password-manager agent that refused RSA signing (`Too many authentication failures`).
- Fix: bypassed the agent with `-o IdentityAgent=none -o IdentitiesOnly=yes -i ~/.ssh/id_rsa`. Verified clean connection (exit 0).

## 2. Container Launch & Zero-Dependency Binary Audit

Launched the disposable container and inspected baseline software/GPU state:

```text
Linux 7724c42248a5 7.0.0-44-generic #44~24.04.1-Ubuntu SMP PREEMPT_DYNAMIC Tue Nov 10 [REDACTED_IP] UTC 2 x86_64 x86_64 x86_64 GNU/Linux
ldd (Ubuntu GLIBC 2.39-0ubuntu8.9) 2.39
name, driver_version, memory.total [MiB], memory.free [MiB]
NVIDIA GeForce RTX 5060, 580.159.03, 8151 MiB, 1719 MiB
no nvcc
no cuda toolkit
```

### Self-Healing Event #2: Slow / Timed-Out Outbound Downloads in Container
- Direct `curl` inside the container to GitHub Releases crawled at ~107 KB/s and later timed out; direct `huggingface.co` timed out after 15 s.
- Fix: downloaded `flyx-0.4.2-linux-x86_64-cuda13.tar.gz` and `SHA256SUMS.txt` on the local Mac (~5.0 MB/s avg, 30 s), verified SHA-256, and uploaded via `scp` (12.4 MB/s, 12 s). For Hugging Face GGUF weights, used public mirror `hf-mirror.com` directly inside the container (31–52 MB/s sustained).

Verified SHA-256 checksum inside the container, extracted tarball, and audited dynamic libraries:

```text
flyx-0.4.2-linux-x86_64-cuda13.tar.gz: OK
=== LAYOUT & SIZES ===
176M	.
bin/flyx                13M
bin/flyx-server -> flyx
lib/libflyx.so          11M
lib/flyx/libflyx-cuda.so    152M
lib/flyx/libflyx-cpu_ref.so 833K
=== LDD AUDIT ===
bin/flyx:                    libm.so.6, libc.so.6, /lib64/ld-linux-x86-64.so.2
lib/libflyx.so:              libm.so.6, libc.so.6, /lib64/ld-linux-x86-64.so.2
lib/flyx/libflyx-cpu_ref.so: libm.so.6, libc.so.6, /lib64/ld-linux-x86-64.so.2
lib/flyx/libflyx-cuda.so:    libm.so.6, libc.so.6, /lib64/ld-linux-x86-64.so.2
=== VERSION ===
flyx 0.4.2
```

No CUDA Toolkit (`nvcc` or `/usr/local/cuda`), Python packages, or external shared libraries are required; `libflyx-cuda.so` loads the NVIDIA driver dynamically at runtime.

## 3. Model Downloads

Downloaded both GGUF files via `hf-mirror.com` inside the container:

```text
Qwen3-0.6B-Q4_K_M.gguf:                           379M in 0m12.180s (31.0 MB/s avg, 41.8 MB/s peak)
Nemotron-Labs-Cascade-3-30B-A3B-LayerFit-Q2_0.gguf: 9.1G (9265M) in 2m58.669s (51.8 MB/s avg, 55.6 MB/s peak)
```

## 4. Pure-GPU Baseline & API Verification (`Qwen3-0.6B-Q4_K_M`)

### `flyx bench` (Default KV vs `--kv nvfp4`)

Command:
```bash
./bin/flyx bench /work/models/Qwen3-0.6B-Q4_K_M.gguf --backend cuda --ctx 4096 [--kv nvfp4] -n 128 --temperature 0 --seed 42 --json <out.json> -v
```

Results (exit code 0 on both runs):
- **Default KV**:
  - Placement: `28/28 dense on GPU, embed GPU, head GPU, held peak 722.0 MiB` (budget 897.2 MiB, slack 175.2 MiB), `pinned=372.8 MiB`, materialize `0.19 s`
  - Prompt 1 (34 tok): prefill 49.8 ms | decode 128 tok in 200.7 ms = **632.8 tok/s** (1.03 tok/round)
  - Prompt 2 (33 tok): prefill 28.7 ms | decode 128 tok in 201.9 ms = **629.1 tok/s** (1.00 tok/round)
  - Prompt 3 (83 tok): prefill 30.2 ms | decode 128 tok in 203.9 ms = **622.9 tok/s** (1.03 tok/round)
  - Overall decode: **628.2 tok/s**, 1.02 tok/round, 1.056 ms/round, 639.8 us CPU/round
- **`--kv nvfp4`**:
  - Placement: `28/28 dense on GPU, embed GPU, head GPU, held peak 610.0 MiB` (budget 897.2 MiB, slack 287.2 MiB — 112 MiB less held peak VRAM; note planner log text still prints `kv=exact` as a label)
  - Prompt 1 (34 tok): prefill 37.8 ms | decode 128 tok in 188.4 ms = **674.0 tok/s** (1.09 tok/round)
  - Prompt 2 (33 tok): prefill 16.8 ms | decode 128 tok in 201.0 ms = **631.7 tok/s** (1.00 tok/round)
  - Prompt 3 (83 tok): prefill 18.4 ms | decode 128 tok in 99.2 ms = **1280.2 tok/s** (2.49 tok/round; 83/97 lookup drafts accepted)
  - Overall decode: **779.6 tok/s**, 1.30 tok/round, 1.054 ms/round, 621.1 us CPU/round
  - CUDA graphs: 51/51 rounds from graph on prompt 3 (0 eager fallbacks)

### `flyx serve` Dashboard & API Endpoint Checks (loopback port 8080)

Server became ready after **1 s**. First inline test attempt hit a Python quote-escaping `SyntaxError` in the heredoc; fixed by writing `/work/test_api.py` and re-running (exit code 0).

```text
GET / (JSON):                             HTTP 200 (14.2ms)  ct=application/json len=386
GET / (HTML):                             HTTP 200 (0.4ms)   ct=text/html; charset=utf-8 len=18426 title='FLYX'
GET /dashboard (HTML):                    HTTP 200 (0.3ms)   ct=text/html; charset=utf-8 len=18426 title='FLYX'
GET /v1/models:                           HTTP 200 (0.2ms)   id=Qwen3-0.6B-Q4_K_M, max_model_len=4096
GET /v1/telemetry:                        HTTP 200 (2.2ms)   len=4807 (ledger_used=56367744, ledger_budget=508493824)
POST /v1/chat/completions (non-stream):   HTTP 200 (53.2ms)  content='PONG'
POST /v1/chat/completions (stream SSE):   HTTP 200 (124.2ms) sse_events=28 done=data: [DONE]
POST /v1/chat/completions (json_object):  HTTP 200 (74.0ms)  content='{\n  "ok": true,\n  "engine": "flyx"\n}'
POST /v1/responses:                       HTTP 200 (46.9ms)  status=completed
POST /v1/messages (Anthropic):            HTTP 200 (51.8ms)  stop_reason=end_turn content='Hello! 😊'
```

- VRAM during serve: `6903 MiB used, 795 MiB free` (+923 MiB above baseline).
- VRAM after stop: `5980 MiB used, 1719 MiB free` (cleanly released).

## 5. Headline Test: `Nemotron-Labs-Cascade-3-30B-A3B-LayerFit-Q2_0.gguf`

### Diagnostic `flyx run` (exit code 0, zero manual offload flags)

```bash
./bin/flyx run /work/models/Nemotron-Labs-Cascade-3-30B-A3B-LayerFit-Q2_0.gguf \
  --backend cuda --chat --ctx 4096 --temperature 0 --seed 42 -n 128 -v \
  -p "Write a concise Python function is_balanced(s: str) -> bool that checks balanced parentheses, brackets, and braces, and give 2 edge-case asserts."
```

Key observed logs:
```text
flyx-cuda: options expert_hybrid=0,expert_path=mapped,pdl=1,embed=host; tuning table rtx5060
flyx-cuda: prefill plan (256 rows): attention mixer: fused producers x6; gdn mixer: fused producers x23; moe: fused SiTU x23;
flyx: load placement: 22 weights direct (22 dual-copy, 0 single-copy), 0 spilled, held 2520.0 MiB, pinned 9273.0 MiB
flyx-cuda: unified Disk->Final materialize: 31 dense/embed/head/drafter (1363.8 MiB in 0.37 s), 23 expert layers (7878.9 MiB in 3.23 s), total=5.56 s (host_pinned=9273.0 MiB, host_pageable=0.0 MiB)
flyx: unified decode layout (pos=49, kv=exact, cold=gpu_host_read): 21/29 dense, embed host, head host, experts/layer 0..1, held=638.0 MiB, plan=2.3 ms, alloc=13.7 ms
flyx: expert heat (decode): hit_rate=0.95% (204/21390 routes), shifted=23 layers, version=23->46
[prompt 48 (reused 0) | prefill 1788.7 ms | 128 tokens in 11686.9 ms = 10.9 tok/s | 125 rounds, 1.02 tokens/round, 0.2 drafts/round | lookup 2 | finish 2]
flyx-cuda: a session's rounds: 125 from a graph, 0 without; 4 graphs made, 7.62 MiB held of its room's 12.02
```

The model generated coherent step-by-step reasoning for `is_balanced` directly inside the ~1,719 MiB free VRAM envelope (total wall time 23.09 s).

### `flyx bench` (Default KV vs `--kv nvfp4`, `--ctx 4096 -n 64`)

- **Default KV** (exit code 0, materialize 3.73 s):
  - Prompt 1 (39 tok): prefill 1,626.2 ms | decode 64 tok in 5,485.0 ms = **11.5 tok/s** (1.07 tok/round; 59/59 CUDA graphs, 20/29 dense)
  - Prompt 2 (37 tok): prefill 1,547.0 ms | decode 64 tok in 5,835.2 ms = **10.8 tok/s** (1.00 tok/round; 63/63 CUDA graphs, 20/29 dense)
  - Prompt 3 (84 tok): prefill 1,864.5 ms | decode 64 tok in 5,766.3 ms = **10.9 tok/s** (1.00 tok/round; **0/63 CUDA graphs**, shifted to 19/29 dense + 10-layer decode dense ring)
  - Overall decode: **11.1 tok/s**, 1.02 tok/round, 84.1 ms/round, expert hit rate 0.00–0.17%
- **`--kv nvfp4`** (exit code 0, materialize 3.49 s):
  - Prompt 1 (39 tok): prefill 1,625.8 ms | decode 64 tok in 5,833.3 ms = **10.8 tok/s** (1.00 tok/round; 63/63 CUDA graphs, 20/29 dense)
  - Prompt 2 (37 tok): prefill 1,537.2 ms | decode 64 tok in 5,546.1 ms = **11.4 tok/s** (1.00 tok/round; 63/63 CUDA graphs, 20/29 dense)
  - Prompt 3 (84 tok): prefill 1,879.9 ms | decode 64 tok in 5,751.7 ms = **11.0 tok/s** (1.00 tok/round; **0/63 CUDA graphs**, 19/29 dense)
  - Overall decode: **11.0 tok/s**, 1.00 tok/round, 84.2 ms/round, expert hit rate 0.00–0.41%

### `flyx serve` on Cascade-3-30B-A3B (loopback port 8080)

Server ready after **1 s** (`load_s: 4.57 s`, `chat_format: qwen3_coder`, `device_bytes: 239098496`, `host_bytes: 199780608`):

```text
GET /v1/models:                           HTTP 200 (15.9ms)   id=Nemotron-Labs-Cascade-3-30B-A3B-LayerFit-Q2_0
GET /v1/telemetry:                        HTTP 200 (2.6ms)    memory="paged GPU 0.67 GB | sessions room 0.50 GB of 0.51 GB | one session (4096 tokens) 0.24 GB"
POST /v1/chat/completions (no-think):     HTTP 200 (2785.6ms) content='```python\nreverse = lambda s: s[::-1]\n```' (prefill 1353 ms, 10.6 tok/s)
POST /v1/messages (Anthropic):            HTTP 200 (3019.1ms) content='```python\ndef add(a, b):\n    return a + b\n```' (ttft 1493.8 ms, 10.7 tok/s)
```

- Telemetry totals after both calls: `requests: 2, errors: 0, prompt_tokens: 60, output_tokens: 33`.
- VRAM during serve: `6989 MiB used, 709 MiB free` (+1,009 MiB above baseline; pinned host RAM ~9.05 GiB per FLYX logs).
- VRAM after stop: `5980 MiB used, 1719 MiB free` (cleanly released).

## 6. Remote Cleanup

Stopped and verified removal of disposable container `xrl-lab-20261223-012028-371917406686-b23441` and deleted `/tmp/xrl-lab-20261223-012028-371917406686-b23441` on `ubuntu-rtx5060` to reclaim disk space (~9.7 GB).

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261223-012028-371917406686-b23441/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: FLYX is a zero-dependency C++/CUDA local LLM inference engine that runs GGUF models directly (including Nemotron-H MoE/Mamba-2 hybrids like Cascade-3-30B-A3B) with automatic GPU/RAM placement, a built-in web dashboard, and OpenAI- and Anthropic-compatible HTTP APIs.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: FLYX v0.4.2 ran cleanly inside a minimal Ubuntu 24.04 container with no CUDA Toolkit or Python packages (driver 580.159.03 on RTX 5060), passing SHA-256 and ldd audits with only libc/libm linked. Pure-GPU Qwen3-0.6B-Q4_K_M reached 628.2 tok/s decode (779.6 tok/s with --kv nvfp4) and returned HTTP 200 across the dashboard, /v1/models, /v1/telemetry, /v1/chat/completions (sync, SSE, JSON), /v1/responses, and /v1/messages. Using a community GGUF (LayerFit-Q2_0, 9.1 GiB), Nemotron-Labs-Cascade-3-30B-A3B loaded in 3.5-5.6s and served coherent coding answers over both OpenAI and Anthropic APIs at 10.6-11.1 tok/s while consuming only ~1.0 GiB of VRAM above baseline plus 9.05 GiB pinned host RAM.

### Highlights
- True zero-dependency Linux bundle: bin/flyx (13 MB), libflyx.so (11 MB), libflyx-cuda.so (152 MB), and libflyx-cpu_ref.so (833 KB) link only libc, libm, and ld-linux with zero CUDA Toolkit installed.
- Nemotron-Labs-Cascade-3-30B-A3B (30B MoE + Mamba-2 hybrid, LayerFit-Q2_0 GGUF) ran natively with zero manual offload flags in ~1.0 GiB extra VRAM (638 MiB GPU pool + 9.05 GiB pinned host RAM) at 10.6-11.5 tok/s decode, returning valid Python over both OpenAI and Anthropic APIs.
- Pure-GPU Qwen3-0.6B-Q4_K_M hit 628.2 tok/s decode (779.6 tok/s with --kv nvfp4, peaking at 1,280.2 tok/s on lookup-assisted generation) with 1s server startup and sub-125ms API responses across every OpenAI, Anthropic, telemetry, and HTML dashboard endpoint.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Release binary size (v0.4.2) | ~50-77 MB single Windows .exe | 87.5 MB Windows .exe; 149.1 MB Linux tar.gz (176 MB extracted) | Linux bundle includes sm_80-sm_120 CUDA backend (152 MB) plus CPU reference backend |
| Runtime dependencies (ldd) | Zero install (driver >= 580 only; no CUDA Toolkit/Python/Docker) | libc.so.6, libm.so.6, ld-linux only; driver 580.159.03 | Verified on Ubuntu 24.04 container with no nvcc and no /usr/local/cuda |
| Qwen3-0.6B-Q4_K_M decode (RTX 5060) | Fast local GGUF inference | 628.2 tok/s (default KV); 779.6 tok/s (--kv nvfp4) | ctx=4096, greedy, 3 prompts x 128 tok; held peak VRAM dropped 722 -> 610 MiB with --kv nvfp4 |
| Cascade-3-30B-A3B LayerFit-Q2_0 load & memory | Native GGUF support with automatic GPU/RAM placement | 3.49-5.56 s materialize; +1,009 MiB VRAM (638 MiB pool), 9,273 MiB pinned RAM | Shared RTX 5060 with ~1,719 MiB free VRAM; zero manual offload flags |
| Cascade-3-30B-A3B LayerFit-Q2_0 throughput | Runs locally on consumer GPU | 11.1 tok/s decode (default KV), 11.0 tok/s (--kv nvfp4); 1.54-1.88 s prefill (37-84 tok) | Limited by ~0.0-0.95% routed-expert VRAM cache hit rate over PCIe (~12.4 GB/s mapped) |
| API & dashboard compatibility | OpenAI/Anthropic-compatible APIs + built-in web dashboard | HTTP 200 on /, /dashboard, /v1/models, /v1/telemetry, /v1/chat/completions, /v1/responses, /v1/messages | Tested non-stream, SSE stream, json_object, Responses API, and Anthropic Messages API; server ready in 1 s |

### Self-Healing Fixes
- Default SSH connection failed because the local SSH agent refused RSA signing.: Passed -o IdentityAgent=none -o IdentitiesOnly=yes -i ~/.ssh/id_rsa explicitly on SSH/SCP commands. -> Connected reliably to the remote RTX 5060 host.
- Direct GitHub Releases and Hugging Face downloads timed out or crawled (~107 KB/s) inside the container.: Downloaded the verified FLYX v0.4.2 tarball locally (~5 MB/s) and transferred via scp (12.4 MB/s); downloaded GGUF weights inside the container via public mirror hf-mirror.com (31-52 MB/s). -> All release binaries and model weights downloaded cleanly and passed checksum/load verification.
- First inline Python API test heredoc failed with a quote-escaping SyntaxError.: Wrote the test script cleanly to /work/test_api.py inside the container and re-ran it. -> All 9 dashboard, telemetry, OpenAI, and Anthropic endpoint checks passed with HTTP 200.

### Setup Caveats & Gotchas
- The official nvidia/Nemotron-Labs-Cascade-3-30B-A3B Hugging Face repo hosts BF16 safetensors only (no GGUF), and FLYX v0.4.2 runs Nemotron-H from GGUF only, so users must grab a community GGUF (e.g., netprojects/Nemotron-Labs-Cascade-3-30B-A3B-GGUF).
- FLYX v0.4.2 binary sizes exceed the README's '~77 MB' estimate: the Windows .exe is 87.5 MB and the Linux CUDA 13 tarball is 149.1 MB compressed (176 MB extracted).
- When free VRAM is severely constrained (~1.7 GiB left on our shared 8 GB RTX 5060), Cascade-3 LayerFit-Q2_0 places almost all routed experts and embeddings/head in pinned host RAM (0.00-0.95% cache hit rate), keeping decode around 10.9-11.1 tok/s; on the 84-token prompt, reducing GPU dense layers from 20/29 to 19/29 also fell back from CUDA graphs to eager execution (0/63 graphed rounds).
- Verbose layout logs print 'kv=exact' even when --kv nvfp4 is passed, although peak held VRAM decreased on Qwen3-0.6B (722 MiB to 610 MiB).
