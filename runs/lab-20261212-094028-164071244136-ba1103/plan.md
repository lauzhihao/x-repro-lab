# Execution Plan: `xikhar/papercraft` Hands-On Evaluation (`lab-20261212-094028-164071244136-ba1103`)

## Target & Environment
- **Repository**: `xikhar/papercraft` (MIT License, 4,429 GitHub stars, skill version `0.7.0`)
- **Route**: `prompt_cli` on local macOS (strictly headless CLI; no GUI windows or macOS focus stealing)
- **Tools**: Node `v22.21.1` / `npx`, `git`, `uv` + isolated Python 3.12 virtualenv (`work/.venv` with `playwright`, `numpy`, `pillow`), `ffmpeg`/`ffprobe`, headless Chrome, Claude Code CLI (`2.1.341`) with `codex-cli` (`0.174.0`) fallback
- **Isolation**: Project-scoped `npx skills add` inside `work/skill-install-test` (no global skill install); Python packages isolated in `work/.venv`; screenshots saved to `out/screenshots/`

## Deployment & Verification Steps
1. **Clone & Project-Local Skill Install**:
   - Clone `https://github.com/xikhar/papercraft.git` into `work/papercraft` and record clone time, commit SHA, and file/size summary.
   - Initialize `work/skill-install-test` with `git init`, run `npx --yes skills add xikhar/papercraft --list`, and install locally for `claude-code` (`--agent claude-code -y --copy`), verifying `.claude/skills/papercraft/` contents and `npx --yes skills list`.
2. **Isolated Python Environment & Deterministic Tests**:
   - Create `work/.venv` via `uv venv --python 3.12` and install `playwright`, `numpy`, `pillow`.
   - Run `node tests/unit.mjs` and `work/.venv/bin/python tests/cutouts.py`.
3. **Headless Browser Template, WASD Walk, Reel MP4 & Full `tests/browser.py`**:
   - Run `scripts/capture.py` on `skills/papercraft/assets` (`templates/popup-3d/index.html`) for `overview`, `midrise`, `wasd_walk:hold=KeyW+KeyD,1.5`, and `--size reel "reel_clip:video=3,30,KeyW,3.2" --audio`.
   - Run full `tests/browser.py --keep work/captures/browser-suite` to verify 3D moods (`overview`, `dusk`, `night`), `measure.py` look gates, hero card-clipping check, 2D template, `structures.html`, WebCodecs vs PNG video frames/colour calibration, hero-less film mood/lamps/time-stills, and MP4 audio LUFS/peak levels.
4. **Agent CLI Invocation with Installed `papercraft` Skill**:
   - Run `claude -p --no-session-persistence --permission-mode bypassPermissions` inside `work/skill-install-test` (fallback to `codex exec` if needed) to build an original Three.js pop-up papercraft diorama (`./mars-dome/`: `"a dome on Mars as a paper diorama, with a rover that pops up"`).
5. **Render, Measure & Visually Inspect Generated Scene**:
   - Run `capture.py` (`overview`, `midrise`) and `measure.py` on `./mars-dome/`, copy representative screenshots to `out/screenshots/`, and inspect them visually.
6. **Produce Final Artifacts**:
   - Write `out/execution.md` (in Chinese) and `out/result.json`, validate JSON schema, and verify no sensitive fields or stray processes remain.

## Expected Observable Behavior
- `npx skills add xikhar/papercraft` installs the full `papercraft` skill cleanly into `.claude/skills/papercraft/`.
- `tests/unit.mjs`, `tests/cutouts.py`, and `tests/browser.py` pass with zero page errors and zero hero clipping.
- Both the bundled countryside template (including WASD movement and 9:16 Reel MP4 + audio) and the newly generated Mars dome diorama render with layered cardstock silhouettes, soft coloured shadows, and tilt-shift macro focus.
