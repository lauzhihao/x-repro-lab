# Ollama: Local open-weight model runner and REST API

- **Run ID (`run_id`)**: `lab-20270101-013350-342772634090-ce9922`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/SCR01111/status/2138568342772634090
- **Author**: [@SCR01111](https://x.com/SCR01111)
- **Topic**: Ollama: Local open-weight model runner and REST API
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-31T17:33:01.951Z` -> Finished `2026-12-31T18:14:31.376Z` (**41.5 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `ollama/ollama` (github_repo)
- **Verification Goal**: Deploy Ollama in a disposable container or local environment on Linux, pull and run a small open-weight model fitting within 8GB VRAM, verify interactive CLI execution and the localhost:11434/api/chat REST endpoint, and confirm response generation via the Python or JavaScript client.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.99 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.92 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.06 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.04 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.04 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.05 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.02 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

# Hands-On Execution Log: `ollama/ollama`

- **Run ID**: `lab-20270101-013350-342772634090-ce9922`
- **Target**: `ollama/ollama` release `v0.40.26`
- **Node & Sandbox**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), disposable Docker container `local/claude-tokyo:ubuntu24` (`--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, `--gpus all`, workspace mounted at `/work`).
- **Host GPU**: NVIDIA GeForce RTX 5060 (8151 MiB total VRAM, driver `580.159.03`). Existing host GPU workloads left 1545–1546 MiB free VRAM at baseline; no host processes or containers were modified.

## 1. Container Launch & GPU Visibility

```bash
docker run -d --rm \
  --label xrl.run_id=lab-20270101-013350-342772634090-ce9922 \
  --name xrl-lab-20270101-013350-342772634090-ce9922 \
  --cap-drop=ALL \
  --security-opt=no-new-privileges \
  --pids-limit=256 \
  --memory=16g \
  --cpus=8 \
  --gpus all \
  -v /tmp/xrl-lab-20270101-013350-342772634090-ce9922:/work \
  -w /work \
  local/claude-tokyo:ubuntu24 \
  sleep infinity
docker exec xrl-lab-20270101-013350-342772634090-ce9922 \
  nvidia-smi --query-gpu=name,memory.total,memory.free,driver_version --format=csv,noheader
```

Output (exit `0`):
```text
NVIDIA GeForce RTX 5060, 8151 MiB, 1545 MiB, 580.159.03
```

## 2. README Installer Check & Container Prerequisites

```bash
python3 --version
command -v zstd || echo "zstd: MISSING"
command -v sudo || echo "sudo: MISSING"
command -v xz || echo "xz: MISSING"
curl -fsSL https://ollama.com/install.sh | sh
```

Output (installer exit `1`):
```text
Python 3.12.3
zstd: MISSING
sudo: MISSING
xz: MISSING
ERROR: This script requires superuser permissions. Please re-run as root.
```

The Linux installer (`install.sh`) checks for root/`sudo` and `zstd` (for `.tar.zst` extraction), so it cannot complete unattended inside an unprivileged minimal container.

## 3. Runtime & SDK Installation (with Self-Healing)

### Ollama `v0.40.26` Runtime
- Direct downloads of `ollama-linux-amd64.tar.zst` (1.76 GB) from GitHub Releases timed out / degraded to ~1.3 KB/s from the remote host, and direct Docker Hub access failed to connect.
- **Self-healing**: Downloaded the official `ollama/ollama:0.40.26` OCI layers (`layer[2]`, 19.4 MB binary; `layer[3]`, 3.36 GB runtime libraries) from a public OCI registry mirror using 16 parallel byte-range `curl` workers (after switching from Python `urllib`, which triggered HTTP `403` by forwarding the bearer header across the CDN redirect).
- Verified both SHA256 digests against the official OCI manifest and extracted `/work/ollama` in `78.7s` (layer 2 avg `7.7 MB/s`, layer 3 avg `71.9 MB/s`).

