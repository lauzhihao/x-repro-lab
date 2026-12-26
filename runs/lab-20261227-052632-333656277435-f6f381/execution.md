# Execution Log: `JuneYaooo/rea-video`

- **Run ID**: `lab-20261227-052632-333656277435-f6f381`
- **Target**: `https://github.com/JuneYaooo/rea-video` (v0.1.0, Apache-2.0)
- **Execution Node**: `ubuntu_rtx5060` remote Linux host (`ubuntu-rtx5060`), isolated disposable Docker container (`local/claude-tokyo:ubuntu24`, non-root `uid=1000`)

## 1. Container Baseline & Network Diagnostics

Container launched with `--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, and `/work` bind mount.

```text
Linux 7.0.0-44-generic x86_64
Python 3.12.3
Google Chrome 157.0.8103.78
uv 0.14.0 (x86_64-unknown-linux-gnu)
ffmpeg version N-130956-g65a7c554fe-20261226
ffprobe version N-130956-g65a7c554fe-20261226
16 host vCPUs / 31Gi host RAM / 156G free disk on /work
```

### Network Throttling Encountered & Mitigation (Self-Healing Event 1)
Initial bootstrap inside `local/claude-tokyo:ubuntu24` stalled downloading the `uv` release tarball from GitHub Releases (`3.2M` after 600s). Outbound throughput probes measured:
- Remote container `codeload.github.com` (`rea-video` `main.tar.gz`): `3.67 MB/s`
- Remote container Tsinghua PyPI mirror: `7.67 MB/s`
- Remote container default PyPI index: `7.8 KB/s`
- Remote container GitHub Releases assets (`uv` tarball): `8.4 KB/s`
- Local macOS GitHub Releases assets: `2.58–4.27 MB/s`

To avoid multi-hour stalls on GitHub Release assets, the four public release artifacts were downloaded on local macOS, checksum-verified, and transferred over SSH (`scp`, `27.51s` total):
- `uv` (`17,300,110` bytes, `6.39s`, `2.58 MB/s`)
- Static `ffmpeg` + `ffprobe` master GPL build (`65,651,776` bytes compressed, `17.53s`, `3.57 MB/s`; extracted `ffmpeg` `181,869,424` bytes, `ffprobe` `181,623,600` bytes; note `ffmpeg-n7.1-latest-linux64-gpl-7.1.tar.xz` returned HTTP 404, falling back to `ffmpeg-master-latest-linux64-gpl.tar.xz`)
- `UVR-MDX-NET-Inst_HQ_3.onnx` (`66,759,214` bytes, `14.92s`, `4.27 MB/s`, SHA-256 `317554b07fe1ea5279a77f2b1520a41ea4b93432560c4ffd08792c30fddf9adc` verified)
- `bandit-v2-multi.onnx` (`149,188,142` bytes, `42.42s`, `3.35 MB/s`, SHA-256 `319b6293f007e27b43026953ef80d88bb000cf52bbc5ffc382683c97445171e4` verified)

`rea-video` checks SHA-256 hashes before loading cached models and skipped re-downloading those two files. During `decompose`, it additionally auto-downloaded `face_detection_yunet_2023mar.onnx` (`228K`).

## 2. Repository Fetch, Install & OpenCV Conflict Fix

Fetched `JuneYaooo/rea-video` `main.tar.gz` (`74,693,186` bytes) directly inside the container in `6.96s`, created `.venv` on Python 3.12.3, and installed `-e "/work/rea-video[ocr]"` via the Tsinghua PyPI mirror:

```text
Resolved 22 packages in 551ms
Prepared 22 packages in 2.02s
Installed 22 packages in 32ms
install_rc=0 install_s=2.71
```

Key installed versions: `numpy==2.5.5`, `onnxruntime==1.32.0`, `opencv-python==[REDACTED_IP]`, `opencv-python-headless==[REDACTED_IP]`, `pillow==13.0.0`, `pyyaml==6.0.5`, `rapidocr-onnxruntime==1.4.4`, `rea-video==0.1.0`, `videomd==1.2.0`.

### OpenCV Dual-Package Conflict (Self-Healing Event 2)
As documented by the repo, `rapidocr-onnxruntime==1.4.4` pulled in GUI `opencv-python==[REDACTED_IP]` alongside `opencv-python-headless==[REDACTED_IP]`. Applied the documented uninstall + headless reinstall:

```text
 - opencv-python==[REDACTED_IP]
 ~ opencv-python-headless==[REDACTED_IP]
