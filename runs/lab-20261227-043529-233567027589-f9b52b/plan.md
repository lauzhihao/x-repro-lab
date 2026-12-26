# Hands-On Evaluation Plan: `Leonxlnx/cinetic` (Cinetic Studio 3.1)

## Target
- Repository: `Leonxlnx/cinetic` (`skills/cinetic-studio`)
- Claim: Open-source motion design skill for coding agents (Cinetic Studio 3.1) with bundled Python/FFmpeg drawing, lettering, audio, and review tools plus browser-based interactive tools (`phrasing.html`, `studies.html`).

## Environment & Routing
- **Primary build/test/render node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), inside a disposable Docker container running `local/claude-tokyo:ubuntu24` with `--rm --name xrl-lab-20261227-043529-233567027589-f9b52b --label xrl.run_id=lab-20261227-043529-233567027589-f9b52b --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -v /tmp/xrl-lab-20261227-043529-233567027589-f9b52b:/work -w /work`.
- **Userspace provisioning** (container runs non-root with `--cap-drop=ALL`, so `apt-get install` is skipped):
  - `uv` -> `/work/.bin/uv` and Python 3.12 seeded venv -> `/work/.venv`
  - Pip dependencies: `numpy scipy skia-python uharfbuzz opencv-python-headless`
  - Static Linux x86_64 GPL FFmpeg & ffprobe (with `libx264`) -> `/work/.bin/`
  - Userspace `libegl1` / `libegl-mesa0` extraction into `/work/.sysroot` only if `import skia` requires `libEGL.so.1`
- **Browser verification node**: `ego_web_sandbox` on local macOS using blank profile (`Profile 1`) and TaskSpace `xrl-lab-20261227-043529-233567027589-f9b52b`.
- **Safety & Privacy**: All AI reasoning stays local on macOS. No credentials, tokens, or personal agent state are mounted into remote containers. No IPs, tokens, or env var names are written to outputs.

## Verification Steps
1. Clone `Leonxlnx/cinetic` locally (`--depth 1`), record commit SHA, version, and `skills/cinetic-studio` contents; test direct-copy skill installation and inspect `npx skills` CLI behavior in an isolated temp home directory.
2. Fetch `Leonxlnx/cinetic` tarball into remote `/work/cinetic`, provision Python deps (`numpy`, `scipy`, `skia-python`, `uharfbuzz`, `opencv-python-headless`) and static GPL FFmpeg/ffprobe, and verify imports and `libx264`.
3. Execute `evals/studio.py --pack /work/verified.zip`, `python -m unittest discover -s evals`, and `evals/release.py --package-only` checksum comparison.
4. Run bundled CLI tools (`sound.py`, `review.py --plan`, `examples/jump/ink.py` still frame + 5s 1080p60 render, `ffprobe`, and `review.py` on exported MP4).
5. Build and render an original 4-second 1920x1080@60fps launch film brief (*"Pulse — Build once. Ship zero-drift."*) using Studio's `stage`, `kinetic`, and `graphic` modules plus synthesized 48 kHz stereo audio; inspect with `ffprobe` and `review.py --launch --strict-cadence`, and export keyframe screenshots.
6. Test `phrasing.html` (load local font + synthetic WAV waveform, edit phrase, adjust word start timing, verify Python export code) and `studies.html#stagger` in `ego_web_sandbox`, capturing screenshots.
7. Clean up remote container/directory and write `execution.md` and `result.json`.

## Expected Observable Behavior
- Clean skill packaging and passing `evals/studio.py` and unit tests.
- Working `sound.py`, `review.py`, and `examples/jump/ink.py` outputting a valid 1920x1080@60fps H.264 MP4 verified by `ffprobe`.
- Sample launch film renders cleanly with audio/video sync and passes `review.py --strict-cadence`.
- `phrasing.html` and `studies.html` operate offline in Chromium with live waveform/timing editing and Python code generation.
