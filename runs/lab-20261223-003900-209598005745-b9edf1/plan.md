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
