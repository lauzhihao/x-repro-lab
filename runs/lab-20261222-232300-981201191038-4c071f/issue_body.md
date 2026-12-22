# Open-source HTML-to-MP4 video editor and rendering framework

- **Run ID (`run_id`)**: `lab-20261222-232300-981201191038-4c071f`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/0xOla_web3/status/2135271981201191038
- **Author**: [@0xOla_web3](https://x.com/0xOla_web3)
- **Topic**: Open-source HTML-to-MP4 video editor and rendering framework
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-22T15:22:23.081Z` -> Finished `2026-12-22T15:45:36.233Z` (**23.2 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `heygen-com/hyperframes` (github_repo)
- **Verification Goal**: Clone or install heygen-com/hyperframes locally, verify Node.js >=22.19 compatibility, and test rendering a sample HTML/CSS/JS project into a deterministic MP4 video via the CLI.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.97 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.89 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.08 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.11 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.03 | PASS (NO) |

## 2. Execution Plan

# Execution Plan: `heygen-com/hyperframes`

- **Run ID**: `lab-20261222-232300-981201191038-4c071f`
- **Repository**: `https://github.com/heygen-com/hyperframes` (npm package: `hyperframes`, Apache-2.0)
- **Execution Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), inside an isolated disposable Docker container.
- **Container Image**: `local/claude-tokyo:ubuntu24` (includes Google Chrome 157, shared graphics/browser libraries, `curl`, `tar`, `gzip`, and `python3`).
- **Isolation Flags**: `--rm --label xrl.run_id=lab-20261222-232300-981201191038-4c071f --name xrl-lab-20261222-232300-981201191038-4c071f --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --shm-size=2g -v /tmp/xrl-lab-20261222-232300-981201191038-4c071f:/work -w /work`.
- **Reasoning Locality**: All agent reasoning runs on local macOS; the remote container executes only deterministic install, lint, render, and verification commands with no local credentials or sessions mounted.

## Planned Test Steps

1. **Toolchain Bootstrap (`/work/tools`)**
   - Because `local/claude-tokyo:ubuntu24` ships Node.js `v18.19.1` and omits `ffmpeg`, `ffprobe`, `xz`, and `git`, download official Node.js `v22.21.1` Linux x64 tarball and static Linux x64 FFmpeg/FFprobe `8.0` builds into `/work/tools` (outside project folders so the CLI trusts them).
   - Extract `.tar.xz` via Python 3's built-in `tarfile` module (fallback: `ffmpeg-static` / `ffprobe-static` via npm).

2. **Install CLI & Fetch Source**
   - Install `hyperframes` from npm inside `/work/hf-cli` using Node `v22.21.1` and record exact install duration and version.
   - Download the `main` branch tarball of `heygen-com/hyperframes` into `/work/repo` to inspect repository structure, skills, and license.

3. **Node.js `>=22.19` Gate & Diagnostics**
   - Invoke the CLI with the container's Node `v18.19.1` (`--version --json`) to confirm clean non-zero rejection matching the documented requirement.
   - Invoke the CLI with Node `v22.21.1` (`--version`), then run `hyperframes doctor --json` and inspect `--help` for `init` and `render`.

4. **Default Scaffold End-to-End Render & Determinism**
   - Scaffold a default project at `/work/demo-default` via `hyperframes init`.
   - Inspect generated files and run the CLI validation/lint command (`lint` / `check`).
   - Render twice (`out1.mp4`, `out2.mp4`), recording wall-clock render time and `ffprobe` metadata.
   - Compare file-level `sha256sum` and decoded pixel-level `ffmpeg -f framemd5` hashes between both renders.

5. **Custom 1080p@30fps Motion-Graphics Render & Visual Inspection**
   - Author a 4-second (120-frame), 1920x1080@30fps HTML/CSS/JS motion-graphics project at `/work/demo-custom` using the scaffold's seekable animation contract (kinetic title reveal, animated SVG bar chart, KPI counter, scene transition).
   - Validate with `lint` / `check`, render twice (`custom1.mp4`, `custom2.mp4`), verify file-level and frame-level determinism, and test `hyperframes snapshot` if available.
   - Extract PNG frames from both rendered MP4s into `/work/screenshots/`, copy them to local `out/screenshots/`, and visually inspect them.

6. **Cleanup & Final Artifacts**
   - Stop/remove the disposable container and delete `/tmp/xrl-lab-20261222-232300-981201191038-4c071f` on the remote host.
   - Write `execution.md` and `result.json`, validate JSON syntax, and confirm no sensitive host/network details appear in any artifact.

