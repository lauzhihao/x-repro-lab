# GMAtari: Standardized Atari RL Benchmark Framework

- **Run ID (`run_id`)**: `lab-20261223-003900-209598005745-b9edf1`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/ID_AA_Carmack/status/2135405209598005745
- **Author**: [@ID_AA_Carmack](https://x.com/ID_AA_Carmack)
- **Topic**: GMAtari: Standardized Atari RL Benchmark Framework
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-22T16:38:15.718Z` -> Finished `2026-12-22T17:16:32.345Z` (**38.3 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `Keen-Technologies/atari_benchmark` (github_repo)
- **Verification Goal**: Clone Keen-Technologies/atari_benchmark, build and start the default Docker container, execute the bundled agent_scratch smoke test for 1 instance and 10,000 frames, run atari_analyze.py with --save_rolling and atari_plot.py on the generated rolling_400k.npy file, and verify that the agent, benchmark harness, analysis, and plotting pipeline work as documented.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.92 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.09 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.19 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.05 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.02 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# Hands-On Review Plan: Keen-Technologies/atari_benchmark (GMAtari)

## Scope & Target
- Run ID: `lab-20261223-003900-209598005745-b9edf1`
- Repository: `https://github.com/Keen-Technologies/atari_benchmark` (HEAD commit `bb796ec0cc5f` on `main`)
- Node: `ubuntu_rtx5060` (NVIDIA GeForce RTX 5060, 8,151 MiB VRAM, driver `580.159.03`)
- Disposable container: `local/claude-tokyo:ubuntu24` (Python 3.12.3, uid 1000, `curl`, `libz`, `libstdc++`, GPU passthrough via `--gpus all`) with strict isolation flags (`--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, bind-mounted strictly at `/tmp/xrl-lab-20261223-003900-209598005745-b9edf1:/work`).

## Environment Replication Strategy
The repository `Dockerfile` builds on `nvcr.io/nvidia/pytorch:26.11-py3` and installs `requirements.txt` (`ale-py==0.12.1`, `numpy>=2.1,<2.2`). Because sandbox rules disallow building arbitrary host Docker images outside the allowed base images, we replicate the runtime inside the allowed disposable container using a user-space virtual environment (`/work/.venv`):
1. Unpack the `main` tarball of `Keen-Technologies/atari_benchmark` into `/work/atari_benchmark`.
2. Bootstrap `uv` inside the container and create `/work/.venv` with Python 3.12.
3. Install PyTorch CUDA 12.8 wheels (for RTX 5060 Blackwell `sm_120` support), exact repo `requirements.txt`, and `matplotlib` (required by `atari_plot.py`).
4. Note the dependency gap (`requirements.txt` omits `torch` and `matplotlib` because it assumes the NGC base image) as a developer-experience caveat.

## Exact Test Steps
1. **Environment & ROM verification**: Check versions (`python`, `torch`, `ale_py`, `numpy`, `matplotlib`), run a CUDA matmul sanity check on RTX 5060, and verify all 32 ROMs in `atari_bench.game_list` are loadable via `ale_py.roms.get_rom_path`.
2. **Documented Quick Start smoke test**:
   - `python atari_run.py agent_scratch --instances 1 --cycle_frames 10000 --experiment scratch_test`
   - `python atari_analyze.py atari_results/scratch_test --save_rolling`
   - `python atari_plot.py atari_results/scratch_test/rolling_400k.npy`
3. **Extended verification**:
   - Multi-game comparison (`agent_random` vs `agent_scratch`) across 4 games (`alien`, `amidar`, `assault`, `asterix`) at 50k frames/game (scaled down to 25k if smoke test FPS makes 50k slow), followed by comparative `atari_analyze.py` and `atari_plot.py`.
   - Binary log inspection with `atari_dump.py` on `atari_frames.i32` and `atari_episodes.i32`.
   - Standalone CPU-capable harness invocation via `atari_bench.py agent_random`, plus verifying `atari_run.py` behavior with no visible GPU.
   - VRAM scaling probe for `agent_scratch.Agent` at `total_frames` = 10k, 50k, and 400k on the 8,151 MiB RTX 5060.
4. **Artifact inspection & cleanup**: Copy generated PNG plots to local `out/screenshots/`, visually inspect them, remove remote temporary workspace, and confirm zero leftover containers.

## Expected Observable Behavior
- All 32 Atari ROMs load cleanly through `ale_py`.
- The Quick Start smoke test completes with exit code 0, writes binary logs (`atari_frames.i32`, `atari_episodes.i32`), produces `rolling_400k.npy`, and renders `rolling_400k.png`.
- Comparative 4-game run produces per-game RPM, win:loss ratio, geometric mean, and a readable comparison chart (`compare_4g.png`).
- `agent_scratch` VRAM probe reveals real memory scaling up to the standard 400k-frame budget on an 8 GB GPU.

## 3. Execution Log & Self-Healing

# Execution Log: Keen-Technologies/atari_benchmark (GMAtari)

- Run ID: `lab-20261223-003900-209598005745-b9edf1`
- Target repo: `https://github.com/Keen-Technologies/atari_benchmark` (`main` at commit `bb796ec0cc5f`, committed `2026-12-22T13:34:54Z`: `benchmark: fix life-loss tracking when ALE life count increases`)
- Hardware: `ubuntu_rtx5060` host — NVIDIA GeForce RTX 5060 (8,151 MiB total VRAM, driver `580.159.03`)
- Isolation: Disposable Docker container `local/claude-tokyo:ubuntu24` (`--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, bind-mounted at `/work`)

## 1. Repository Inspection & Environment Setup

Before running, the repo structure and core scripts (`Dockerfile`, `docker_build.sh`, `docker_run.sh`, `requirements.txt`, `atari_bench.py`, `atari_run.py`, `atari_analyze.py`, `atari_plot.py`, `atari_dump.py`, `agent_scratch.py`, `agent_random.py`) were inspected.

Key observations from source:
- `requirements.txt` pins only `ale-py==0.12.1` and `numpy>=2.1,<2.2`.
- `Dockerfile` bases on `nvcr.io/nvidia/pytorch:26.11-py3`, which provides PyTorch and CUDA; `matplotlib` (imported lazily by `atari_plot.py`) is not listed in `requirements.txt`.
- Per sandbox rules, instead of building the multi-GB NGC image on host via `./docker_build.sh`, the `main` tarball was unpacked inside the allowed disposable container and dependencies were installed into `/work/.venv` using user-space `uv 0.14.0`:
  - `torch==2.11.0+cu128` (from the PyTorch CUDA 12.8 wheel index for Blackwell `sm_120` support)
  - `requirements.txt` (`ale-py==0.12.1`, `numpy==2.1.3`)
  - `matplotlib==3.11.2`

Environment verification output (duration `18m17s` including wheel downloads, exit code `0`):
```text
python: 3.12.3
torch: 2.11.0+cu128 cuda_ver: 12.8 cuda_avail: True
device: NVIDIA GeForce RTX 5060 capability: (12, 0)
ale_py: 0.12.1
numpy: 2.1.3
matplotlib: 3.11.2
cuda_matmul_ok: 18.03962516784668
roms_total: 32, missing: 0
```
All 32 canonical games in `atari_bench.game_list` resolved cleanly via `ale_py.roms.get_rom_path`.

## 2. Documented Quick Start Smoke Test

Note on host access: an interim SSH agent refusal occurred on the first Quick Start attempt and was resolved by running SSH with agent forwarding disabled and explicit key identity (`id_rsa`), requiring no changes to the repository or container.

Executed the exact Quick Start sequence inside the GPU container (`cd /work/atari_benchmark`, exit code `0`):

```bash
/work/.venv/bin/python atari_run.py agent_scratch --instances 1 --cycle_frames 10000 --experiment scratch_test
/work/.venv/bin/python atari_analyze.py atari_results/scratch_test --save_rolling
/work/.venv/bin/python atari_plot.py atari_results/scratch_test/rolling_400k.npy
```

Key outputs:
```text
[atari_run] experiment       : agent_scratch -> scratch_test
[atari_run] GPUs             : ['0']
[atari_run] instances        : 1
[atari_run] seeds / instance : 1
[atari_run] total instances  : 1
[atari_run] parallel capacity: 1
[atari_run] launch instance=0 gpu=0 dir=atari_results/scratch_test/0
[atari_run] finish instance=0 gpu=0 pid=64 rc=0 SUCCESS
[atari_run] gpu=0 cooling down for 5s
[atari_run] progress 1 / 1 complete
[atari_run] completed experiment 'scratch_test'
[atari_run] results in: atari_results/scratch_test
wall_seconds_atari_run: 129.511
```

Inner harness log (`atari_results/scratch_test/0/stdout.txt`):
```text
A.L.E: Arcade Learning Environment (version 0.12.1+8a8fafb)
[Powered by Stella]
agent_args: {}
loading alien
scratch_test/0::alien frame:   2433   84/s ep:   0, 2433=  270 ep_avg:  270.0 min_avg: 399.5
scratch_test/0::alien frame:   4860   83/s ep:   1, 2427=  260 ep_avg:  265.0 min_avg: 392.6
scratch_test/0::alien frame:   7537   83/s ep:   2, 2677=  210 ep_avg:  246.7 min_avg: 353.5
completed in 0:02:03.829655
```

Artifact sizes under `atari_results/scratch_test/0`:
- `atari_episodes.i32`: 48 bytes
- `atari_frames.i32`: 240,000 bytes (10,000 records × 24 bytes)
- `atari_states.bin`: 108,990 bytes
- `games.txt`: 320 bytes (32 canonical game names)
- `stdout.txt`: 416 bytes

Analysis output (`wall_seconds_analyze: 0.135`):
```text
atari_results/scratch_test: 1 instances, 1 cycles, 1 seeds
rolling output: atari_results/scratch_test/rolling_400k.npy (10000, 2)
Total experiment length: 10k frames
Rewards per minute (final 400k frames)
                 scratch_test
                  -------
alien               428.4
----------------
GEOMETRIC MEAN      428.4
```

`rolling_400k.npy` check:
- shape `(10000, 2)`, dtype `float32`, size `79K`
- min `1.0`, max `1322.8345947265625`, final row `[428.3999938964844, 428.3999938964844]`, `nan_count: 0`

Plot output (`wall_seconds_plot: 1.22`):
- `atari_results/scratch_test/rolling_400k.png` (`58K`, `1400x840`, `RGBA`)

## 3. CPU-Only Harness Check, `atari_dump.py`, and VRAM Scaling Probe

### 3.1 `atari_run.py` Without GPU & Direct `atari_bench.py` on CPU
Running without `--gpus all`:
```text
--- atari_run.py without GPU ---
ERROR: no GPUs visible
atari_run_nogpu_rc=1

--- direct atari_bench.py CPU run ---
loading ms_pacman
num_actions: 18
direct_random/0::ms_pacman frame:   1649 11509/s ep:   0, 1649=  220 ep_avg:  220.0 min_avg: 480.3
direct_random/0::ms_pacman frame:   3610 10651/s ep:   1, 1961=  200 ep_avg:  210.0 min_avg: 418.8
direct_random/0::ms_pacman frame:   5051 10716/s ep:   2, 1441=  160 ep_avg:  193.3 min_avg: 413.4
direct_random/0::ms_pacman frame:   7436 9310/s ep:   3, 2385=  370 ep_avg:  237.5 min_avg: 459.9
direct_random/0::ms_pacman frame:   9453 10860/s ep:   4, 2017=  150 ep_avg:  220.0 min_avg: 418.9
completed in 0:00:01.041419
wall_seconds_direct_random: 1.173
```
`atari_run.py` refuses to launch without visible NVIDIA GPUs even for the NumPy-only `agent_random`, whereas invoking `atari_bench.py` directly runs `agent_random` on CPU at ~9,602 FPS overall (~10,700 FPS steady state).

### 3.2 Binary Artifact Decoding (`atari_dump.py`)
```bash
/work/.venv/bin/python atari_dump.py atari_results/scratch_test/0/atari_episodes.i32
/work/.venv/bin/python atari_dump.py atari_results/scratch_test/0/atari_frames.i32
```
Decoded `atari_episodes.txt`:
```text
2433 270 0
4860 260 0
7537 210 0
10000 450 0
```
Sum of episode scores including the partial final episode at frame 10,000 is `270 + 260 + 210 + 450 = 1190`, and `1190 / (10000 / 3600) = 428.4` RPM, matching `atari_analyze.py` exactly.

First 10 lines of `atari_frames.txt`:
```text
game_index taken_action reward end_of_episode agent_action crc32
0 0 0 0 14 1793064283
0 14 0 0 14 3763322006
0 14 0 0 14 2686390176
0 14 0 0 14 3763322006
0 14 0 0 8 2686390176
0 8 0 0 8 445467897
0 8 0 0 8 2400250698
0 8 0 0 8 114762117
0 8 0 0 9 2400250698
```

### 3.3 `agent_scratch` VRAM Scaling Probe
Instantiated `agent_scratch.Agent` (`num_actions=18`) with `total_frames` of `10_000`, `50_000`, and `400_000` (running 40 synthetic steps with a reward at step 5):
```text
total_frames=  10000: OK init_MiB=350.5 after_40steps_MiB=641.0 peak_MiB=1165.2
total_frames=  50000: FAILED OutOfMemoryError: CUDA out of memory. Tried to allocate 16.00 MiB. GPU 0 has a total capacity of 7.52 GiB of which 32.94 MiB is free.
total_frames= 400000: FAILED OutOfMemoryError: CUDA out of memory. Tried to allocate 6.10 GiB. GPU 0 has a total capacity of 7.52 GiB of which 468.94 MiB is free.
```
Checking host GPU usage immediately afterward via `nvidia-smi`:
```text
memory.total [MiB], memory.used [MiB], memory.free [MiB], utilization.gpu [%]
8151 MiB, 5980 MiB, 1719 MiB, 0 %
```
Important context: 5,980 MiB of the shared host RTX 5060 was already occupied by another host workload during this probe, so only 1,719 MiB was free. That host contention explains why `50_000` failed. Independently of host contention, the exact allocation math from `agent_scratch.py` shows the default `400_000`-frame `observation_buffer` (`uint8` `[400000, 128, 128]`) alone requires **6,250.0 MiB (6.10 GiB)** on CUDA, plus ~29 MiB for `action_buffer`/`reward_buffer` and ~1.0 GiB observed non-buffer peak (`1165.2 - 157.0 = 1008.2 MiB`), totaling **~7.1 GiB minimum** — leaving very little headroom on an 8,151 MiB (7.52 GiB CUDA-usable) GPU even when completely idle.

## 4. Multi-Game Comparison (`agent_random` vs `agent_scratch`, 4 Games × 10k Frames)

Because `agent_scratch` ran at ~81 FPS in the smoke test (123.8s per 10k frames), the 4-game comparison used `--instances 4 --cycle_frames 10000 --gpu_cooldown 1` (`alien`, `amidar`, `assault`, `asterix`) instead of 50k frames to stay well within time budget. Exit code `0`, total duration `7m44s`:

- `random_4g` wall time: `8.835s` (includes 4s total cooldown; per-instance inner durations `0.831s`–`1.369s`, mid-run `7,768`–`13,287` FPS)
- `scratch_4g` wall time: `453.391s` (includes 4s total cooldown; per-instance inner durations: `alien 121.99s`, `amidar 82.76s` [faster because training is skipped while `reward_seen` is false], `assault 121.29s`, `asterix 121.01s`; steady state `83`–`84` FPS)
- Determinism verified: `scratch_4g/0` (`alien`) reproduced `scratch_test/0` (`428.4` RPM and identical episode log `frame: 7537 ep: 2, 2677= 210 ep_avg: 246.7 min_avg: 353.5`).

Comparative `atari_analyze.py` output:
```text
atari_results/random_4g: 4 instances, 1 cycles, 1 seeds
rolling output: atari_results/random_4g/rolling_10k.npy (10000, 2)
atari_results/scratch_4g: 4 instances, 1 cycles, 1 seeds
rolling output: atari_results/scratch_4g/rolling_10k.npy (10000, 2)
Total experiment length: 10k frames
Rewards per minute (final 10k frames)
                 random_4gscratch_4g     
                  ------- -------     
alien               295.2   428.4  0.4
amidar                1.8    28.1  2.7
assault             483.8   400.7 -0.2
asterix             918.0   864.0 -0.1
----------------
WIN:LOSS RATIO                    2: 2
GEOMETRIC MEAN      123.9   254.0     
```
Minor formatting note: `random_4gscratch_4g` column headers run together when experiment names exceed 8 characters.

Comparison plot:
```bash
/work/.venv/bin/python atari_plot.py \
  atari_results/random_4g/rolling_10k.npy \
  atari_results/scratch_4g/rolling_10k.npy \
  --label agent_random --label agent_scratch \
  --title "GMAtari 4-Game Rolling Geometric Mean RPM (10k frames/game)" \
  --output atari_results/compare_4g.png
```
Generated `atari_results/compare_4g.png` (`94K`).

## 5. Visual Verification & Cleanup

Both plots were copied locally and visually inspected:
- `/tmp/xrl-lab-20261223-003900-209598005745-b9edf1/out/screenshots/rolling_400k.png` (`1400x840`, legible curve peaking near 1,323 RPM early and settling at 428.4 RPM at 10k frames)
- `/tmp/xrl-lab-20261223-003900-209598005745-b9edf1/out/screenshots/compare_4g.png` (legible two-series curve with legend showing `agent_scratch` rising around frame 3.4k to finish at 254.0 vs `agent_random` at 123.9)

Remote workspace `/tmp/xrl-lab-20261223-003900-209598005745-b9edf1` was removed and `docker ps -a` filtered by the run label confirmed zero leftover containers.

## 6. Self-Healing Events
1. **SSH agent refusal during Quick Start launch**: Local SSH agent timed out/refused signing `id_rsa`; resolved by passing `-o IdentityAgent=none -o IdentitiesOnly=yes -i ~/.ssh/id_rsa` on subsequent SSH/SCP commands. All remote commands succeeded cleanly.
2. **Host GPU VRAM contention during 50k/400k probe**: Another workload on the shared RTX 5060 held 5,980 MiB of 8,151 MiB during Step 4B; recorded accurately rather than modifying host processes, and paired with exact buffer math for the 400k requirement.

### Screenshots

![compare_4g.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261223-003900-209598005745-b9edf1/screenshots/compare_4g.png?raw=1)
![rolling_400k.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261223-003900-209598005745-b9edf1/screenshots/rolling_400k.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261223-003900-209598005745-b9edf1/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Standardizes single-stream Atari RL benchmarking by owning the ALE loop, CRC-checked binary logging, reward-per-minute (RPM) scoring, geometric-mean aggregation, and plotting across 32 games.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Unpacked Keen-Technologies/atari_benchmark (commit bb796ec0cc5f) in an isolated RTX 5060 container with PyTorch 2.11.0+cu128, ale-py 0.12.1, numpy 2.1.3, and matplotlib 3.11.2, confirming all 32 canonical ROMs load cleanly. The documented Quick Start smoke test (agent_scratch on alien, 10k frames) completed end-to-end through atari_run.py, atari_analyze.py --save_rolling, and atari_plot.py with 428.4 RPM in 129.5s total (80.8 FPS inner harness), and a 4-game comparison gave 254.0 vs 123.9 geometric-mean RPM for agent_scratch vs agent_random (2:2 win:loss). All utilities (atari_dump.py, standalone CPU atari_bench.py) worked cleanly, with practical setup caveats around undeclared torch/matplotlib deps, GPU-only launcher gating, and agent_scratch VRAM/throughput scaling.

### Highlights
- Clean minimal harness design: all 32 canonical Atari ROMs resolve out of the box via ale-py 0.12.1, and binary episode/frame logs decode cleanly with atari_dump.py matching RPM math exactly (1190 / (10000/3600) = 428.4 RPM including the partial final episode).
- Deterministic reproduction confirmed across separate runs: scratch_4g instance 0 (alien, 10k frames) matched the Quick Start scratch_test score (428.4 RPM) and episode boundaries identically.
- Fast pure-harness ceiling and crisp tooling: direct atari_bench.py with agent_random ran at ~9,600-10,700 FPS on CPU (0.83s-1.37s per 10k frames), and headless atari_analyze.py (0.135s) plus atari_plot.py (1.22s) produced clean comparison curves.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Canonical ROM availability | 32 benchmark games | 32/32 loadable (0 missing) | Verified via ale_py.roms.get_rom_path with ale-py 0.12.1 |
| Quick Start smoke test (agent_scratch, alien, 10k frames) | Runs harness, analyze, and plot pipeline | 129.511s wall (123.830s inner, ~81-84 FPS), 428.4 RPM | Includes 5s default GPU cooldown in atari_run.py; rolling_400k.npy (10000, 2) float32; rolling_400k.png 1400x840 RGBA |
| Analysis & plotting latency | N/A | 0.135s (atari_analyze.py), 1.22s (atari_plot.py) | Measured on 1-instance 10k-frame experiment |
| 4-game comparison (10k frames/game, alien/amidar/assault/asterix) | Geometric mean RPM aggregation | agent_scratch 254.0 vs agent_random 123.9 GM RPM (win:loss 2:2) | 2.05x higher GM RPM even at 10k frames; wall time 453.391s (scratch) vs 8.835s (random) with 1s cooldown |
| CPU harness throughput (agent_random, ms_pacman, 10k frames) | N/A | 1.041s inner (~9,602 FPS overall, ~10,700 FPS steady state) | Invoked directly via atari_bench.py without GPU |
| agent_scratch VRAM footprint (num_actions=18) | N/A (400k frames default) | 10k frames: 350.5 MiB init / 1165.2 MiB peak; 400k observation_buffer alone needs 6.10 GiB | 50k and 400k probes OOMed because 5,980/8,151 MiB of the shared host RTX 5060 was already in use; even idle, 400k is ~7.1 GiB+ on a 7.52 GiB CUDA-usable 8 GB GPU |
| Projected 32-game x 400k-frame wall time (single RTX 5060) | Standard 32 games x 400k frames | ~43-44 hours estimated at ~81-83 FPS | Extrapolated from 121-124s per 10k frames on alien/assault/asterix; amidar ran faster initially because training pauses until first reward |

### Self-Healing Fixes
- Interim SSH agent refused signing local id_rsa key during Step 3 launch: Passed -o IdentityAgent=none -o IdentitiesOnly=yes -i ~/.ssh/id_rsa on SSH/SCP commands -> Resolved; all remaining remote execution and cleanup commands succeeded
- Shared host RTX 5060 had 5,980 MiB of 8,151 MiB already occupied during the 50k/400k VRAM probe: Measured free/used VRAM via nvidia-smi without disturbing host workloads and reported both empirical 10k usage and exact 400k buffer math -> Documented accurately without false repo attribution

### Setup Caveats & Gotchas
- requirements.txt only pins ale-py==0.12.1 and numpy>=2.1,<2.2; PyTorch (for agent_scratch) and matplotlib (for atari_plot.py) are omitted because the Dockerfile assumes nvcr.io/nvidia/pytorch:26.11-py3.
- atari_run.py exits with 'ERROR: no GPUs visible' on CPU-only machines even for the NumPy-only agent_random; invoke atari_bench.py directly for CPU runs.
- agent_scratch pre-allocates its entire uint8 observation buffer [total_frames, 128, 128] on GPU VRAM (6.10 GiB alone at 400k frames), leaving minimal margin on 8 GB GPUs when combined with model, target network, AdamW state, and activations.
- atari_run.py applies a default 5-second GPU cooldown sleep between instances (160s overhead across 32 sequential games on one GPU); pass --gpu_cooldown to adjust.
- atari_analyze.py table headers concatenate without a separator when experiment directory names exceed 8 characters (observed 'random_4gscratch_4g').

### Quote Tweet Draft
> For RL builders comparing agents fairly, this decouples the 32-game Atari loop from your code. All 32 ROMs load and direct CPU runs hit ~9.6k FPS, though requirements.txt omits torch and matplotlib.
> 
> Full hands-on test log & gotchas in the reply below.
