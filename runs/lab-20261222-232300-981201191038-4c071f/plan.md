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
