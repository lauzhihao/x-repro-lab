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
