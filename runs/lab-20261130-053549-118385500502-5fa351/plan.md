# Execution Plan (`lab-20261130-053549-118385500502-5fa351`)

## Target Repositories
1. **`hahhforest/pi-textbook`**: Executable Chinese engineering textbook website ("动手学 Pi") built with `vinext` / Next.js / Vite / TypeScript.
2. **`hahhforest/pi` (branch `course/build-your-own-pi`)**: Companion 15-checkpoint executable course codebase (`packages/pi-course`) with `checkpoint` and `practice` CLI helpers.

## Execution Environment & Route Adjustment
- **Route**: `mac_headless` (adjusted from `ubuntu_rtx5060`).
- **Justification**: On `ubuntu_rtx5060`, outbound HTTPS to `github.com` port 443 timed out inside both `node:22-slim` and `local/claude-tokyo:ubuntu24` containers. Checking `orin_64g` showed Node `v12.22.9`, which is below the required `>=22.13.0` / `>=22.19.0` engine constraints. Neither repository requires GPU, and `mac_headless` provides Node `v22.21.1`, npm `10.9.4`, git `2.50.1`, and reliable GitHub/npm connectivity. All execution on `mac_headless` is strictly CLI/headless inside `/tmp/xrl-lab-20261130-053549-118385500502-5fa351/work`.

## Exact Deployment & Test Steps
1. **Cleanup Remote Sandbox**:
   - Remove the unused disposable container and scratch directory on `ubuntu_rtx5060`.
2. **Textbook Repo (`hahhforest/pi-textbook`)**:
   - Clone into `/tmp/xrl-lab-20261130-053549-118385500502-5fa351/work/pi-textbook`, record commit SHA, chapter count, and disk usage.
   - Run `npm install` and record installation duration and package count.
   - Run static verification, tests, and production build:
     - `npm run content:build`
     - `npm run learning:verify`
     - `npm run typecheck`
     - `npm run workshop:verify`
     - `npm run build`
     - `node --test tests/rendered-html.test.mjs`
   - Start `npm run dev` headlessly, wait for listening localhost port, measure cold-start time, and probe `/`, `/learn/prologue`, `/learn/provider-adapter`, and `/learn/eval-capstone` with `curl` for HTTP 200 and expected Chinese textbook HTML content; stop the dev server cleanly afterward.
3. **Course Code Repo (`hahhforest/pi`, branch `course/build-your-own-pi`)**:
   - Clone into `/tmp/xrl-lab-20261130-053549-118385500502-5fa351/work/pi-course` (sibling to `pi-textbook`).
   - Inspect commit history (`course(00)`..`course(14)` from base `8479bd84`) and `course-v1/*` / `pi-course-v1` tags.
   - Run `npm install`, `npm run check -w @pi/course`, and `npm test -w @pi/course`.
   - Test learner workflow: `npm run checkpoint -w @pi/course -- 00|05|14` and `npm run practice -w @pi/course -- 05 ../pi-practice-05`. Inspect generated practice directory (confirm no `.git`, inspect `LEARNING.md`, test running focused tests).
   - Run cross-repo `npm run history:verify` from `pi-textbook`.
4. **Cleanup & Reporting**:
   - Confirm no stray background processes remain.
   - Write `execution.md` and `result.json` to `/tmp/xrl-lab-20261130-053549-118385500502-5fa351/out/`.

## Expected Observable Behavior
- Both repos clone cleanly from GitHub with all 15 checkpoints (`00`–`14`) present.
- `pi-textbook` installs, passes content/learning/workshop/typecheck/rendered-HTML checks, builds, and serves HTTP 200 textbook pages locally via `npm run dev`.
- `@pi/course` compiles and passes its checkpoint test suite; `practice` generates a clean non-git exercise directory with `LEARNING.md`; `history:verify` confirms commit history matches the textbook manifest.
