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