opencv_fix_s=0.20
cv2_after_fix_ok 4.14.0 /work/.venv/lib/python3.12/site-packages/cv2/__init__.py
```

CLI configuration & capability validation passed:

```text
rea-video prefs lang en -> prefs_rc=0
validate_capabilities.py: 47 primitives, 16 metrics, 120 models (119 usable), 21 visual rules, 5 audio rules (7 model prompt-guide warnings) -> validate_capabilities_rc=0
```

## 3. Sample Multi-Shot Video Generation

Generated a deterministic 12.0s, 1280x720, 30fps H.264/AAC MP4 (`/work/sample.mp4`, `1,123,636` bytes, `749,090` bps) in `2.42s` containing 4 distinct 3.0s shots:
1. Shot 1 (0–3s): Title card with animated progress bar and uppercase text (`CHAPTER ONE: PRODUCT LAUNCH`, `OPEN SOURCE VIDEO BREAKDOWN DEMO`).
2. Shot 2 (3–6s): Hard cut to noisy textured landscape with smooth horizontal pan and bottom caption (`Smooth camera pan across scene`).
3. Shot 3 (6–9s): Hard cut to animated grid/square/orbit motion graphics with caption (`Dynamic motion graphics shot`).
4. Shot 4 (9–12s): Cross-fade/dissolve to outro card (`THANK YOU FOR WATCHING`, `rea-video offline benchmark`) with fade to black.

Audio track (stereo 44.1 kHz): chord progression, 120.0 BPM percussive ticks, mid-band modulated formant-like tone (3.4–8.6s), and noise-burst whooshes at shot boundaries (3s, 6s, 9s).

## 4. Offline Full Breakdown (`rea-video decompose`, No VLM API Key)

Command: `rea-video decompose /work/sample.mp4 -o /work/out/sample --lang en`

```text
[REDACTED_IP] INFO video sample.mp4 1280x720 30.00fps 12.00s
[REDACTED_IP] INFO detected 4 shots
[REDACTED_IP] INFO separating stems (vocals / music) in the background
[REDACTED_IP] INFO packaging layer: subtitle timeline, 花字, stickers
[REDACTED_IP] INFO downloading face model face_detection_yunet_2023mar.onnx -> /work/cache/rea-video/models/face_detection_yunet_2023mar.onnx
[REDACTED_IP] INFO shot_001 00:00.000-00:03.000 det=code_render(89%) mostly_static
[REDACTED_IP] INFO shot_002 00:03.000-00:06.000 det=live_action(39%) dynamic
[REDACTED_IP] INFO shot_003 00:06.000-00:09.233 det=cg_3d(65%) dynamic
[REDACTED_IP] INFO shot_004 00:09.233-00:12.000 det=code_render(91%) mostly_static
[REDACTED_IP] INFO rendered shots: scenes, full-size frames and the drawn layer (frames/)
[REDACTED_IP] INFO done in 60.9s -> /work/out/sample
decompose_full_rc=0 decompose_full_s=61.20
```

*(Note: A first test-script run had a numpy broadcasting bug in our synthetic sample generator; fixed immediately before running `decompose`.)*

### Key Results
- **Shots detected**: `4 / 4` (boundaries: `0.00–3.00` start, `3.00–6.00` cut, `6.00–9.233` cut, `9.233–12.00` dissolve).
- **Confidence**: `0.707`; Shot 2 (`live_action` 39%, runner-up `ai_video` 24%) was correctly flagged as low-confidence / open question for visual review.
- **Audio analysis**: detected voice (`True`), music (`120.2 BPM`, `Cmajor` vs. 120.0 BPM synthesized), and `2` SFX events; wrote 4 stems (`original.wav`, `vocals.wav`, `music.wav`, `effects.wav`) and 2 SFX clips (`sfx_01.wav`, `sfx_02.wav`).
- **OCR packaging cues**: all `6 / 6` on-screen text lines detected with `0.935–0.999` confidence:
  - `0.0–3.0s`: `CHAPTERONE:PRODUCTLAUNCH` (0.988 — spaces collapsed on tight all-caps with default Chinese+English OCR)
  - `0.0–3.0s`: `OPENSOURCEVIDEOBREAKDOWNDEMO` (0.993 — spaces collapsed)
  - `3.0–6.0s`: `Smooth camera pan across scene` (0.999)
  - `6.0–9.4s`: `Dynamic motion graphics shot` (0.999)
  - `9.1–12.0s`: `THANK YOU FOR WATCHING` (0.935)
  - `9.1–12.0s`: `rea-video offline benchmark` (0.991)
- **Generated reports & layered package**:
  - `report.html`: `45,347` bytes (`<html>`, `<details>` folds, `14` `<img>` tags)
  - `report.md`: `29,344` bytes
  - `breakdown.json`: `85,174` bytes (~`21,296` estimated tokens in `VIDEO.md` map)
  - `VIDEO.md`: `5,744` bytes plus modular `video/` files (`timeline.md` `1,453` bytes / `354` tokens, `shots/01.md` `1,902` bytes / `349` tokens, `remake.md` `11,896` bytes, `look.md`, `sound.md`, `packaging.md`, `rhythm.md`, `content.md`, `cast.md`)
  - `storyboard.jpg` (`31,744` bytes), `audio.png` (`6,550` bytes), per-shot crops/strips under `shots/`, extracted code-render scene layers under `frames/`, subtitles/overlays under `packaging/`.

### Spec Validation
```text
rea-video videomd /work/out/sample --check -> conforms (rc=0)
videomd check /work/out/sample -> /work/out/sample: conforms to VIDEO.md 1 (rc=0)
```

## 5. PDF Rendering (`rea-video pdf`) & Container Hardening Fix (Self-Healing Event 3)

1. Stock `rea-video pdf /work/out/sample` failed in `0.41s` (`rc=1`):
   ```text
   Zygote process exited prematurely with exit code 82 (setuid sandbox: failed to move to new namespaces)
   ```
2. First wrapper adding only `--no-sandbox` failed in `0.39s` (`rc=1`):
   ```text
   ERROR:ui/aura/env.cc:253] The platform failed to initialize.  Exiting.
   ```
3. Second wrapper adding `--no-sandbox --disable-dev-shm-usage --ozone-platform=headless` hung and hit the `120s` subprocess timeout (`subprocess.TimeoutExpired`).
4. Direct headless Chrome print using `--headless=new --no-sandbox --disable-dev-shm-usage --disable-gpu --disable-software-rasterizer --user-data-dir=/work/chrome_prof --no-pdf-header-footer --print-to-pdf=/work/out/sample/report.pdf` succeeded immediately (`rc=0`, under 2 seconds):
   ```text
   810981 bytes written to file /work/out/sample/report.pdf
   chrome_direct_rc=0
   report_pdf_bytes: 810981 header: b'%PDF-1.4\n%'
   ```

## 6. Extra Offline Subcommands (`review`, `models`, `plan`)

- `rea-video review /work/out/sample` (`rc=0`): produced `review_tasks.json` (`26,422` bytes) and `review_answers.json` (`2,456` bytes), prioritizing `shot_002` (low confidence 39%, runner-up AI video 24%).
- `rea-video models` (`rc=0`): listed `79` output lines across capability categories (including `seedance-2.5`, `kling-4.0`, `veo-3.1`, `minimax-h3`, `wan-3.0`, `ltx-2.5`, `hunyuanvideo-1.5`, `runway-gen-4.5`).
- `rea-video plan /work/out/sample` (`rc=0`): generated an offline remake plan defaulting to `minimax-h3` (1 generation unit for the 3D shot, 1 shoot setup for live action, 1 code project with 2 parts for code render) and 1 subtitle-erased reference frame under `remake/refs`.

## 7. `--no-stems` Baseline & Thread-Limit Issue (Self-Healing Event 4)

Running `rea-video decompose /work/sample.mp4 -o /work/out/sample_nostems --lang en --no-stems` directly inside `--pids-limit=256` on a 16-vCPU host failed in `2.71s` (`rc=2`) due to thread exhaustion:

```text
rea-video: ffmpeg decoded no frames: pthread_create() failed: Resource temporarily unavailable
```

Re-running with thread pools capped to 2 threads and `--workers 1` succeeded cleanly:

```text
[REDACTED_IP] INFO done in 19.3s -> /work/out/sample_nostems
nostems_capped_rc=0 nostems_capped_s=19.43
```

Comparing both runs on the same 12.0s MP4 shows audio stem/SFX separation (UVR MDX-Net + BandIt v2 on CPU) adds ~`41.6s` (~`3.47x` audio duration) on top of the ~`19.3s` deterministic visual/OCR/report pipeline.

## 8. Cleanup

- Verified zero running or stopped containers matched `lab-20261227-052632-333656277435-f6f381`.
- Deleted remote `/tmp/xrl-lab-20261227-052632-333656277435-f6f381` and verified removal.
