# Execution Log: `giveen/Basalt.Forge` (v0.4.0)

- **Run ID**: `lab-20261225-010329-654295110070-360ee0`
- **Target**: `giveen/Basalt.Forge` `v0.4.0` (published `2026-12-22T18:38:12Z`) with `jesdga95/basalt` `v0.11.0` (`0.11.0 (14a54d7236)`, published `2026-12-23T04:11:09Z`)
- **Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), Intel Core i5-14400F, NVIDIA GeForce RTX 5060 (8151 MiB VRAM, Blackwell `sm_120`, driver `580.159.03`, CUDA `13.0`), disposable `local/claude-tokyo:ubuntu24` container (`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --gpus all`).

## 1. Release Integrity & Python Optimizer Test Suite

Direct GitHub release downloads from inside the container stalled (~1 KB/s), so the `v0.4.0` release assets and source tarball were fetched locally and copied into `/work/forge-release/`.

```bash
sha256sum -c -
# Basalt-Forge-linux-x86_64.tar.gz: OK
# Basalt-Forge-x86_64.AppImage: OK

sha256sum Basalt-Forge-linux-x86_64.tar.gz Basalt-Forge-x86_64.AppImage
# 036724ba0ba81633464b3cbf5d7db3618cce2874daddb637b06ca3f0ded59897  Basalt-Forge-linux-x86_64.tar.gz
# a24ced3d10fd0c1899e336ca03cb9eb16efde2ddaccf1abfc37f314cc52f454d  Basalt-Forge-x86_64.AppImage
```

`SHA256SUMS.txt` also listed the Windows binary (`6cab1dbe27dd47b3fef3d3f2dd277297dada1268c89a0eb706ee710eacbb5284  basalt-forge.exe`, not executed on Linux).

Extracted portable binary size: `13,539,296` bytes (`/work/forge-portable/basalt-forge`).

Official optimizer unit tests and self-test:

```bash
python3 -m unittest discover -s /work/forge-src/optimizer/tests -v
# Ran 152 tests in 2.942s
# OK

python3 /work/forge-src/optimizer/run_optimizer.py --selftest
# basalt-optimize selftest: ok
```

## 2. GUI Launch Check Under Xvfb (Portable Binary & AppImage)

Initial launch failed for both artifacts because `libxkbcommon-x11.so.0` (and subsequently `libxcb-xkb.so.1`) were missing in the minimal Ubuntu 24.04 container:

```text
/work/forge-portable/basalt-forge: error while loading shared libraries: libxkbcommon-x11.so.0: cannot open shared object file: No such file or directory
portable_exit=127

/tmp/appimage_extracted_cd3c6daba77490fc81ecb9db946720b0/AppRun: error while loading shared libraries: libxkbcommon-x11.so.0: cannot open shared object file: No such file or directory
appimage_exit=127
```

Confirmed in `/work/forge-src/packaging/appimage.sh`: the AppImage build copies only `target/release/basalt-forge` (as `AppRun`), `basalt-forge.desktop`, `basalt-forge.png`, and `basalt-forge.svg` without bundling X11/xkb shared libraries.

**Self-healing #1**: Extracted Ubuntu 24.04 `libxkbcommon-x11-0_1.6.0-1build1_amd64.deb` and `libxcb-xkb1_1.15-1ubuntu2_amd64.deb` into `/work/tools/sysroot` using `dpkg-deb -x` (no root required) and added `/work/tools/sysroot/usr/lib/x86_64-linux-gnu` to the dynamic loader search path. All shared libraries resolved cleanly.

Re-test under `xvfb-run -a -s "-screen 0 1440x960x24"` with isolated data and config directories:

```text
portable_exit=124  (stayed alive for full 10s timeout, zero stderr)
Created: /work/forge-data/Basalt Forge/forge.lock
Created: /work/forge-data/Basalt Forge/settings.json

appimage_exit=124  (stayed alive for full 8s timeout, zero stderr)
Created: /work/forge-data2/Basalt Forge/forge.lock
Created: /work/forge-data2/Basalt Forge/settings.json
```

Default `settings.json` confirmed `depth: "Quick"`, `reuse: false`, `logging: false`, and window geometry `1280x800` at `(48, 48)`. Screenshot utilities (`xwd`, `import`, `scrot`, `xdotool`) were not present in the container image.

## 3. Basalt v0.11.0 + CUDA 13 cuBLAS Setup

Extracted `basalt-v0.11.0-linux-x64.tar.gz` into `/work/basalt` (`bin/basalt` 272M, `bin/basalt-bench` 1.1M, `bin/basalt-device` 1.3M, `bin/basalt-vision` 2.5M) and installed `uv 0.14.0` into `/work/tools/bin`.

**Self-healing #2**: Initial `uv sync` hung against the default Python package index, and a subsequent attempt blocked on the orphaned `uv` lock. Cleared the orphan with `pkill -x uv`, created `/work/basalt/.venv` on CPython `3.12.3`, and installed `pyproject.toml` dependencies plus `nvidia-cublas==[REDACTED_IP]` and `numpy==2.5.3` via the Tsinghua PyPI mirror in 17 seconds.

