# Evaluation Plan: `JuneYaooo/rea-video`

## Run Context
- **Run ID**: `lab-20261227-052632-333656277435-f6f381`
- **Target Repository**: `https://github.com/JuneYaooo/rea-video` (Apache-2.0, Python >=3.10 CLI and agent skill)
- **Verification Goal**: Install `JuneYaooo/rea-video` offline from any external video-model API key inside an isolated Ubuntu 24.04 container with Python >=3.10 and `ffmpeg`, run a shot-by-shot breakdown on a short local multi-shot MP4 video, and confirm that `VIDEO.md` (`VIDEO.md` + `video/`), `report.html`, and `report.pdf` are generated and valid.

## Execution Environment
- **Host Route**: `ubuntu_rtx5060` remote Linux server (`ubuntu-rtx5060`), disposable Docker container named `xrl-lab-20261227-052632-333656277435-f6f381`.
- **Container Image**: `local/claude-tokyo:ubuntu24` (Ubuntu 24.04 x86_64, non-root `uid=1000`, preinstalled Python 3.12.3, `curl`, `tar`, `gzip`, and `/usr/bin/google-chrome`).
- **Isolation & Limits**: `--rm`, dropped Linux capabilities (`--cap-drop=ALL`), `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, single bind mount at `/work`. No API keys, credentials, or local agent sessions passed into the container.

## Deployment & Test Steps
1. **Bootstrap User-Space Tooling** (inside `/work/bin`):
   - Download `uv` (Linux x86_64) tarball and extract.
   - Download static `ffmpeg` and `ffprobe` (Linux x86_64 GPL build from `BtbN/FFmpeg-Builds`) and extract via Python `tarfile` (`r:xz`).
2. **Fetch & Install `JuneYaooo/rea-video`**:
   - Download and extract the `main` branch source archive to `/work/rea-video`.
   - Create a Python 3.12 virtual environment at `/work/.venv` with `uv`.
   - Install editable package with the optional OCR extra (`-e "/work/rea-video[ocr]"`).
   - Check for the documented `opencv-python` vs. `opencv-python-headless` conflict and apply the documented headless reinstall if needed.
   - Verify CLI help, set report language preference to English (`rea-video prefs lang en`), and run `scripts/validate_capabilities.py`.
3. **Generate Synthetic Multi-Shot Sample Video (`/work/sample.mp4`)**:
   - Render a deterministic 12.0s, 1280x720, 30fps MP4 with stereo 44.1kHz audio containing 4 distinct 3.0s shots:
     1. Shot 1 (0-3s): Title motion-graphics card with animated progress bar and crisp text overlay.
     2. Shot 2 (3-6s): Hard cut to textured landscape with smooth horizontal pan and bottom caption.
     3. Shot 3 (6-9s): Hard cut to animated geometric motion graphics with caption.
     4. Shot 4 (9-12s): Cross-fade/fade-in outro card with crisp text and fade to black.
   - Synthesize stereo chord progression, 120 BPM clicks, mid-band modulated tone, and boundary transition bursts.
4. **Offline Breakdown (Cold Start, No VLM API Key)**:
   - Time and execute `rea-video decompose /work/sample.mp4 -o /work/out/sample --lang en`.
   - Verify automatic ONNX model caching (UVR MDX-Net and BandIt v2) under `/work/cache`.
5. **Artifact Inspection & Spec Validation**:
   - Execute `rea-video summary /work/out/sample/breakdown.json`.
   - Validate `VIDEO.md` structure with both `rea-video videomd /work/out/sample --check` and `videomd check /work/out/sample`.
   - Inspect `breakdown.json` (shot count, boundaries, labels, OCR text), `stems/`, `sfx/`, `report.html`, `VIDEO.md`, `video/timeline.md`, and `video/shots/01.md`.
6. **PDF Rendering Verification**:
   - Execute stock `rea-video pdf /work/out/sample`.
   - If headless Chrome fails due to container sandboxing under dropped capabilities, test a minimal no-sandbox wrapper executable configured via the documented custom Chrome override, and verify `report.pdf` starts with `%PDF-`.
7. **Additional Offline Workflows & Warm-Cache Timing**:
   - Run `rea-video review /work/out/sample`, `rea-video models`, and `rea-video plan /work/out/sample`.
   - Run a second `rea-video decompose /work/sample.mp4 -o /work/out/sample_warm --lang en` with models cached to measure warm-cache runtime.
8. **Cleanup**:
   - Confirm no container remains and delete the temporary remote `/tmp/xrl-lab-20261227-052632-333656277435-f6f381` directory.

## Expected Observable Behavior
- `rea-video` installs cleanly on Python 3.12 with `ffmpeg`/`ffprobe` present and operates without any external API key.
- Cold-start `decompose` downloads audio-separation ONNX models automatically and finishes cleanly.
- Output directory contains valid `VIDEO.md`, `video/` layer files passing `videomd check`, non-empty `report.html`, `report.pdf`, `breakdown.json`, shot contact sheets, and separated audio stems.
- Accurate shot segmentation across the 4-shot sample clip and measurable cold vs. warm runtimes.