## Expected Observable Behavior

- Node `v18.19.1` is rejected with exit code `1` and a JSON/stderr error specifying `>= 22.19`.
- Node `v22.21.1` passes preflight checks and `hyperframes doctor --json` detects Node, FFmpeg, FFprobe, and headless Chromium/Chrome.
- Both default and custom HTML/CSS/JS projects render locally to valid H.264 MP4 files with zero mandatory cloud login or credit card.
- Repeated renders produce matching decoded frame hashes (`framemd5`), confirming deterministic output.

## 3. Execution Log & Self-Healing

# Execution Log: `heygen-com/hyperframes`

- **Run ID**: `lab-20261222-232300-981201191038-4c071f`
- **Repository**: `https://github.com/heygen-com/hyperframes` (Apache-2.0, `111,961` stars, `16` monorepo packages, `10` published skills)
- **Evaluated Package**: `hyperframes@0.10.62` (npm)
- **Environment**: Remote `ubuntu_rtx5060` host (`x86_64`, 16 CPU cores, 16 GiB container memory cap), disposable Docker container `local/claude-tokyo:ubuntu24` (`--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --shm-size=2g`). All AI reasoning ran locally on macOS.
- **Screenshots**: Saved under `out/screenshots/` (`default_5s.png`, `custom_0.5s.png`, `custom_2.0s.png`, `custom_3.5s.png`).

---

## 1. Repository Metadata & Container Launch

Inspected the repository layout via GitHub API locally and started the disposable remote container:

```text
default_branch: main
license: Apache-2.0
pushed_at: 2026-12-22T15:24:21Z
stargazers_count: 111961
npm latest: 0.10.62 (engines: node >=22.19.0)
packages (16): aws-lambda, cli, core, engine, gcp-cloud-run, inspector, lint,
               parsers, player, producer, sdk-playground, sdk, shader-transitions,
               share, studio-server, studio
skills (10 published): figma, hyperframes, hyperframes-cli, hyperframes-registry,
               media-use, remotion-to-hyperframes, reverse-any-video, slideshow,
               style-sampling (+ community/)
```

Baseline container inspection (`exit 0`):

```text
x86_64
v18.19.1
Google Chrome 157.0.8103.78
```

---

## 2. Ephemeral Toolchain Bootstrap (Self-Healing #1)

Because `local/claude-tokyo:ubuntu24` ships Node.js `v18.19.1` and omits `ffmpeg`, `ffprobe`, `xz`, and `git`, we bootstrapped isolated binaries inside `/work/tools`:

1. Downloaded official Node.js `v22.21.1` Linux x64 tarball (`27.334s`) and extracted to `/work/tools/node`.
2. Attempted to download BtbN FFmpeg static `n8.0` build (`curl exit 22`, HTTP 404 — rolled to `n8.1`).
3. Attempted to download BtbN FFmpeg static `n8.1` build (`curl exit 28`, timed out connecting to GitHub downloads after `134.179s`).
4. **Fallback fix**: Installed `ffmpeg-static` and `ffprobe-static` via npm into `/work/tools/ff` and symlinked both binaries into `/work/tools/bin`:

```text
added 21 packages in 1m (real 1m12.640s, exit 0)
ffmpeg version 7.0.2-static
ffprobe version 4.0.2-static
```

Note: Because direct GitHub tarball downloads timed out from inside the container, repository metadata and source checks were run via `gh api` locally while the npm package ran inside the container.

---

## 3. Install `hyperframes` CLI via npm

Installed `hyperframes` inside `/work/hf-cli` using Node.js `v22.21.1` (`exit 0`):

```text
added 81 packages in 2m (real 1m54.276s)
installed version: 0.10.62
```

---

## 4. Node.js `>=22.19` Compatibility Gate & Telemetry Opt-Out

Tested the CLI against both the container's Node `v18.19.1` and the bootstrapped Node `v22.21.1`:

```text
=== Node 18.19.1 ===
{"ok":false,"error":{"code":"node_version_unsupported","message":"HyperFrames requires Node.js >= 22.19 (current: 18.19.1). Switch Node versions and retry."}}
HyperFrames requires Node.js >= 22.19 (current: 18.19.1). Switch Node versions and retry.
EXIT=1

=== Node 22.21.1 ===
0.10.62
EXIT=0
```