`basalt doctor` before adding the cuBLAS 13 directory to the dynamic loader path:

```text
basalt doctor: the NVIDIA driver 580.159.03 (CUDA 13.0)
basalt doctor: GPU 0 RTX 5060 (12.0)
basalt doctor: error: cuBLAS 13 did not load (libcublasLt.so.13: cannot open shared object file: No such file or directory)
basalt doctor: error: a problem above stops `basalt serve`
```

`basalt doctor` with `/work/basalt/.venv/lib/python3.12/site-packages/nvidia/cu13/lib` on the dynamic loader path:

```text
basalt doctor: the NVIDIA driver 580.159.03 (CUDA 13.0)
basalt doctor: GPU 0 RTX 5060 (12.0)
basalt doctor: cuBLAS 13.11.0 (/work/basalt/.venv/lib/python3.12/site-packages/nvidia/cu13/lib/libcublas.so.13)
basalt doctor: warning: video input is off (no FFmpeg libraries found ...)
basalt doctor: RAM: 31 GiB total, 24 GiB available
basalt doctor: Python 3.12.3 (/work/basalt/.venv/bin/python) with the packages uv.lock pins
basalt doctor: port 8080 on loopback is free
basalt doctor: no problems found
```

Created sentinel `/work/basalt/basalt_config.json` (valid Basalt v2 config) and verified it:

```text
191437a15e54c587d2ca6def2749a368010597a582ed55b1ee4c36a20732b9db  /work/basalt/basalt_config.json
basalt config check: {"file": "/work/basalt/basalt_config.json", "ok": true, "errors": []}
```

## 4. Model Pack Download (`Qwen4-35B-A3B-STQ-2.000bpw-6GB-8GB.basalt`)

**Self-healing #3**: Direct `huggingface.co` connections timed out from the container; probing `hf-mirror.com` gave `5.52 MB/s` single-stream and `19.97 MB/s` with 8 streams. Using a 16-stream ranged Python downloader (`/work/tools/dl_model.py`), the full 6–8 GB tier pack downloaded cleanly:

```text
DONE: /work/basalt/models/Qwen4-35B-A3B-STQ-2.000bpw-6GB-8GB.basalt (24484660676 bytes) in 435.5s
(average 56.22 MB/s)
```

## 5. GPU Contention Discovery on Test Host

Before running Forge workflows, `nvidia-smi` showed an existing unrelated host service occupying most of the RTX 5060 VRAM (left untouched):

```text
NVIDIA GeForce RTX 5060, 5976 MiB used, 1722 MiB free, 8151 MiB total, 0 % util
PID 2748: /opt/index-tts/.venv/bin/python  5712 MiB
```

`basalt-device` confirmed `7.517 GiB` total / `1.567 GiB` (`1,682,571,264` B) free VRAM on `device 0: NVIDIA GeForce RTX 5060 (sm_120)`.

## 6. Basalt Forge Core Optimizer Workflows

Executed `/work/forge-src/optimizer/run_optimizer.py` using `/work/basalt/.venv/bin/python` with cuBLAS 13 on the dynamic loader path.

### 6.1 Metadata & Vision Scan (Bug Caught)

```text
--scan-metadata  -> [null]
--scan-vision    -> [null]
```

Root cause verified in `/work/forge-src/optimizer/tools/optimize/probe.py` lines 660–661:

```python
if mf.section("meta")[1] > (16 << 20):
    return None
```

For `Qwen4-35B-A3B-STQ-2.000bpw-6GB-8GB.basalt`, `mf.section("meta")` returned `(24461180928, 23479748)` — a **`23,479,748`-byte (`22.39 MiB`)** metadata section, exceeding the hardcoded `16 MiB` limit. `scan_vision()` delegates to `scan_metadata()`, so both silently return `None`. By contrast, `_probe_pack()` (used during planning/runs) parses the exact same pack successfully (`arch: qwen4exp`, `model: Qwen4-35B-A3B`, `quant: STQ`, `has_vision: true`, `has_ple: true`, `has_mtp: true`, `has_dflash2: true`, `context_length: 1048576`).

### 6.2 Instant Profile Generation

```text
instant_exit=1 elapsed=4.679s
{"error": "no fitting config found: --max-context 32768: its KV leaves the main card's expert cache 0 slots, a token needs 320"}
```

Retried with `--max-ctx 4096 --min-kv nvfp4 --no-vision`:

```text
instant_small_exit=1
{"error": "no fitting config found: --max-context 4096: its KV leaves the main card's expert cache 0 slots, a token needs 320"}
```

No `basalt_config.json` was written (fail-safe).

### 6.3 Quick Preview Plan (`--plan-only --use-case auto --quick --json`)

