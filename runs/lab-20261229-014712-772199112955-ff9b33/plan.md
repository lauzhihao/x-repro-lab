# Verification Plan: dscripka/openWakeWord

- **Run ID**: `lab-20261229-014712-772199112955-ff9b33`
- **Target Repository**: `https://github.com/dscripka/openWakeWord`
- **Goal**: Install `openwakeword` inside an isolated disposable Docker container, download pre-trained wake word models, run `Model().predict(frame)`, `model.predict_clip()`, and `openwakeword.utils.bulk_predict()` against 16-bit 16kHz PCM WAV files, and verify prediction outputs, latency, memory footprint, and setup caveats.

## Execution Environment
- **Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`, 16 CPU cores, 31 GiB RAM, RTX 5060 8 GiB; CPU-only workload expected for `openwakeword` ONNX/TFLite runtime)
- **Isolation**: Disposable Docker container labeled `xrl.run_id=lab-20261229-014712-772199112955-ff9b33` with `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8` and workspace bind-mounted at `/work`
- **Container Image**: `local/claude-tokyo:ubuntu24` (or `python:3.12-slim` as comparison/fallback if needed for clean Python testing)

## Deployment & Verification Steps
1. Probe container tooling (`python3`, `pip`, `git`, `curl`, `uv`) and inspect Ubuntu/Python version.
2. Clone `dscripka/openWakeWord` (`--depth 1`) into `/work/openWakeWord` and inspect package metadata (`setup.py` / `pyproject.toml`), `openwakeword/model.py`, `openwakeword/utils.py`, `tests/`, and `examples/`.
3. Create an isolated virtual environment (or install inside the ephemeral container) and run `pip install openwakeword` — capturing exact resolved dependencies (`onnxruntime`, `tflite-runtime`, `numpy`, `scipy`, `scikit-learn`, `tqdm`, `requests`). Record any Python 3.12 / Linux wheel compatibility issues and apply bounded self-healing if required.
4. Run `openwakeword.utils.download_models()` to fetch the pre-trained wake word and feature-extraction models (`.onnx` and/or `.tflite`), measuring wall-clock download time and total disk usage.
5. Prepare 16-bit 16kHz PCM mono WAV test inputs (any repo-bundled clips plus deterministic synthetic controls: silence, 440 Hz tone, and TTS-generated wake-word phrases if an open-source offline/free CLI tool is available).
6. Benchmark and verify:
   - `Model(inference_framework=...)` load time and loaded model list
   - Frame-by-frame streaming `model.predict(frame)` on 80 ms (1280-sample) chunks: output keys, score ranges, mean/p50/p95/max latency, and real-time factor (RTF)
   - `model.predict_clip(wav_path)` output structure, peak scores on wake-word vs non-wake-word controls, and wall-clock time
   - `openwakeword.utils.bulk_predict(file_paths=..., wakeword_models=..., ncpu=2)` output structure, accuracy vs `predict_clip`, and multiprocessing throughput
   - Peak RSS memory during inference
   - Run the repository's own test suite (`pytest`) if present and runnable offline/in-container
7. Test clean removal of the temporary remote container and workspace directory (after copying any logs/results back if needed).

## Expected Observable Behavior
- `pip install openwakeword` succeeds with `onnxruntime` (and `tflite-runtime` if supported on the container's Python version).
- `openwakeword.utils.download_models()` downloads pre-trained wake word models (e.g., `alexa`, `hey_jarvis`, `hey_mycroft`, `hey_rhasspy`, `timer`, `weather`) plus shared melspectrogram/embedding models without requiring accounts or API keys.
- Streaming `predict()` on 80 ms frames runs significantly faster than real-time on CPU (<< 80 ms/frame).
- `predict_clip()` and `bulk_predict()` return per-frame wake-word probability dicts in `[0.0, 1.0]`, with low false-positive scores on silence/tone controls and elevated scores on matching spoken wake-word clips.