Disabled usage telemetry cleanly (`hyperframes telemetry disable`, exit `0`).

---

## 5. `doctor --json` & Managed Browser Setup

### Security hardening discovery (running from `/work` vs `/work/demo-default`)
When `hyperframes doctor --json` was executed from `/work`, HyperFrames deliberately refused to use `/work/tools/bin/ffmpeg` and `/work/tools/bin/ffprobe`:

```text
FFmpeg: ok=false — "An ffmpeg inside the project was not used: HyperFrames never runs a program from there by name."
FFprobe: ok=false — "An ffprobe inside the project was not used: HyperFrames never runs a program from there by name."
```

After scaffolding `/work/demo-default` with `hyperframes init . --non-interactive --skip-skills` (`exit 0`) and running `doctor --json` from inside `/work/demo-default` (so `/work/tools/bin` was outside the project root), both checks turned green:

```text
Node.js: ok=true — v22.21.1 (linux x64)
/dev/shm: ok=true — 2048 MB
Fonts: ok=true — 122 fonts
FFmpeg: ok=true — ffmpeg 7.0.2-static at /work/tools/bin/ffmpeg; loudness numbers are only comparable on 8.0.1
FFprobe: ok=true — ffprobe 4.0.2-static at /work/tools/bin/ffprobe
Archive extractor: ok=false — Not found (hint: install unzip)
Chrome: ok=true — Not downloaded yet: render downloads chrome-headless-shell 158.0.8127.107 first.
```

### Managed Chrome download (`browser ensure`)
Even though `doctor` warned that `unzip` was missing, `hyperframes browser ensure` succeeded cleanly (`real 1m13.606s`, exit `0`):

```text
Source:  download
Path:    [REDACTED_PATH]/.cache/hyperframes/chrome/chrome-headless-shell/linux-158.0.8127.107/chrome-headless-shell-linux64/chrome-headless-shell
Ready to render.
```

---

## 6. Default Scaffold Check, Render & Determinism (`demo-default`)

Generated files: `AGENTS.md`, `CLAUDE.md`, `hyperframes.json`, `index.html`, `meta.json`, `package.json`. The starter `index.html` is a 10-second (`300`-frame), `1920x1080` centered blank title referencing GSAP `3.15.0` from jsDelivr.

- `hyperframes lint`: `0 errors, 0 warnings` (`exit 0`).
- `hyperframes check`: `Check passed` (`exit 0`) — Lint `0/0`, Runtime `0/0`, Layout `1 warning` (`sweep_static` because starter title has no motion), Motion `0/0`, Contrast `5/5 text checks pass WCAG AA`, Craft `0/0`, Audio `1 info` (`audio_none`).

### Render attempts & container PID-limit self-healing (Self-Healing #2)
1. **Attempt 1 (`hyperframes render -o out1.mp4`, auto workers)**: Auto-selected `5` workers (`8 cores usable`) and hit container `--pids-limit=256`:
   - Render 1 failed (`exit 1`) with `spawn ...chrome-headless-shell EAGAIN`.
   - Render 2 failed at frame `160/300` (`exit 1`) with FFmpeg filter thread error `-11 (Resource temporarily unavailable)`.
2. **Attempt 2 (`--workers 1 --no-browser-gpu`)**: Failed at frame `161-162/300` with FFmpeg `libx264` exit code `187`. Inspection showed `pids.current=143/256` even when idle because `hyperframes check` left a persistent `warmCheck.js` background daemon plus headless Chrome alive (~94 threads), alongside ~35 `<defunct>` zombie processes under `sleep 3600` (PID 1).
3. **Fix**: Terminated the background `warmCheck.js` daemon and its Chrome child (`pids.current` dropped from `143` to `49`). Re-ran dual renders with `--workers 1 --no-browser-gpu`:

```text
Render 1 (out1.mp4): 27.6 KB · 10.0s video · rendered in 17.2s (real 17.878s, exit 0)
Render 2 (out2.mp4): 27.6 KB · 10.0s video · rendered in 17.4s (real 18.134s, exit 0)
Mode: screenshot capture · software gpu · 30fps · looks (CRF 16) · 1 worker

ffprobe out1.mp4:
  codec_name=h264, profile=High, pix_fmt=yuv420p
  width=1920, height=1080, r_frame_rate=30/1, nb_frames=300
  duration=10.000000, size=28307, bit_rate=22645

SHA-256 (file):
  out1.mp4: 4e943d8184e305b4cf5be6783c9c653df2b9a9d3b0e376a48960b5dd6eb1a564
  out2.mp4: 4e943d8184e305b4cf5be6783c9c653df2b9a9d3b0e376a48960b5dd6eb1a564

SHA-256 (decoded ffmpeg -f framemd5):
  out1.mp4: 32a2397f159692671cc3804db638e6226c197c0569787813c095290490cfd3a4
  out2.mp4: 32a2397f159692671cc3804db638e6226c197c0569787813c095290490cfd3a4
```