```text
layer[2] 19.4/19.4 MB (100.0%) avg=7.7 MB/s
layer[2] sha256 OK
layer[3] 3362.8/3362.8 MB (100.0%) avg=71.9 MB/s
layer[3] sha256 OK
total_elapsed=78.7s
```

Runtime footprint check:
```text
Warning: client version is 0.40.26
4.4G	/work/ollama
```

### Node.js & JavaScript SDK
- Downloaded Node.js `v22.24.0` (`node-v22.24.0-linux-x64.tar.xz`), verified SHA256, extracted into `/work/node` using Python `lzma` + `tarfile` (since `xz` was absent), and installed the official `ollama` npm package in `/work/js-test` (`2s`).
```text
v22.24.0
10.9.9
added 2 packages in 2s
ollama-js: 0.6.4
```

### Python SDK
- Creating `/work/venv` with `python3 -m venv --without-pip`, bootstrapping `pip 26.3.1` via `get-pip.py`, and installing `ollama` initially stalled on PyPI version backtracking after a `ReadTimeoutError`.
- **Self-healing**: Cancelled the stalled install and installed `ollama` from a public PyPI mirror with a 60s timeout (download peaked at `88.5 MB/s`).
```text
Successfully installed ... ollama-0.6.5 pydantic-2.14.4 ...
ollama-python: 0.6.5
```

## 4. Server Startup & GPU Discovery

Started `ollama serve` in the background bound to `localhost:11434` with isolated model storage under `/work/models` and polled `http://localhost:11434/api/version`.

```text
startup_seconds: 2.542
{"version":"0.40.26"}
```

Selected GPU discovery log lines:
```text
time=2026-12-31T17:46:39.232Z level=INFO source=runner.go:60 msg="discovering available GPUs..."
time=2026-12-31T17:46:41.661Z level=INFO source=types.go:32 msg="inference compute" id=0 filter_id=0 library=CUDA compute=12.0 name=CUDA0 description="NVIDIA GeForce RTX 5060" libdirs=ollama,cuda_v13 driver=13.0 pci_id=0000:01:00.0 type=discrete total="7.5 GiB" available="1.4 GiB"
time=2026-12-31T17:46:41.661Z level=INFO source=routes.go:2649 msg="vram-based default context" total_vram="7.5 GiB" default_num_ctx=4096
```

## 5. Model 1 Verification: `qwen2.5:0.5b` (397 MB)

Manifest sizes checked directly against `registry.ollama.ai`:
```text
gemma4:e2b    -> 4587156505 bytes (4.59 GB, 4.27 GiB), layers=6
gemma4:latest -> 6583656505 bytes (6.58 GB, 6.13 GiB), layers=6
gemma3:1b     -> 806067407 bytes (0.81 GB, 0.75 GiB), layers=4
qwen2.5:0.5b  -> 397821319 bytes (0.40 GB, 0.37 GiB), layers=4
```

### Pull & Cold/Warm CLI
- Initial pull command piped through `head -n 10` exited `141` (`SIGPIPE`) under strict shell pipefail; **self-healing**: re-ran redirecting progress output to a log file, resuming cleanly.
- Pull completed in `1167.12s` (`~0.34 MB/s` average from `registry.ollama.ai` on this host).

Baseline VRAM: `6152 MiB used, 1546 MiB free`.

Cold non-interactive run (`ollama run qwen2.5:0.5b "Explain in two concise sentences why the sky is blue." --verbose`):
```text
total duration:       1m15.980006703s
load duration:        30.269855489s
prompt eval count:    41 token(s)
prompt eval duration: 39.603311s
prompt eval rate:     1.04 tokens/s
eval count:           76 token(s)
eval duration:        6.104992s
eval rate:            12.45 tokens/s
```

