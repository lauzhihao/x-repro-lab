# Agent skill generating a 7-second launch video from a website URL with Remotion

- **Run ID (`run_id`)**: `lab-20261225-012757-151958859880-c64259`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/AtharvaXDevs/status/2136141151958859880
- **Author**: [@AtharvaXDevs](https://x.com/AtharvaXDevs)
- **Topic**: Agent skill generating a 7-second launch video from a website URL with Remotion
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-24T17:27:23.385Z` -> Finished `2026-12-24T17:37:29.683Z` (**10.1 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `atharvamhaske/viral-hook-launch` (github_repo)
- **Verification Goal**: Clone the repository in an isolated container with Node 22.18+, install dependencies inside skills/viral-hook-launch/film, run npm run brand against a public sample URL, inspect the generated src/brand.json, execute npm run render to produce out/hook.mp4 (verify 1920x1080, 60 fps, ~7 s duration), and run npm run sheet to verify scene check-sheet generation.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.99 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.91 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.06 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.05 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.05 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.03 | PASS (NO) |

## 2. Execution Plan

# Hands-On Review Plan: `atharvamhaske/viral-hook-launch`

## Run ID
`lab-20261225-012757-151958859880-c64259`

## Execution Environment
- **Node**: `ubuntu_rtx5060` (SSH `ubuntu-rtx5060`)
- **Container image**: `local/claude-tokyo:ubuntu24` (runs non-root `uid=1000(claude)`, reliable outbound HTTPS, pre-installed Chrome shared libraries, `curl`, `wget`, `tar`, `python3`)
- **Container isolation flags**: `--rm --name xrl-lab-20261225-012757-151958859880-c64259 --label xrl.run_id=lab-20261225-012757-151958859880-c64259 --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -v /tmp/xrl-lab-20261225-012757-151958859880-c64259:/work -w /work`
- **Tool bootstrap (ephemeral inside `/work`)**:
  - `local/claude-tokyo:ubuntu24` ships with Node v18.19.1 and lacks `npm`, `git`, and `ffmpeg`, while the repo requires Node 22.18+ (for native TS stripping in `scripts/sheet.mjs`) and `ffmpeg` for `npm run sheet`.
  - Download official Node.js `v22.21.1` Linux x64 `.tar.gz` into `/work/.tools/node` and prepend `/work/.tools/node/bin` to `PATH`.
  - Fetch repository archive (`main.tar.gz`) via `curl` and extract into `/work/repo`.
  - Reuse Remotion's bundled `@remotion/compositor-linux-x64-gnu` (`ffmpeg`/`ffprobe`) if present, or fall back to a static Linux x64 `ffmpeg` binary in `/work/.tools/bin`.

## Sample Target URL
- `https://lucide.dev` (public, lightweight, clean brand icon/colors; also credited in repo README for icons).

## Verification Steps
1. Bootstrap Node `v22.21.1`, download `atharvamhaske/viral-hook-launch`, copy `skills/viral-hook-launch/film` to `/work/my-hook`.
2. Run and time `npm install`; verify package count and check for bundled Remotion compositor `ffmpeg`/`ffprobe`.
3. Run and time `npm run brand -- https://lucide.dev` (unmodified first; apply bounded self-healing if Chromium requires `--no-sandbox --disable-dev-shm-usage` under `--cap-drop=ALL`).
4. Inspect generated `src/brand.json` and `public/brand/` assets; run `npm run typecheck`.
5. Run and time `npm run render` (unmodified first; apply bounded self-healing if concurrency/GL flags are needed under `--pids-limit=256`).
6. Probe `out/hook.mp4` with `ffprobe` for codec, resolution (`1920x1080`), frame rate (`60 fps`), frame count (`422`), duration (~`7.033s`), and audio streams.
7. Run and time `npm run sheet` to produce `out/sheet.png`; verify image dimensions and extract full-resolution mid/final frames.
8. Copy visual outputs locally into `out/screenshots/`, inspect with visual tool, then remove remote container and `/tmp/xrl-lab-20261225-012757-151958859880-c64259`.
9. Write `execution.md` and `result.json`, validate JSON and check for any leaked sensitive strings.

## Expected Observable Behavior
- `npm run brand` extracts logo, accent color, fonts, desktop/mobile screenshots, `src/brand.json`, `public/brand/ascii.json`, and `public/brand/site.json`.
- `npm run render` produces a silent `out/hook.mp4` at `1920x1080`, `60 fps`, `422` frames (~`7.03s`).
- `npm run sheet` produces a 5×6 scene check sheet `out/sheet.png` showing all 30 scenes with the logo centered and the product name/domain landing in the final frame.

## 3. Execution Log & Self-Healing

# Execution Log: `atharvamhaske/viral-hook-launch`

- **Run ID**: `lab-20261225-012757-151958859880-c64259`
- **Repository**: `atharvamhaske/viral-hook-launch` (`main` at commit `0d6cf4880f35`, dated `2026-12-23T18:36:59Z`, `"fix: drop the glows behind the logo"`)
- **Node / Container**: `ubuntu_rtx5060` (SSH `ubuntu-rtx5060`), Docker image `local/claude-tokyo:ubuntu24` (`x86_64`, non-root `uid=1000(claude)`), run with `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`

## 1. Environment Probe & Tool Bootstrap

Probing `local/claude-tokyo:ubuntu24` showed Node `v18.19.1`, no `npm`, no `git`, and no `ffmpeg`, alongside `curl`, `wget`, `tar`, `python3`, and Chrome runtime libraries. Because `viral-hook-launch` requires Node 22.18+ (for native TypeScript import stripping in `scripts/sheet.mjs`), Node `v22.21.1` was downloaded and unpacked ephemerally into `/work/.tools/node`. The repository archive (`main.tar.gz`) was fetched with `curl` and copied per the README standalone workflow:

```bash
curl -fsSL https://nodejs.org/dist/v22.21.1/node-v22.21.1-linux-x64.tar.gz | tar -xz -C /work/.tools/node --strip-components=1
node -v   # v22.21.1
npm -v    # 10.9.4

curl -fsSL https://github.com/atharvamhaske/viral-hook-launch/archive/refs/heads/main.tar.gz | tar -xz -C /work/repo
cp -R /work/repo/viral-hook-launch-main/skills/viral-hook-launch/film /work/my-hook
cd /work/my-hook
```

## 2. Dependency Installation & Baseline Typecheck

```bash
npm install --no-audit --no-fund
```

Observed output:
```text
added 247 packages in 8s
NPM_INSTALL_EXIT=0
NPM_INSTALL_SECONDS=9
```

Remotion installed its bundled compositor at `node_modules/@remotion/compositor-linux-x64-gnu/`, including `ffmpeg version n7.1` and `ffprobe version n7.1`.

Baseline typecheck before `npm run brand` (expectedly missing generated `src/brand.json`):
```text
> typecheck
> tsc --noEmit

src/brand.ts(2,18): error TS2307: Cannot find module './brand.json' or its corresponding type declarations.
TYPECHECK_BASELINE_EXIT=2
```

## 3. Brand Extraction (`npm run brand`)

### Attempt 1 & 2: `https://lucide.dev` (timed out at `waitUntil: 'load'`)

On the first run, `ensureBrowser()` downloaded Remotion's Chrome Headless Shell (`102.5 Mb`) cleanly into `node_modules/.remotion/chrome-headless-shell/`. Even under `--cap-drop=ALL --security-opt=no-new-privileges`, Chromium launched without requiring `--no-sandbox` modifications. However, `page.goto("https://lucide.dev/", { waitUntil: "load", timeout: 45_000 })` timed out twice:

```text
> brand
> node scripts/brand.mjs https://lucide.dev

Downloading Chrome Headless Shell - 102.5 Mb/102.5 Mb
page.goto: Timeout 45000ms exceeded.
Call log:
  - navigating to "https://lucide.dev/", waiting until "load"
    at visit (/work/my-hook/scripts/brand.mjs:29:29)
BRAND_EXIT=1
BRAND_SECONDS=52
```

Retry with browser cached also failed (`BRAND_EXIT=1`, `BRAND_SECONDS=45`). A quick Playwright diagnostic revealed `domcontentloaded` succeeded in `896 ms` with title `Lucide`, and identified the exact blocker holding the `load` event open on parallel desktop/phone contexts:

```text
DESK LOAD ERR in 15004 ms: page.goto: Timeout 15000ms exceeded.
DESK INFLIGHT count: 3 [
  'https://github.com/ericfennis.png?size=192',
  'https://github.com/karsa-mistmere.png?size=192',
  'https://github.com/jguddas.png?size=192'
]
PHONE LOAD ERR in 15005 ms: page.goto: Timeout 15000ms exceeded.
PHONE INFLIGHT count: 1 [ 'https://github.com/jguddas.png?size=192' ]
```

### Attempt 3: Unmodified `npm run brand -- https://vite.dev` (succeeded)

```bash
npm run brand -- https://vite.dev
```

Observed output:
```text
Vite: accent #b39aff, flat logo from the site icon, 3 font files, 4 screenshots.
The site's own words are in public/brand/site.json. Now rewrite the text in src/brand.json with them.
VITE_BRAND_EXIT=0
VITE_BRAND_SECONDS=11
```

Key extracted fields in `src/brand.json`:
- `name`: `"Vite"`, `domain`: `"vite.dev"`, `accent`: `"#b39aff"`, `dark`: `true`
- `logo`: `from: "site icon"`, `kind: "flat"`, `light: false`, `ratio: 1.0496` (`public/brand/logo.png`, `550,735` bytes)
- `fonts`: display `"APK Protocol"` (weights `500`, `700`), body `"Inter"` (`100 900`) — 3 `.woff2` files downloaded (`font-0.woff2` `38,140` B, `font-1.woff2` `38,280` B, `font-2.woff2` `67,792` B)
- `headline`: `"The Build Tool for the Web"`, `command`: `"$ npm create vite@latest"`
- `shots`: `page-0.png` (`313,834` B), `page-1.png` (`551,620` B), `page-2.png` (`1,358,890` B), `page-3.png` (`850,315` B), plus `phone.png` (`279,488` B)

No edits were made to `scripts/brand.mjs` or `src/brand.json`.

## 4. Typecheck & Video Render (`npm run render`)

```bash
npm run typecheck
npm run render
```

Observed output:
```text
TYPECHECK_EXIT=0
RENDER_EXIT=0
RENDER_SECONDS=21
-rw-r--r-- 1 claude claude 5.2M Dec 24 17:35 out/hook.mp4
```

`ffprobe` verification on `out/hook.mp4` (`5,360,291` bytes):
```text
index=0
codec_name=h264
profile=High
codec_type=video
width=1920
height=1080
pix_fmt=yuv420p
r_frame_rate=60/1
avg_frame_rate=60/1
duration=7.033333
nb_frames=422
size=5360291
bit_rate=6097013
```

No audio stream is present (matching README: film is silent unless `sound` is configured).

## 5. Scene Check Sheet (`npm run sheet`)

First attempt pointed at Remotion's bundled `node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg` (`n7.1`), which failed because Remotion's stripped binary omits the `select` and `tile` filters (only `scale` and `zscale` are compiled in):

```text
[AVFilterGraph] No option name near 'eq(n,2)+eq(n,6)+...'
SHEET_EXIT=1
```

Checking filters confirmed:
```text
 ..C scale             V->V       (null)
 .SC zscale            V->V       (null)
```

Self-healing fix: downloaded static full `ffmpeg 7.0.2-static` (`johnvansickle.com`) into `/work/.tools/bin` (extracted via Python `tarfile` `r:xz` since `xz` is absent in the image) and re-ran unmodified `npm run sheet`:

```text
> sheet
> node scripts/sheet.mjs

out/sheet.png: build, dawn, field, chips, night, keys, wave, marquee, lines, word1, word2, word3, word4, waveBright, hills, words, orbit, terminal, list, ends, dock, phone, dawnAgain, closeup, laptop, tagline, ascii, cards, strips, name
SHEET_EXIT=0
SHEET_SECONDS=1
codec_name=png
width=2416
height=1640
pix_fmt=rgb24
```

File size: `903,865` bytes (`883K`).

## 6. Visual Inspection

Copied screenshots locally under `/tmp/xrl-lab-20261225-012757-151958859880-c64259/out/screenshots/`:
- `sheet.png` (5×6 grid of all 30 scenes)
- `frame-169-phone.png` (iPhone mockup scene)
- `frame-229-laptop.png` (MacBook mockup scene)
- `frame-421-final.png` (final landing frame)
- `vite-logo.png` (extracted logo mark)

Observations from inspecting the images:
- All 30 scenes rendered cleanly with the extracted Vite lightning mark pinned dead center and auto-recolored white on dark backgrounds, black on `#b39aff` brand surfaces, and full gradient on light surfaces.
- Real extracted typography (`APK Protocol` / `Inter`), real command (`$ npm create vite@latest`), ASCII logo watermark (`Meet Vite.`), iPhone mobile capture, and MacBook desktop capture (`The Build Tool for the Web`) all rendered cleanly.
- `frame-421-final.png` lands cleanly with the white bolt mark, `Vite` wordmark, and `#b39aff` `vite.dev` domain on dark background.
- Placeholder copy caveats (before manual `src/brand.json` edits): `ends` defaults to `"Vite"` (producing `[logo] Vite`), `Free & open source` repeats across scenes, the `closeup` scene's centered black bolt slightly overlaps the subtext on `page-1.png`, and the `words` vertical column passes tightly behind the centered logo.

## 7. Cleanup

Removed the disposable Docker container and remote temp directory:
```text
CLEAN
DOCKER_CLEAN
```

### Screenshots

![frame-169-phone.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-012757-151958859880-c64259/screenshots/frame-169-phone.png?raw=1)
![frame-229-laptop.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-012757-151958859880-c64259/screenshots/frame-229-laptop.png?raw=1)
![frame-421-final.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-012757-151958859880-c64259/screenshots/frame-421-final.png?raw=1)
![sheet.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-012757-151958859880-c64259/screenshots/sheet.png?raw=1)
![vite-logo.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-012757-151958859880-c64259/screenshots/vite-logo.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-012757-151958859880-c64259/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: An agent skill and standalone Remotion project that scrapes a website's logo, accent color, fonts, copy, and desktop/mobile screenshots to render a 7-second, 60 fps pinned-logo launch video with a 30-scene check sheet.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Tested unmodified in a disposable Ubuntu 24.04 container with Node v22.21.1 against https://vite.dev: npm install finished in 9 s (247 packages), npm run brand extracted logo/accent/3 fonts/5 screenshots in 11 s, npm run render produced a 5.2 MB 1920x1080 60 fps 422-frame (7.03 s) H.264 MP4 in 21 s, and npm run sheet generated a 2416x1640 30-scene contact sheet in 1 s using full static ffmpeg 7.0.2. Initial attempts against https://lucide.dev timed out at 45 s because scripts/brand.mjs uses waitUntil: 'load' and three third-party GitHub avatar PNG requests stayed in-flight.

### Highlights
- Fast end-to-end unmodified pipeline on https://vite.dev: 9 s install, 11 s brand scrape, 21 s 1080p60 render (422 frames), and 1 s contact sheet generation.
- Clean automated brand extraction: correctly pulled Vite's #b39aff accent, flat bolt icon, 3 webfont .woff2 files (APK Protocol 500/700 and Inter 100-900), real headline, '$ npm create vite@latest' command, and desktop/mobile captures.
- Runs unmodified under hardened Docker flags (--cap-drop=ALL --security-opt=no-new-privileges) without requiring custom Chromium --no-sandbox patches.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| npm_install_time | not specified | 9 s (247 packages, 8 s reported by npm) | With Node v22.21.1 and npm 10.9.4 in Ubuntu 24.04 container |
| brand_extraction_time | not specified | 11 s on https://vite.dev (timed out at 45 s on https://lucide.dev) | After one-time 102.5 MB Chrome Headless Shell download |
| render_time | not specified | 21 s | Unmodified remotion render --crf=13 on 8-vCPU container |
| video_resolution_and_fps | 1920x1080, 60 fps | 1920x1080, 60/1 fps (h264 High, yuv420p, 6.1 Mbps) | Verified via ffprobe; 5,360,291 bytes (5.2 MB), silent (no audio stream) |
| video_duration | 7 seconds (7.03 s in SKILL.md) | 7.033333 s (422 frames) | Verified via ffprobe |
| check_sheet_generation | 30-scene check sheet via ffmpeg | 1 s, out/sheet.png 2416x1640 rgb24 (903,865 bytes) | Requires full ffmpeg with select/tile filters; Remotion bundled ffmpeg n7.1 does not include them |

### Self-Healing Fixes
- Container image local/claude-tokyo:ubuntu24 had Node v18.19.1 and lacked npm, git, and xz (repo requires Node 22.18+ for native TS stripping in scripts/sheet.mjs).: Bootstrapped official Node.js v22.21.1 Linux x64 tarball into /work/.tools/node and fetched the repo archive via curl. -> Node v22.21.1 and npm 10.9.4 worked cleanly; repo installed and ran unmodified.
- npm run brand -- https://lucide.dev timed out twice at 45 s waiting for the load event due to three in-flight github.com avatar PNG requests.: Diagnosed in-flight requests with Playwright and switched the verification target URL to https://vite.dev without modifying repo code. -> Unmodified npm run brand -- https://vite.dev succeeded in 11 s.
- npm run sheet failed when invoking Remotion's stripped bundled ffmpeg n7.1 (missing select and tile filters).: Downloaded static ffmpeg 7.0.2 (extracted via Python tarfile r:xz) into /work/.tools/bin and prepended it to command search path. -> Unmodified npm run sheet succeeded in 1 s and produced a valid 2416x1640 30-scene PNG.

### Setup Caveats & Gotchas
- scripts/brand.mjs waits on waitUntil: 'load' (45 s timeout) across parallel desktop and mobile contexts; sites with slow third-party assets (observed with three github.com avatar PNGs on https://lucide.dev) fail with TimeoutError even though domcontentloaded completed in 896 ms.
- Remotion's bundled ffmpeg n7.1 only compiles scale and zscale filters (no select or tile), so npm run sheet fails unless a full system/static ffmpeg is installed.
- npm run typecheck fails before npm run brand runs because src/brand.ts imports ./brand.json, which is only generated during brand extraction.
- Auto-populated placeholder text in src/brand.json needs manual editing before publishing: e.g., ends defaults to the product name, short copy repeats across scenes, and the centered logo can slightly overlap underlying text in the closeup and words scenes.
- Output MP4 has no audio track by default (sound is null until a licensed track is supplied), and the opening second flashes rapidly between light and dark frames.

### Quote Tweet Draft
> Useful for devs who want a 7s launch video straight from a site URL without editing. Scraped Vite in 11s and rendered 1080p60 (5.2 MB) in 21s, though slow assets can trip the 45s load timeout.
> 
> Full hands-on test log & gotchas in the reply below.