Both renders are **byte-for-byte identical** and **frame-for-frame identical**.

---

## 7. Custom 1080p Motion-Graphics Project (`demo-custom`)

Authored a 4-second (`120`-frame), `1920x1080@30fps` HTML/CSS/JS composition with:
- Top gradient progress bar sweep
- Kinetic headline & subtitle reveal
- Animated KPI counter (`0 → 120`)
- 5-bar animated SVG chart (`Lint`, `Check`, `Capture`, `Encode`, `Verify`)
- Subtle outro upward shift and fade

### Iterative refinement driven by `hyperframes check`
1. Initial `lint` passed (`exit 0`, 1 advisory warning: `nested_structure_needs_subcomposition`).
2. Initial `check` passed (`exit 0`, `59/59` WCAG AA contrast), surfacing actionable quality feedback:
   - `text_below_floor` craft warning (22 px labels below 28 px readability floor).
   - `container_overflow` layout info (`#bar3` overflowed bottom by `95.79px` due to `transform-box: fill-box` with `back.out(1.2)` ease in SVG).
3. After bumping text to `>= 28px`, `check` caught a real SVG `fill-box` scaling overlap (`Contrast 2.01:1` on `"Check"` at `t=1.111s` and `90.9px` bottom overflow).
4. Replaced CSS `scaleY` on SVG `<rect>` elements with direct GSAP `attr: { y, height }` animation from baseline `y=270, height=0` and bumped SVG label size to `30`.

### Container restart with `--init` & private cache check (Self-Healing #3)
After cumulative `<defunct>` zombies under `sleep 3600` (PID 1) grew to `86` and caused a subsequent `check` call to stall (`check_deadline` at 120s with `pids.current=178/256`), restarted the disposable container with Docker `--init` (enabling `tini` zombie reaping while keeping `--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256`). When restoring the Chrome cache via a symlink into group-writable `/work/tools`, HyperFrames refused it for security (`writable by another account`, demanding private permissions). Copying the cache back to `[REDACTED_PATH]/.cache/hyperframes` with `chmod go-w` resolved it immediately (`pids.current=4`).

Final `hyperframes check` on `demo-custom` (`exit 0`):

```text
Lint:     0 error(s), 1 warning(s) (nested_structure_needs_subcomposition)
Runtime:  0 errors, 0 warnings
Layout:   0 issues across 10 sample(s)
Motion:   0 errors, 0 warnings
Contrast: 59/59 text checks pass WCAG AA
Craft:    0 errors, 0 warnings
Audio:    1 info (audio_none)
Result:   Check passed
```

### Dual renders & determinism (`demo-custom`)

After terminating the `warmCheck.js` daemon (`pids.current=4`), both renders completed cleanly (`exit 0`):

```text
Render 1 (custom1.mp4): 812.3 KB · 4.0s video · rendered in 8.9s (real 9.709s, exit 0)
Render 2 (custom2.mp4): 812.3 KB · 4.0s video · rendered in 8.4s (real 9.177s, exit 0)
Mode: screenshot capture · software gpu · 30fps · looks (CRF 16) · 1 worker

ffprobe custom1.mp4:
  codec_name=h264, profile=High, pix_fmt=yuv420p
  width=1920, height=1080, r_frame_rate=30/1, nb_frames=120
  duration=4.000000, size=831829, bit_rate=1663658

SHA-256 (file):
  custom1.mp4: 4ae545aa36b53a4f362e61686ee8bd34cbfad452899e38a670d0af462559a24d
  custom2.mp4: 4ae545aa36b53a4f362e61686ee8bd34cbfad452899e38a670d0af462559a24d

SHA-256 (decoded ffmpeg -f framemd5):
  custom1.mp4: 236f6613885d6e20888bcd998bf1c17f623be2d4f10365468c00a459f1b184a9
  custom2.mp4: 236f6613885d6e20888bcd998bf1c17f623be2d4f10365468c00a459f1b184a9
```