`ollama ps` and `nvidia-smi` immediately after loading:
```text
NAME            ID              SIZE      PROCESSOR          CONTEXT    RUNNER      UNTIL
qwen2.5:0.5b    a8b0c5157701    468 MB    12%/88% CPU/GPU    4096       llamacpp    4 minutes from now
6681 MiB, 1017 MiB
```
(VRAM delta: `+529 MiB`; server log showed `offloaded 19/25 layers to GPU`, `CUDA0 model buffer size = 314.79 MiB`, `CUDA0 KV buffer size = 36.00 MiB`, `CUDA0 compute buffer size = 42.13 MiB`.)

Warm non-interactive run (`ollama run qwen2.5:0.5b "Why is the sky blue? Reply in one sentence." --verbose`):
```text
total duration:       2.167918736s
load duration:        1.929175913s
prompt eval count:    40 token(s)
prompt eval duration: 116.74ms
prompt eval rate:     342.64 tokens/s
eval count:           30 token(s)
eval duration:        120.135ms
eval rate:            249.72 tokens/s
```

### Interactive PTY CLI
Spawned `ollama run qwen2.5:0.5b` inside a Python pseudo-TTY, sent `"What is 17 * 23? Reply with only the number."`, and exited with `/bye`:
```text
PTY_RESPONSE: '371'
PTY_EXIT_CODE: 0
```
(Note: clean prompt/exit flow; the 0.5B model answered `371` instead of `391`.)

### REST API, OpenAI-Compatible API & Modelfile
`POST http://localhost:11434/api/chat` (`stream: false`):
```text
model: qwen2.5:0.5b
done: True done_reason: stop
load_s=0.001 prompt_eval=35tok/0.013s (2613.3 tok/s) eval=68tok/0.213s (319.7 tok/s) total_s=0.228
```

`POST http://localhost:11434/v1/chat/completions`:
```text
oai_model: qwen2.5:0.5b content: 'Tokyo' usage: {'prompt_tokens': 38, 'prompt_tokens_details': {'cached_tokens': 24}, 'completion_tokens': 3, 'total_tokens': 41}
```

Custom `Modelfile` (`FROM qwen2.5:0.5b` + haiku system prompt):
```text
writing manifest
success
Fireplaces warm,
Ports open, magic's near,
Linux dreams within.
```

### Context & Full GPU Offload Check
- With `num_ctx: 1024`: `ollama ps` reported `433 MB`, `5%/95% CPU/GPU`, `319.1 tok/s` (`35 tok / 0.110s`).
- With `num_gpu: 99`, `num_ctx: 4096`: server log confirmed `offloaded 25/25 layers to GPU` (`CUDA0 model buffer size = 373.73 MiB`, `CUDA0 KV buffer size = 48.00 MiB`), `ollama ps` reported **`481 MB`, `100% GPU`**, VRAM `6745 MiB used / 953 MiB free` (`+593 MiB` delta), and eval speed **`384.4 tok/s`** (`18 tok / 0.047s`).

### Python & JavaScript Clients (`qwen2.5:0.5b`)
- **Python (`ollama-python 0.6.5`)**:
  - Calling `response.message.content` (as shown in the repository README) failed with `AttributeError: 'dict' object has no attribute 'done'` / `has message attr: False` because `chat()` in `ollama/_client.py` returns a plain `dict` (`Mapping[str, Any]`).
  - Using dictionary indexing (`resp['message']['content']`) succeeded:
    ```text
    elapsed_s=0.350 done=True done_reason=stop
    prompt_eval=35tok/0.004s (8802.8 tok/s) eval=97tok/0.335s (289.7 tok/s)
    ```
- **JavaScript (`ollama-js 0.6.4`)**:
  - README ESM snippet (`response.message.content`) worked verbatim:
    ```text
    elapsed_s=0.254 done=true done_reason=stop
    prompt_eval=35tok/0.004s (8894.5 tok/s) eval=67tok/0.217s (309.1 tok/s)
    ```

## 6. Model 2 Verification: Gemma 4 E2B (`gemma-4-E2B-it-Q4_0.gguf`, 2.84 GB)

