# Evaluation Plan: `xikhar/papercraft`

## 1. Execution Environment & Tools
- **Mode**: `prompt_cli` / `mac_headless` (strictly local macOS CLI/headless; no GUI windows opened, no remote containers needed, no global home-directory modifications).
- **Local Toolchain**:
  - Node.js `v22.21.1` + `npx` (for `npx skills add` and `tests/unit.mjs`)
  - `uv` with isolated Python 3.12 virtual environment (`/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/.venv`) containing `playwright`, `numpy`, and `pillow`
  - System Google Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`) launched headlessly via Playwright `channel='chrome'`
  - Homebrew `ffmpeg` 9.1 / `ffprobe` (for MP4 encoding, calibration check, frame extraction, and `ebur128` audio LUFS verification)

## 2. Deployment & Test Steps
1. **Skill Installation UX (`npx skills add xikhar/papercraft`)**:
   - Create isolated project folder `/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/install-test`.
   - Run `npx -y skills add xikhar/papercraft --list` and `npx -y skills add xikhar/papercraft -a claude-code --copy -y` (project-scoped, never `-g`).
   - Verify directory layout, file count, and disk footprint.
2. **Repository Clone & Official Test Suites**:
   - Clone `https://github.com/xikhar/papercraft.git` into `/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/papercraft`.
   - Provision isolated Python 3.12 venv via `uv`.
   - Execute `node tests/unit.mjs`, `python -I -B tests/cutouts.py`, and `python -I -B tests/browser.py --keep ...`.
3. **Original Pop-Up Scene Creation, Critique Loop, & Multi-Format Video Export**:
   - Follow `SKILL.md` and the `popup-3d` harness/template conventions to build a coastal lighthouse & harbour town pop-up diorama (`/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/work/demo-harbour/`) using `paperkit-2d.js`, `paperkit-3d.js`, `paper-motion.js`, `paper-life.js`, `paper-sound.js`, and `paper-music.js`.
   - Run `capture.py` for stills (`overview`, `midrise`, `key`, `mood=dusk`) and `measure.py` for objective look-gate checks (`storybook` and `dusk` profiles).
   - Inspect rendered stills visually and iteratively tune `scene.js`, generating an A/B sheet via `ab_sheet.py` if iterated.
   - Export 9:16 vertical Reel (`1080x1920`, 30fps, 6s, `--audio --verify-frames 5`) and 16:9 1080p (`1920x1080`, 60fps, 4s, `--audio`) MP4 clips, verifying streams/frame counts/color space via `ffprobe` and integrated LUFS via `ffmpeg`.
4. **Artifact Collection**:
   - Save screenshots to `/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/screenshots/`.
   - Write `/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/execution.md` and `/tmp/xrl-lab-20261210-133419-544782061884-d1db2c/out/result.json`.

## 3. Expected Observable Behavior
- `npx skills add` installs `skills/papercraft/` cleanly into project scope without errors.
- All three upstream test suites pass cleanly in headless Chrome + Node + Python 3.12.
- The original `demo-harbour` scene renders with zero page errors, clears `measure.py` look gates, and exports color-calibrated 30fps 9:16 and 60fps 16:9 MP4 videos with procedural foley + felt-piano audio.