```text
plan_auto_exit=0 elapsed=2.526s
pack_identity: Qwen4-35B-A3B / qwen4exp / STQ / Qwen4-35B-A3B-STQ-2.000bpw-6GB-8GB
baseline_matches: 5 (from bundled community.jsonl, top similarity 83.9%)
planned_configs: 2 (anchor: max_context 16384, kv int8, ple_io direct, drafter dflash2, spec 8; candidate 2: max_context 1048576, kv_resident 65536)
ram_reserve_mib: 1265, vram_reserve_mib levels: [256, 512, 700]
placement_support: {"peer": false, "split": false}
```

### 6.4 Max Context Preview Capacity (`--plan-only --use-case max-context --quick --json`)

```text
plan_maxctx_exit=0 elapsed=2.609s
memory_context: {"reason": "Basalt could not confirm a window within available GPU and system memory."}
```

### 6.5 Live Quick Run (`--run --quick --use-case auto --json`)

```text
quick_exit=1 elapsed=4.906s
[t001] SKIP_PRED tg=0 pp=0 ctx=16384 (0s) · --max-context 16384: its KV leaves the main card's expert cache 0 slots, a token needs 320
[t002] SKIP_PRED tg=0 pp=0 ctx=1048576 (0s) · --max-context 1048576: its KV leaves the main card's expert cache 0 slots, a token needs 320
[t003] SKIP_PRED tg=0 pp=0 ctx=1048576 (0s) · --max-context 1048576: its KV leaves the main card's expert cache 0 slots, a token needs 320
[t004] SKIP_PRED tg=0 pp=0 ctx=1048576 (0s) · --max-context 1048576: its KV leaves the main card's expert cache 0 slots, a token needs 320
Stopping Quick after four attempts.
No successful benchmark trials. [t004] --max-context 1048576: its KV leaves the main card's expert cache 0 slots, a token needs 320
```

All diagnostic run artifacts were still generated inside `/work/forge-runs/quick/`: `baseline.json` (5,089 B), `probe.json` (31,428 B), `report.html` (6,946 B, 109 lines, title `Qwen4-35B-A3B · quick · Basalt Forge`), `summary.json` (8,108 B, 294 lines), `trials.jsonl` (2,832 B), `stdout.json`, and `stderr.log`.

**Memory planner breakdown captured from `probe.json` (`mode_plans.single`)**:
- Hardware probed: `Intel Core i5-14400F` (10 cores reported), `16,384 MiB` RAM total / `12,649 MiB` available, `46.1 GB/s` RAM bandwidth, RTX 5060 `PCIe 4.0 x8`, `14.1 GB/s` H2D bandwidth, `145 W` power limit, `8,151 MiB` total / `1,722 MiB` free VRAM.
- GPU requirement (`--max-context 8192 --kv fp16`): `weights` `2,732,589,056 B` (2.55 GiB), `runtime` `435,160,044 B` (405 MiB), `workspace` `184,080,088 B` (176 MiB), `kv` `163,785,216 B` (156 MiB, 22,020 B/token), `reserve` `570,425,344 B` (544 MiB), `used` `3,515,614,404 B` (3.27 GiB) before expert cache (minimum 320 slots).
- Host RAM comparison (`ple_hosts`):
  - `ple_io: "direct"`: `8,210,350,080 B` experts + `1,258,336,620 B` pinned + `0 B` PLE = **`9,468,686,700 B` (8.82 GiB)** vs `16,671,891,456 B` (15.53 GiB) available -> fits, and Forge automatically chose `direct`.
  - `ple_io: "ram"`: adds `11,520,258,048 B` (10.73 GiB) PLE = **`20,988,944,748 B` (19.55 GiB)** -> exceeds 16 GiB RAM.
- Top community baselines matched (`210` total rows for `Qwen4-35B-A3B`):
  - `Donian-kor` (sim `83.9`, `NVFP4`, `int8`, `1x RTX 5060`, Basalt `0.7.3`): `167.9` decode tok/s, `7,259.9` prefill 16k tok/s
  - `anon5060` (sim `81.6`, `NVFP4`, `int8`, `1x RTX 5060`, Basalt `0.8.0`): `165.2` decode tok/s, `5,567.9` prefill 16k tok/s
  - Correctly marked `early_stop_eligible: false` (similarity < 90, different quant, OS, engine version).

Because no trial fit the remaining `1.567 GiB` free VRAM, live `verify_profile.py` inference could not be executed without disturbing the unrelated host TTS service.

## 7. Non-Destructive Config Check & Cleanup

```bash
sha256sum /work/basalt/basalt_config.json
# 191437a15e54c587d2ca6def2749a368010597a582ed55b1ee4c36a20732b9db  /work/basalt/basalt_config.json
```

Exact match with the pre-run hash. Remote container `xrl-lab-20261225-010329-654295110070-360ee0` and remote temp dir were removed and confirmed gone (`REMOVED_OK`, zero matching containers). Local download scratch was also deleted.