Both renders are **byte-for-byte identical** and **frame-for-frame identical**. Effective single-worker CPU render throughput was `~13.5-14.3 fps` on the animated composition and `~17.2-17.4 fps` on the blank scaffold.

### Agentic frame inspection (`snapshot`)
Ran `hyperframes snapshot` (note: flag is `--at`, not `--times`):

```text
hyperframes snapshot -o /work/screenshots/hf_snap --at 0.5,2.0,3.5 --no-end --no-browser-gpu
Fonts: 8 loaded
3 snapshots saved (frame-00-at-0.5s.png, frame-01-at-2s.png, frame-02-at-3.5s.png) + contact-sheet.jpg
SNAP_EXIT=0
```

---

## 8. Visual Verification of Extracted Frames

Copied FFmpeg-extracted PNGs from the container to `out/screenshots/` and inspected all four locally:

- `out/screenshots/default_5s.png` (`8.9K`): Crisp centered white `Title` on `#000000` background.
- `out/screenshots/custom_0.5s.png` (`580K`): Progress bar at ~12.5%, headline and subtitle revealed, KPI card entering with counter at `8`, chart panel still awaiting entrance.
- `out/screenshots/custom_2.0s.png` (`556K`): Progress bar at 50%, KPI counter at `117`, all 5 colored SVG bars (`Lint`, `Check`, `Capture`, `Encode`, `Verify`) cleanly aligned on baseline with zero clipping or text overlap, footer and `No React Required` badge sharp.
- `out/screenshots/custom_3.5s.png` (`578K`): Progress bar near 87.5%, KPI counter settled at `120`, subtle outro upward shift and opacity fade active.

---

## 9. Cleanup

Removed the disposable container `xrl-lab-20261222-232300-981201191038-4c071f` and deleted `/tmp/xrl-lab-20261222-232300-981201191038-4c071f` on the remote host. Verified zero containers with label `xrl.run_id=lab-20261222-232300-981201191038-4c071f` remain (`REMOVED_OK`).

### Screenshots

