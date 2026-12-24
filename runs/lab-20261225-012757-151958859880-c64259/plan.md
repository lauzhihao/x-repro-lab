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
