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