Because `registry.ollama.ai` blob downloads capped near ~0.3–1 MB/s from this host (making the 4.59 GB registry pull impractical within budget), we verified a real Gemma 4 E2B run via Ollama's documented GGUF import workflow:
- Downloaded `gemma-4-E2B-it-Q4_0.gguf` (`2,841,481,184 bytes`) from `ggml-org/gemma-4-E2B-it-GGUF` via a public Hugging Face GGUF mirror with 16 parallel byte-range requests (`100.0s`, avg `28.9 MB/s`), and verified SHA256 (`8e30dff3ac4c8434c49a7036fa15564bdbb6044e42bf04550bf1a096ad7e6a52`).
- Imported via `Modelfile` (`FROM /work/downloads/gemma-4-E2B-it-Q4_0.gguf`):
```text
import_seconds: 4.73
gemma4-e2b:latest    1623ebb7e953    2.8 GB
```
- Server log confirmed automatic template detection: `selected=renderer_parser renderer=gemma4 parser=gemma4` with `[completion tools thinking]`.

### REST API `/api/chat` (`stream: false`)
```text
error: None
model: gemma4-e2b done: True done_reason: stop
message keys: ['content', 'role', 'thinking']
content: 'The sky appears blue because of a phenomenon called Rayleigh scattering, where the atmosphere scatters shorter wavelengths of sunlight more effectively than longer ones. This scattering makes the blue light visible to our eyes from all directions above us.'
load_s=3.271 prompt_eval=28tok/0.167s (167.6 tok/s) eval=280tok/10.609s (26.4 tok/s) total_s=14.049
```

### GPU/CPU Split & VRAM
```text
NAME                 ID              SIZE      PROCESSOR          CONTEXT    RUNNER      UNTIL
gemma4-e2b:latest    1623ebb7e953    497 MB    81%/19% CPU/GPU    4096       llamacpp    4 minutes from now
6365 MiB, 1333 MiB
```
- Server log showed `offloaded 0/36 layers to GPU` with `sched_reserve: CUDA0 compute buffer size = 91.96 MiB` and CPU-mapped layer buffers + `CPU KV buffer size = 24.00 MiB` + `12.00 MiB`. Total VRAM delta over `6152 MiB` baseline was `+213 MiB`.

### CLI, Python & JavaScript Clients (`gemma4-e2b`)
- Initial `ollama run` inside `bash -s` consumed trailing stdin lines as prompt text (450 prompt tokens, `25.66 tok/s`); **self-healing**: re-ran with `< /dev/null` and ran Python/JS tests in a separate heredoc step.
- Clean CLI `ollama run gemma4-e2b "Say hello in one sentence." --verbose < /dev/null`:
```text
total duration:       8.296089033s
prompt eval count:    22 token(s), 181.337ms (121.32 tokens/s)
eval count:           195 token(s), 8.110903s (24.04 tokens/s)
```
(Includes streamed `Thinking... ...done thinking.` reasoning block before `Hello!`.)
- **Python (`ollama-python 0.6.5`)**: `"What is 17 * 23? Reply with only the number."` → `content='391'`, `thinking_len=476`, `elapsed_s=8.326`, `220 tok / 8.201s (26.8 tok/s)`.
- **JavaScript (`ollama-js 0.6.4`)**: `"Name the capital of France in one word."` → `content="Paris"`, `thinking_len=0`, `elapsed_s=0.171`, `2 tok / 0.039s (51.6 tok/s)`.

## 7. Cleanup Verification

```bash
docker rm -f xrl-lab-20270101-013350-342772634090-ce9922
rm -rf /tmp/xrl-lab-20270101-013350-342772634090-ce9922
docker ps -a --filter label=xrl.run_id=lab-20270101-013350-342772634090-ce9922 --format '{{.Names}}'
test ! -e /tmp/xrl-lab-20270101-013350-342772634090-ce9922 && echo CLEANUP_OK
```

