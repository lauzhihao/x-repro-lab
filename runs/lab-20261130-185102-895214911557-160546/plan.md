# Execution Plan: MediaStorm-Tech/MediaStormBench (`CameraLogBench`)

- **Run ID**: `lab-20261130-185102-895214911557-160546`
- **Target Repository**: `https://github.com/MediaStorm-Tech/MediaStormBench` (subset `CameraLogBench`)
- **Dataset**: `https://huggingface.co/datasets/mediatech-tech/MediaStormBench` (frames & annotations; excluding ~276 GB raw ProRes `CameraLogBench/videos/*`)
- **Target Node & Container**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), disposable Docker container `local/claude-tokyo:ubuntu24` (`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`, mounted at `/tmp/xrl-lab-20261130-185102-895214911557-160546:/work`). Workload is CPU-only (NumPy/OpenCV/imageio-ffmpeg + Hugging Face download), so GPU passthrough is unnecessary.

## Deployment & Verification Steps

1. **Container Provisioning & Toolchain Probe**: Start the disposable container and check `python3`, `git`, `pip`/`uv`, `hf`, CPU cores, and memory.
2. **Repository Clone & Environment Setup**: Clone `MediaStorm-Tech/MediaStormBench`, create `.venv`, and install `CameraLogBench/requirements.txt` per README (with bounded self-healing if `venv`/`hf` tools are missing).
3. **Unit Test Execution**: Run `python -m pytest -q` inside `CameraLogBench` and verify all upstream tests pass.
4. **Dataset Download & Claim Audit**: Download `CameraLogBench/*` (excluding `CameraLogBench/videos/*`, ~3 GB) from Hugging Face and verify clip counts, camera body counts, official Log curve counts, question/task counts, frame resolutions/bit-depth, and the claimed `0.164` ("Always DJI D-Log") majority-class baseline.
5. **Core Pipeline Execution**:
   - Run the training-free formula baseline (`cameralogbench.evidence`) on `synth_chart`, `real_chart`, `reencode`, and `real`.
   - Score all baseline outputs with `cameralogbench.eval.score` and inspect generated markdown/CSV reports.
   - Run `cameralogbench.eval.runner --dry-run` (plus re-run to verify append-only resume) and score the dry-run output.
   - Verify helper modules (`cameralogbench.curves` round-trip accuracy, `cameralogbench.synth.chart`, `cameralogbench.graded`).
6. **Cleanup & Artifact Generation**: Remove the disposable container and remote temporary directory, then write `execution.md` and `result.json`.

## Expected Observable Behavior

- `pytest` passes all unit tests cleanly.
- Dataset downloads (~3 GB WebP frames + JSONL annotations) and reproduces the stated counts (330 real Log clips + 77 graded negatives, 20 camera bodies, 12 official curves, 16.4% majority baseline).
- `cameralogbench.evidence` produces predictions and `*.evidence.jsonl` diagnostic warnings (including 8-bit input warning), and `cameralogbench.eval.score` generates quantitative accuracy reports across subsets.
- `cameralogbench.eval.runner --dry-run` generates and resumes JSONL predictions without external API credentials.
