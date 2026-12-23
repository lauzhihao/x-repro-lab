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