Output:
```text
xrl-lab-20270101-013350-342772634090-ce9922
REMAINING_CONTAINERS:
CLEANUP_OK
```

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20270101-013350-342772634090-ce9922/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Ollama is a Go-based local model runner and REST/OpenAI-compatible server built on llama.cpp that lets developers pull or import open-weight LLMs and call them via CLI, HTTP API, Python, or JavaScript.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Deployed Ollama v0.40.26 inside an unprivileged Linux Docker container on an RTX 5060 (Blackwell compute 12.0, ~1.4 GiB free VRAM alongside an existing workload) and verified CUDA 13.0 GPU discovery in 2.54s startup. Small model qwen2.5:0.5b ran at 249.7-384.4 tok/s (100% GPU with num_gpu=99, +593 MiB VRAM) across CLI, interactive PTY, /api/chat, /v1/chat/completions, custom Modelfile, Python, and JavaScript clients. Imported gemma-4-E2B-it-Q4_0.gguf (2.84 GB) in 4.73s with automatic Gemma 4 renderer/thinking detection, running cleanly at 24.0-26.8 tok/s under hybrid CPU-mapped execution (+213 MiB VRAM).

### Highlights
- Fast CUDA 13.0 Blackwell (compute 12.0) detection on RTX 5060 with 2.542s server startup, hitting 384.4 tok/s eval on qwen2.5:0.5b (100% GPU, +593 MiB VRAM) and 319.7 tok/s via warm /api/chat.
- Full developer workflow verified end-to-end: CLI, interactive PTY (/bye exit 0), native /api/chat, OpenAI-compatible /v1/chat/completions with cached_tokens reporting, custom Modelfile, ollama-python 0.6.5, and ollama-js 0.6.4.
- Raw GGUF import of gemma-4-E2B-it-Q4_0.gguf (2.84 GB) took 4.73s and auto-selected Ollama's gemma4 renderer/parser with separate thinking and content fields, answering 17*23=391 accurately at 26.8 tok/s.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Server startup latency | not specified | 2.542 s | Measured until localhost:11434/api/version returned {"version":"0.40.26"} |
| Extracted runtime footprint | ~107 MB repo size | 4.4 GiB | Bundled Ollama v0.40.26 binary plus CUDA v12/v13 and CPU backend libraries |
| qwen2.5:0.5b pull time (397 MB) | not specified | 1167.12 s (~0.34 MB/s) | Constrained by registry.ollama.ai bandwidth from the test host |
| qwen2.5:0.5b cold CLI (--verbose) | not specified | 12.45 tok/s eval, 30.27 s load | 12%/88% CPU/GPU (19/25 layers on GPU, +529 MiB VRAM, num_ctx=4096) |
| qwen2.5:0.5b warm CLI (--verbose) | not specified | 249.72 tok/s eval, 342.64 tok/s prompt | 2.168 s total duration at default num_ctx=4096 |
| qwen2.5:0.5b warm REST /api/chat | stream: false endpoint works | 319.7 tok/s eval, 2613.3 tok/s prompt | 0.228 s total duration (68 output tokens) |
| qwen2.5:0.5b forced full GPU (num_gpu=99) | fits within <=8GB VRAM | 384.4 tok/s eval, 100% GPU | 25/25 layers on GPU, 481 MB model footprint, +593 MiB VRAM delta |
| qwen2.5:0.5b Python & JS clients | official client chat() works | 289.7 tok/s (Python 0.6.5), 309.1 tok/s (JS 0.6.4) | 0.350 s (Python) and 0.254 s (JS) end-to-end with prompt cache hit |
| Gemma 4 manifest sizes (registry) | ollama run gemma4 | 4.59 GB (e2b), 6.58 GB (latest/e4b) | Checked directly against registry.ollama.ai manifests |
| gemma4-e2b GGUF import time | Modelfile import supported | 4.73 s | 2.84 GB gemma-4-E2B-it-Q4_0.gguf (SHA256 verified) |
| gemma4-e2b REST /api/chat & CLI | Gemma 4 chat generation | 26.4 tok/s API, 24.04 tok/s CLI, 26.8 tok/s Python | 0/36 layers offloaded with 1.4 GiB free VRAM; +213 MiB VRAM for CUDA compute buffer; separate thinking field enabled by default |

