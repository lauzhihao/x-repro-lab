# Shot-by-shot video reverse-engineering CLI outputting VIDEO.md and HTML/PDF reports

- **Run ID (`run_id`)**: `lab-20261227-052632-333656277435-f6f381`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/kanesy0x/status/2136892333656277435
- **Author**: [@kanesy0x](https://x.com/kanesy0x)
- **Topic**: Shot-by-shot video reverse-engineering CLI outputting VIDEO.md and HTML/PDF reports
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-26T21:25:41.806Z` -> Finished `2026-12-26T21:54:19.174Z` (**28.6 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `JuneYaooo/rea-video` (github_repo)
- **Verification Goal**: Install JuneYaooo/rea-video in an isolated Ubuntu container with Python >=3.10 and ffmpeg, execute a shot-by-shot breakdown on a short local sample MP4 video, and verify that both the VIDEO.md output and the HTML/PDF report are generated without requiring an external video-model API key.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.89 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.11 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.07 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.10 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.04 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.05 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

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

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-052632-333656277435-f6f381/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: rea-video is an open-source Python CLI and agent skill that reverse-engineers videos shot by shot using deterministic CV, OCR, and local audio-separation models, outputting a layered VIDEO.md package plus human-readable HTML/PDF reports and remake plans.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Installed JuneYaooo/rea-video (v0.1.0) in an isolated Ubuntu 24.04 Python 3.12 container with ffmpeg and ran a full offline breakdown on a synthetic 12.0s 4-shot 720p30 MP4 with no external video-model API key. It detected all 4 shots, separated 4 audio stems and 2 SFX clips, detected 6/6 OCR text cues, measured 120.2 BPM against a 120.0 BPM track, and generated valid VIDEO.md (passing videomd check), report.html (45,347 bytes), and report.pdf (810,981 bytes) in 60.9s with stems (19.3s with --no-stems). Core claims held, with practical container gotchas around opencv dual-install, headless Chrome PDF flags, and thread usage under a 256-PID cap.

### Highlights
- Offline decompose completed cleanly without any VLM API key in 60.9s (19.3s with --no-stems) on a 12.0s 720p30 4-shot MP4, detecting 4/4 shot boundaries and flagging the low-confidence shot (shot_002, 39%) for review.
- Both rea-video videomd --check and standalone videomd check passed ('conforms to VIDEO.md 1'); layered markdown slices (timeline.md ~354 tokens, shot 01 ~349 tokens) are far smaller than raw breakdown.json (85,174 bytes / ~21,296 tokens).
- Audio separation produced 4 stems (original, vocals, music, effects) plus 2 SFX clips and detected 120.2 BPM (0.17% off synthesized 120.0 BPM), while offline review, models, and plan commands all ran with exit code 0.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| pip install [ocr] duration | Python >=3.10 + ffmpeg | 2.71s (22 packages via mirror) + 0.20s opencv fix | Python 3.12.3 in Ubuntu 24.04 container using uv |
| Full offline decompose runtime (12.0s 720p30) | ~1 min for 30s video without VLM | 60.9s internal / 61.20s wall | Includes UVR MDX-Net + BandIt v2 CPU separation; auto-downloaded 228 KB face model |
| No-stems decompose runtime (12.0s 720p30) | not specified | 19.3s internal / 19.43s wall | Run with thread cap of 2 and --workers 1; stem/SFX separation adds ~41.6s on CPU |
| Shot boundary detection | shot-by-shot breakdown | 4/4 shots (0.00-3.00, 3.00-6.00, 6.00-9.233, 9.233-12.00) | Transitions detected: start, cut, cut, dissolve; shot_002 flagged uncertain |
| Audio tempo accuracy | beat and audio analysis | 120.2 BPM (synthesized 120.0 BPM) | 4 WAV stems + 2 extracted SFX clips generated |
| OCR cue detection | subtitle/overlay detection | 6/6 lines detected (conf 0.935-0.999) | 2 tight uppercase lines lost spaces under default Chinese+English OCR |
| VIDEO.md conformance | VIDEO.md layered breakdown | PASS (VIDEO.md 1, 5,744 bytes + video/ dir) | timeline.md 354 tokens, shots/01.md 349 tokens vs breakdown.json 21,296 est. tokens |
| HTML & PDF report generation | report.html and PDF report | report.html 45,347 bytes (14 imgs); report.pdf 810,981 bytes (%PDF-1.4) | Stock rea-video pdf failed in hardened container; direct headless Chrome flags succeeded |

### Self-Healing Fixes
- GitHub Releases assets (~5-8 KB/s) and default PyPI index (~7.8 KB/s) were severely throttled inside the remote Tokyo container, stalling the initial uv download at 3.2 MB after 600s.: Installed Python packages from the Tsinghua PyPI mirror (7.67 MB/s), fetched rea-video source inside the container from GitHub codeload (3.67 MB/s), and staged uv, static ffmpeg/ffprobe (master GPL build after n7.1 returned 404), and SHA-256-verified ONNX models downloaded from local macOS (2.58-4.27 MB/s) into /work via scp. -> Resolved; rea-video verified model checksums and installed all 22 packages in 2.71s.
- Optional [ocr] install pulled opencv-python [REDACTED_IP] alongside opencv-python-headless 4.14.0.94.: Uninstalled opencv-python and reinstalled opencv-python-headless>=4.8,<5 without deps (0.20s). -> Resolved; cv2 4.14.0 imported cleanly.
- Stock rea-video pdf failed in the --cap-drop=ALL container (zygote sandbox exit 82); --no-sandbox alone failed aura init; --no-sandbox + --disable-dev-shm-usage + --ozone-platform=headless timed out at 120s.: Invoked headless Chrome directly with --headless=new --no-sandbox --disable-dev-shm-usage --disable-gpu --disable-software-rasterizer and a writable user-data directory on the expanded .report_print.html. -> Resolved; generated valid 810,981-byte report.pdf (%PDF-1.4).
- decompose --no-stems failed with ffmpeg pthread_create() Resource temporarily unavailable under the 256-PID container limit on a 16-vCPU host.: Capped native numeric/OpenMP thread pools to 2 threads and passed --workers 1. -> Resolved; --no-stems run finished cleanly in 19.3s (19.43s wall).

### Setup Caveats & Gotchas
- Installing the [ocr] extra on Python 3.12 pulls both opencv-python ([REDACTED_IP]) and opencv-python-headless ([REDACTED_IP]); uninstall opencv-python and reinstall opencv-python-headless as documented in the repo.
- Stock rea-video pdf invokes Chrome without container flags (--no-sandbox, --disable-dev-shm-usage, --disable-software-rasterizer, --user-data-dir), causing zygote sandbox exit 82 inside hardened Linux containers with dropped capabilities; adding --no-sandbox plus --ozone-platform=headless hung to timeout, whereas passing --disable-software-rasterizer and a dedicated profile dir succeeded immediately.
- Running decompose --no-stems under a 256-PID container limit on a 16-vCPU host hit pthread_create() Resource temporarily unavailable; capping thread pools to 2 threads with --workers 1 fixed it.
- Default Chinese+English OCR collapsed word spaces on two tight all-caps English headings (use English-only OCR mode for English videos).
- Audio separation requires ~206 MB of ONNX weights (UVR MDX-Net 64 MB + BandIt v2 142 MB, SHA-256 verified) from GitHub Releases; pre-staging them avoids slow release-asset downloads on throttled networks.
