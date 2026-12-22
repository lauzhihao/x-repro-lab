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
