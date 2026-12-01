# Hands-on Evaluation Plan: `wheresryan22/anatomy`

## Execution Environment
- **Route**: `prompt_cli` on local macOS (strictly headless CLI; no GUI windows or focus stealing).
- **Tools**:
  - Node.js `v22.21.1` / npm `10.9.4`
  - `npx skills` CLI (installing project-locally into `/tmp/xrl-lab-20261201-183250-927110000743-cecada/work/project-test` to keep global `~/.claude/skills` untouched)
  - Claude Code CLI `2.1.332` (`claude -p`)
  - Headless Google Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`) invoked by Anatomy's built-in `scripts/capture.mjs`, `scripts/drive.mjs`, and `scripts/lines.mjs`
- **Workspace**:
  - Project skill test: `/tmp/xrl-lab-20261201-183250-927110000743-cecada/work/project-test`
  - Cloned upstream repo: `/tmp/xrl-lab-20261201-183250-927110000743-cecada/work/anatomy-repo`
  - Screenshots: `/tmp/xrl-lab-20261201-183250-927110000743-cecada/out/screenshots/`

## Deployment & Test Steps
1. **Skill Installation (`npx skills add`)**:
   - Initialize a clean git repository in `work/project-test` and run `npx --yes skills add wheresryan22/anatomy -a claude-code -y`.
   - Measure installation time, disk footprint, file layout, and confirm zero `node_modules` / runtime dependencies and no unintended global `~/.claude/skills/anatomy` creation.
2. **Upstream Repo Verification**:
   - Shallow-clone `https://github.com/wheresryan22/anatomy.git` into `work/anatomy-repo`.
   - Rebuild all framework-free examples (`dial-indicator`, `desk-computer`, `push-button`, `ripple-tank`, `arcade-cabinet`, `raptor-engine`, `turning-dial`) in dark and `--light` modes, and check `git diff --exit-code` for byte-for-byte determinism.
   - Run geometry audits (`--audit`) on `arcade-cabinet` and `raptor-engine`.
   - Run Anatomy's headless Chrome scripts (`lines.mjs`, `capture.mjs`, `drive.mjs` including `--no-webgl` fallback) on reference examples.
   - Run `node --test scripts/*.test.mjs` both bare and with CI's temporary React/TypeScript/esbuild dev test dependencies.
3. **End-to-End `/anatomy` Generation via Claude Code CLI**:
   - Run `claude -p "/anatomy explain how a token bucket rate limiter works, interactive..."` inside `work/project-test` with `--permission-mode bypassPermissions --no-session-persistence --output-format json`.
   - Measure wall-clock time, turns, and generated artifacts.
4. **Independent Verification & Visual Inspection**:
   - Re-run the generated Node build script (dark & `--light`), check HTML sizes, SVG part counts, and zero external CDN links.
   - Independently execute `lines.mjs`, `capture.mjs` (desktop light/dark + 390px phone), and `drive.mjs` (pointer + keyboard controls and live readout updates).
   - Visually inspect all generated PNG screenshots.

## Expected Observable Behavior
- Zero runtime npm dependencies for the kit and built standalone HTML figures.
- Reproducible example HTML builds matching committed files byte-for-byte.
- Geometry audits ending in `audit passed` and line checks returning `line ends: 0`.
- Live `/anatomy` invocation generating a self-contained interactive isometric figure explaining a token bucket rate limiter with working pointer/keyboard interaction, live numerical readouts, and zero console errors.
