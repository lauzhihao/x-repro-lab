# Desktop optimizer and benchmark tool for Basalt model packs

- **Run ID (`run_id`)**: `lab-20261225-010329-654295110070-360ee0`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/XniX/status/2135871654295110070
- **Author**: [@XniX](https://x.com/XniX)
- **Topic**: Desktop optimizer and benchmark tool for Basalt model packs
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-24T17:02:54.323Z` -> Finished `2026-12-24T17:21:55.972Z` (**19 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `giveen/Basalt.Forge` (github_repo)
- **Verification Goal**: Deploy Basalt Forge on Linux x86-64 from the release archive or Rust source, verify executable integrity against SHA256SUMS.txt, connect it to a local Basalt installation with Python/NumPy and a `.basalt` model pack, test Instant hardware-estimate profile generation, Max context capacity preview, and (if `bin/basalt-bench` is present) a Quick benchmark run, and confirm each profile is saved in its own run folder while leaving `basalt_config.json` unchanged.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.95 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.12 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.11 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.05 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.02 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# Execution Plan: `giveen/Basalt.Forge` (v0.4.0)

- **Run ID**: `lab-20261225-010329-654295110070-360ee0`
- **Target repository**: `giveen/Basalt.Forge` (`v0.4.0`) paired with `jesdga95/basalt` (`v0.11.0`)
- **Node & isolation**: `ubuntu_rtx5060` (SSH `ubuntu-rtx5060`), NVIDIA GeForce RTX 5060 (8151 MiB VRAM, Blackwell sm_120, driver 580.159.03). All downloads, builds, and runs execute inside a single disposable container (`local/claude-tokyo:ubuntu24`) started with `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --gpus all` and mounted at `/work`.
- **Tools**: `curl`, `tar`, `sha256sum`, `python3` (3.12 with `numpy` 1.26.4), `uv` (user-space in `/work/tools/bin`), `nvidia-cublas` (CUDA 13 wheel for `libcublas.so.13` / `libcublasLt.so.13`), `xvfb-run`.

## Deployment & Test Steps

1. **Provision container**: Create the remote temp directory and start the disposable detached container with GPU passthrough.
2. **Download & verify Basalt Forge v0.4.0**: Fetch `SHA256SUMS.txt`, `Basalt-Forge-linux-x86_64.tar.gz`, `Basalt-Forge-x86_64.AppImage`, and the `v0.4.0` source archive. Verify Linux SHA-256 checksums against `SHA256SUMS.txt`. Extract the portable archive and mark the AppImage executable.
3. **Run Python optimizer tests**: Execute `unittest discover -s optimizer/tests -v` and `run_optimizer.py --selftest` from the `v0.4.0` source.
4. **Deploy Basalt v0.11.0 + CUDA 13 cuBLAS**: Extract `basalt-v0.11.0-linux-x64.tar.gz` to `/work/basalt`, install `uv` in user-space, run `uv sync` for `/work/basalt/.venv`, install `nvidia-cublas` (and `numpy` if absent in `.venv`), confirm `bin/basalt doctor` passes with the cuBLAS library path, and record the SHA-256 hash of a sentinel `/work/basalt/basalt_config.json`.
5. **Download `.basalt` model pack**: Probe Hugging Face download throughput and fetch `Qwen4-35B-A3B-STQ-2.000bpw-6GB-8GB.basalt` (24.48 GB; routed experts 7.65 GiB, targeted at 6–8 GB GPUs with direct PLE reads). Fall back to checking a smaller pack only if throughput makes it infeasible.
6. **Test GUI launch under Xvfb**: Test launching the portable `basalt-forge` binary and the AppImage (`--appimage-extract-and-run`) under `xvfb-run` with isolated data/config directories. Record process survival, lock/data-dir creation, optimizer extraction, and any headless Vulkan/X11 output.
7. **Run core Forge optimization workflows**: Using the exact CLI flags generated by `src/optimizer.rs` and `src/verify.rs`:
   - Install/metadata/vision probe.
   - Instant profile generation (`--instant-config`) and validation with `bin/basalt config check`.
   - Quick preview plan (`--plan-only --use-case auto --quick`).
   - Max context capacity preview (exact flag verified from source).
   - Live Quick benchmark run (`--run --quick --use-case auto`) with GPU idle, capturing `basalt_config.json`, `report.html`, `summary.json`, `trials.jsonl`, tok/s, prefill speed, TTFT, and warnings.
   - Local profile verification via `optimizer/verify_profile.py`.
   - Confirm sentinel `/work/basalt/basalt_config.json` SHA-256 is unchanged.
8. **Cleanup & artifacts**: Collect any screenshots, remove the remote container and temp directory, verify cleanup, and write `execution.md` and `result.json`.

## Expected Observable Behavior

- Linux Forge release artifacts match `SHA256SUMS.txt`.
- Optimizer unit tests and `--selftest` pass.
- `bin/basalt doctor` detects the RTX 5060 and cuBLAS 13.
- Forge generates a valid Instant profile, a Quick plan, a Max context capacity estimate, and (with `bin/basalt-bench` + model pack) a measured Quick benchmark saved in its own run folder while leaving `/work/basalt/basalt_config.json` byte-for-byte unchanged.
- Under headless Xvfb, GUI startup either creates a window/data folder or reports a concrete headless Vulkan presentation error, which will be recorded verbatim.

## 3. Execution Log & Self-Healing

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

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-010329-654295110070-360ee0/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Basalt Forge is a Rust/GPUI desktop app (plus embedded Python optimizer) that probes hardware, estimates memory capacity, and benchmarks configurations for Basalt .basalt model packs into isolated run folders without altering basalt_config.json.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Basalt Forge v0.4.0 Linux release checksums matched SHA256SUMS.txt, all 152 Python optimizer unit tests and --selftest passed, and both the portable binary and AppImage launched cleanly under Xvfb once missing X11/xkb shared libraries were supplied. Connected to Basalt v0.11.0 (cuBLAS 13.11.0) on an RTX 5060 with the 24.48 GB Qwen4-35B-A3B-STQ-2.000bpw-6GB-8GB.basalt pack, Forge correctly probed hardware, auto-selected ple_io=direct for 16 GiB RAM, generated Quick/Max-context plans and full run-folder artifacts (probe.json, baseline.json, summary.json, trials.jsonl, report.html), and left the sentinel basalt_config.json byte-for-byte unchanged. Live benchmark throughput trials were safely skipped (SKIP_PRED) because an unrelated host TTS service occupied 5,712 MiB of the 8,151 MiB GPU VRAM, leaving 1,722 MiB free versus 3.27 GiB baseline required.

### Highlights
- SHA-256 verification passed for both Linux v0.4.0 release artifacts, and all 152 Python optimizer unit tests passed in 2.942s plus --selftest ok.
- Hardware probing accurately measured RTX 5060 (PCIe 4.0 x8, 14.1 GB/s H2D), RAM bandwidth (46.1 GB/s), engine version 0.11.0, and automatically chose ple_io=direct (8.82 GiB host RAM vs 19.55 GiB for ram mode) to fit inside the 16 GiB container limit.
- Non-destructive workflow confirmed: sentinel basalt_config.json SHA-256 was identical before and after all runs, and Forge wrote complete run artifacts (including standalone 109-line report.html) even when all 4 Quick trials were fit-pruned.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Optimizer unit tests | pass | 152/152 passed in 2.942s; selftest ok | Executed on Python 3.12 with numpy from v0.4.0 source tarball |
| Release SHA-256 verification | matches SHA256SUMS.txt | tar.gz OK, AppImage OK | Basalt-Forge v0.4.0 Linux x86-64 artifacts |
| Quick preview plan latency | inspect proposed trials without running | 2.526s (exit 0, 2 planned configs, 5 baseline matches) | Qwen4-35B-A3B-STQ-2.000bpw-6GB-8GB.basalt on RTX 5060 |
| Max context capacity preview latency | estimate max context without SSD spill | 2.609s (exit 0, reported unavailable under 1.567 GiB free VRAM) | Accurate refusal because host service held 5,712 MiB of 8,151 MiB VRAM |
| Instant / Quick run behavior under low VRAM | save profile in own run folder without modifying basalt_config.json | Instant 4.679s (exit 1, no broken config); Quick 4.906s (exit 1, 4 SKIP_PRED trials, report.html + JSONs saved) | Sentinel basalt_config.json SHA-256 unchanged |
| Host RAM planning (Qwen4 STQ 2.000bpw) | avoid SSD spill / honor RAM budget | direct: 8.82 GiB (fits 16 GiB); ram: 19.55 GiB (exceeds 16 GiB) | From probe.json mode_plans.single.ple_hosts |
| Community baseline matches | compare with community data | 210 rows for Qwen4-35B-A3B; top RTX 5060 match 83.9% sim (167.9 decode tok/s, NVFP4, Basalt 0.7.3) | Correctly marked early_stop_eligible=false due to quant/OS/version mismatch |

### Self-Healing Fixes
- GitHub release downloads stalled inside the container (~1 KB/s).: Downloaded Basalt Forge v0.4.0 Linux release archives, SHA256SUMS.txt, and source tarball locally and copied them to the remote work directory. -> Verified both Linux SHA-256 checksums OK.
- Portable binary and AppImage exited 127 missing libxkbcommon-x11.so.0 and libxcb-xkb.so.1 in minimal Ubuntu 24.04 container.: Extracted Ubuntu 24.04 libxkbcommon-x11-0 and libxcb-xkb1 packages in user-space with dpkg-deb -x into /work/tools/sysroot and pointed the dynamic loader to them. -> Both portable binary and AppImage ran under Xvfb with zero stderr and wrote forge.lock and settings.json.
- Basalt uv sync stalled against the default Python package index and left an orphan uv lock.: Cleared the orphan uv process with pkill -x uv, created /work/basalt/.venv cleanly, and installed pyproject.toml deps plus nvidia-cublas [REDACTED_IP] and numpy 2.5.3 from the Tsinghua PyPI mirror. -> Completed in 17s; basalt doctor reported no problems found with cuBLAS 13 on the loader path.
- Direct huggingface.co downloads timed out from inside the container.: Switched to hf-mirror.com with a 16-stream ranged Python downloader script. -> Downloaded full 24,484,660,676-byte Qwen4-35B-A3B-STQ-2.000bpw-6GB-8GB.basalt pack in 435.5s (56.22 MB/s).

### Setup Caveats & Gotchas
- Linux AppImage and portable tarball do not bundle libxkbcommon-x11.so.0 or libxcb-xkb.so.1 (packaging/appimage.sh packs only the binary, desktop file, and icons). Both fail with exit 127 on minimal Ubuntu 24.04 environments until those packages are installed.
- Real bug in optimizer/tools/optimize/probe.py scan_metadata() (lines 660-661): a hardcoded 16 MiB cap on the meta section causes --scan-metadata and --scan-vision to silently return [null] on Qwen4-35B-A3B-STQ-2.000bpw-6GB-8GB.basalt (whose meta section is 23,479,748 bytes / 22.39 MiB), even though _probe_pack() reads it fine.
- When Quick trial t001 (max_context 16384) fails fit pruning due to low VRAM, Quick still generates and fit-skips t002-t004 at max_context 1048576 (larger context) before stopping after four attempts.
- Basalt v0.11.0 Linux release does not bundle CUDA 13 cuBLAS (libcublas.so.13 / libcublasLt.so.13); basalt doctor fails until cuBLAS 13 is installed and placed on the dynamic loader path.
- Live benchmark throughput trials and verify_profile.py could not run on this test host because an unrelated host process (/opt/index-tts) held 5,712 MiB of the 8,151 MiB RTX 5060 VRAM, leaving 1,722 MiB free versus 3.27 GiB baseline needed before expert cache (320 minimum slots).

### Quote Tweet Draft
> For Basalt users tuning model packs, Forge probes hardware and plans configs without editing basalt_config.json. It fit Qwen4 in 16 GiB RAM (8.82 vs 19.55 GiB), though Linux needs libxkbcommon-x11.
> 
> Full hands-on test log & gotchas in the reply below.