### Self-Healing Fixes
- install.sh exited 1 inside unprivileged container (no sudo, no zstd); GitHub Releases and Docker Hub were unreachable or stalled from the remote host.: Fetched official ollama/ollama:0.40.26 OCI binary and library layers via 16 parallel curl byte-range requests from a public OCI registry mirror, verified manifest SHA256 digests, and extracted directly into /work/ollama. -> Resolved in 78.7 s (71.9 MB/s on runtime layer); verified CUDA 13.0 RTX 5060 support.
- Python urllib failed with HTTP 403 when following OCI CDN 302 redirects.: Switched byte-range layer downloads to curl so Authorization headers are stripped on cross-host redirects. -> Resolved; all chunks downloaded and passed SHA256 verification.
- pip install ollama stalled backtracking pydantic after ReadTimeoutError against default PyPI.: Cancelled the stalled install and re-ran pip install from a public PyPI mirror with --timeout 60. -> Installed ollama-python 0.6.5 cleanly (88.5 MB/s wheel download).
- Initial ollama pull qwen2.5:0.5b exited 141 (SIGPIPE) when piped into head -n 10 under pipefail.: Redirected progress output to a log file and re-ran ollama pull, resuming the partial blob. -> Completed pull and SHA256 verification cleanly.
- registry.ollama.ai capped throughput around ~0.3-1 MB/s from the host (making the 4.59 GB gemma4:e2b registry pull impractical within budget), and ollama run inside bash -s consumed trailing script stdin.: Downloaded SHA256-verified gemma-4-E2B-it-Q4_0.gguf (2.84 GB) in 100 s via 16 parallel byte-range requests from a public Hugging Face GGUF mirror and imported it via Modelfile; re-ran CLI with < /dev/null and ran SDK tests in a separate invocation. -> Verified real Gemma 4 E2B inference across REST API, CLI, Python, and JavaScript clients.

### Setup Caveats & Gotchas
- README install.sh fails in unprivileged minimal containers (requires root/sudo and zstd for .tar.zst extraction), and the extracted Linux CUDA runtime takes 4.4 GiB on disk rather than the ~107 MB repo size.
- ollama-python 0.6.5 returns a plain dict from chat() rather than an object with attributes, so the README snippet response.message.content raises AttributeError (use response['message']['content'] instead). ollama-js 0.6.4 matches the README snippet verbatim.
- Gemma 4 models are 4.59-6.58 GB on the Ollama registry (2.84 GB as Q4_0 GGUF) and emit a separate thinking reasoning trace by default (increasing token count and latency on simple prompts); with only ~1.4 GiB free VRAM, Ollama fell back to 0/36 layers on GPU while still keeping a 92 MiB CUDA compute buffer.
- Even for a 397 MB model (qwen2.5:0.5b), Ollama conservatively split 19/25 layers onto GPU under 1.4 GiB free VRAM; passing num_gpu=99 unlocked 25/25 layers (100% GPU) and boosted eval speed from 249.7-319.7 tok/s to 384.4 tok/s.
- Piping or scripting after ollama run inside bash -s causes ollama run to consume trailing stdin as prompt context unless stdin is redirected from /dev/null.

### Quote Tweet Draft
> Ollama lets builders run open-weight LLMs locally via CLI or OpenAI-compatible APIs. It booted in 2.54s and hit 384.4 tok/s on qwen2.5:0.5b, though the CUDA runtime takes 4.4 GiB on disk.
> 
> Full test log & gotchas: https://github.com/lauzhihao/x-repro-lab/issues/68