![custom_0.5s.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261222-232300-981201191038-4c071f/screenshots/custom_0.5s.png?raw=1)
![custom_2.0s.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261222-232300-981201191038-4c071f/screenshots/custom_2.0s.png?raw=1)
![custom_3.5s.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261222-232300-981201191038-4c071f/screenshots/custom_3.5s.png?raw=1)
![default_5s.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261222-232300-981201191038-4c071f/screenshots/default_5s.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261222-232300-981201191038-4c071f/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: HyperFrames is an open-source (Apache-2.0) CLI and rendering framework that turns plain HTML, CSS, JavaScript, and seekable animations into deterministic MP4/WebM/MOV/GIF videos for developers and AI coding agents without requiring React.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Installed hyperframes@0.10.62 locally inside an isolated Linux container, verified the Node.js >=22.19 gate, ran lint/check/snapshot, and rendered both the default 10s scaffold and a custom 4s 1080p@30fps motion-graphics composition twice each. All renders completed locally with zero account login or payment required, producing byte-for-byte identical MP4 files and identical decoded framemd5 hashes across repeated runs (~13.5-17.4 render fps on 1 CPU software-GPU worker). Visual inspection confirmed crisp typography, animated KPI counting, and aligned SVG bar charts.

### Highlights
- True deterministic output: both default (300 frames) and custom (120 frames) dual renders matched identically at both file SHA-256 and decoded ffmpeg framemd5 levels.
- Strong agent-facing QA loop: `hyperframes check` caught an SVG fill-box scaling overlap (WCAG contrast drop to 2.01:1 and 90.9px overflow) and a 28px typography floor warning before rendering, and `snapshot` generates PNG frames plus a contact sheet.
- Fast local single-worker CPU/SwiftShader rendering: 1920x1080 H.264 MP4 rendered at ~17.2-17.4 fps (default 10s in 17.2-17.4s) and ~13.5-14.3 fps (custom animated 4s in 8.4-8.9s) with zero mandatory cloud login or credit card.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| CLI package version | npm hyperframes | 0.10.62 (Apache-2.0) | Installed 81 packages in 1m54.3s; 16 monorepo packages and 10 published skills on GitHub. |
| Node.js >=22.19 gate | Node.js >=22.19 required | v18.19.1 rejected (exit 1, node_version_unsupported); v22.21.1 accepted (exit 0) | Clean structured JSON error returned on unsupported Node versions. |
| Managed browser download | Local headless browser rendering | chrome-headless-shell 158.0.8127.107 downloaded in 1m13.6s | Succeeded via `browser ensure` even though `doctor` reported `unzip` missing. |
| Default 10s 1080p@30fps render | Deterministic MP4 output | 17.2s / 17.4s (1 worker, software GPU), 28,307 B, 300 frames, H.264 High yuv420p | File SHA-256 matched (4e943d81...) and decoded framemd5 SHA-256 matched (32a2397f...). |
| Custom 4s 1080p@30fps motion render | HTML/CSS/JS motion graphics to MP4 | 8.9s / 8.4s (1 worker, software GPU), 831,829 B, 120 frames, 1,663 kbps, ~13.5-14.3 render fps | File SHA-256 matched (4ae545aa...) and decoded framemd5 SHA-256 matched (236f6613...). |
| Quality check & contrast audit | Built-in lint/check/snapshot tooling | demo-custom final check passed: 0 runtime/layout/motion/craft errors, 59/59 WCAG AA contrast | Only 1 advisory lint warning (`nested_structure_needs_subcomposition`) and 1 info (`audio_none`). |

### Self-Healing Fixes
- Container shipped Node v18.19.1 and lacked ffmpeg/ffprobe/xz; BtbN FFmpeg n8.0 URL returned 404 and n8.1 timed out connecting to GitHub.: Downloaded official Node.js v22.21.1 Linux x64 into /work/tools/node and installed npm `ffmpeg-static` (7.0.2) + `ffprobe-static` (4.0.2), symlinked into /work/tools/bin (outside project folders). -> Resolved; Node v22.21.1, FFmpeg, and FFprobe passed `hyperframes doctor --json` when run from inside a project folder.
- Default auto-worker render hit `--pids-limit=256` (`EAGAIN`), and `--workers 1` hit FFmpeg libx264 exit 187 due to lingering `warmCheck.js` daemon (~94 threads) plus zombies (`pids.current=143/256`).: Terminated the lingering `warmCheck.js` daemon and its Chrome child (`pids.current` dropped to 49) and rendered with `--workers 1 --no-browser-gpu`. -> Resolved; both dual renders of `demo-default` completed cleanly with identical SHA-256 and framemd5 hashes.
- Cumulative defunct zombies (86) under PID 1 `sleep 3600` caused a subsequent `hyperframes check` run to hit the 120s page-load deadline; symlinked cache under group-writable `/work/tools` was rejected by HyperFrames security check.: Restarted the disposable container with `--init` (same isolation flags) and copied the Chrome cache back into a private directory (`[REDACTED_PATH]/.cache/hyperframes`) with `chmod go-w`. -> Resolved; `pids.current` reset to 4, `hyperframes check` passed cleanly (59/59 contrast, 0 layout issues), and both `demo-custom` renders matched bit-for-bit.

### Setup Caveats & Gotchas
- In tight Docker containers (`--pids-limit=256`), default auto-worker selection spawns 5 Chrome processes and hits `EAGAIN`, and `hyperframes check` leaves a persistent `warmCheck.js` daemon + headless Chrome alive; pass `--workers 1 --no-browser-gpu`, use `--init` (to reap zombies), and stop `warmCheck.js` before rendering under strict PID caps.
- Security hardening deliberately refuses to run `ffmpeg`/`ffprobe` located inside the project root (`cwd`) or a Chrome cache directory with group/other write permissions (`chmod go-w` required).
- `hyperframes doctor` flags `unzip` as missing and warns that FFmpeg versions other than `8.0.1` may differ on loudness numbers, though `browser ensure` still extracted Chrome and `ffmpeg-static 7.0.2` encoded H.264 MP4 cleanly.
- The `hyperframes snapshot` timestamp flag is `--at 0.5,2.0,3.5` (not `--times`), and the default starter template loads GSAP `3.15.0` from jsDelivr CDN (consider vendoring locally for offline CI renders).
- Animating SVG `<rect>` bars via CSS `transform-box: fill-box` + `scaleY` caused baseline overshoot/overlap in headless Chrome; animating SVG `attr: { y, height }` directly fixed both layout and contrast checks.

### Quote Tweet Draft
> For devs and AI agents turning plain HTML/CSS/JS into video without React, HyperFrames renders byte-identical 1080p MP4s locally at ~13.5-17.4 fps on 1 CPU worker. Note it requires Node >=22.19.
> 
> Full hands-on test log & gotchas in the reply below.
