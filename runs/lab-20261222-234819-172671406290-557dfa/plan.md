# Hands-On Evaluation Plan: `azakhary/humanoit`

- **Run ID**: `lab-20261222-234819-172671406290-557dfa`
- **Target Repository**: `https://github.com/azakhary/humanoit`
- **Verification Goal**: Fetch the repository, install dependencies with `npm ci`, complete `npm run setup:local` into an isolated private asset directory outside the checkout, run the public test suite (`npm run test:public`), start `npm run dev` on `localhost:5848`, open the app in a desktop Chromium sandbox (`ego-browser`, `Profile 1`), create a New Project, exercise sculpting/dressing controls, export both **Rigged model (GLB)** and **Surface model (OBJ)**, validate both exported files, and capture screenshots.

## Execution Environment
- **Build & Server Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), inside a disposable Docker container running the official `node:22-slim` image with dropped capabilities, `no-new-privileges`, `pids-limit=256`, `16g` memory cap, `8` CPUs, non-root user mapping, and a bind-mounted run directory. Because the local dev server binds strictly to loopback inside the container, a minimal in-container Node TCP forwarder relays container port `15848` to `localhost:5848`, mapped only to loopback on the remote host.
- **Browser Verification**: Local desktop Chromium via `ego-browser` sandbox (`Profile 1`) connected to `http://localhost:5848/` over an SSH loopback tunnel so WebGL2 rendering and file downloads behave like a real desktop Chrome session.

## Ordered Test Steps
1. **Container & Source Fetch**: Start the disposable `node:22-slim` container, query the GitHub API for the latest `main` commit metadata, download and extract the `main` branch tarball into `/work/humanoit`, and record Node/npm versions and source size.
2. **Dependencies & Local Setup**: Run `npm ci` and measure wall-clock time, package count, and `node_modules` size. Verify the non-interactive EULA guard on `npm run setup:local` without the acceptance flag, then run `npm run setup:local` with the target directory `/work/humanoit-home` and `--accept-terms`. Verify all downloaded files, SHA-256 verification manifests, total asset size versus the claimed ~83 MB, and `.env.local` creation (storing the preview home setting outside the checkout).
3. **Public Tests & License Check**: Run `npm run test:public` and `npm run licenses:check`, recording exit codes, timing, and test counts.
4. **Build & Dev Server**: Launch the in-container loopback relay and `npm run dev` (which compiles the web bundle with Vite into `output/web` and serves the editor on port `5848`). Record startup/build duration, bundle size, and HTTP 200 checks on `/`, `/editor`, and `/character/manifest.json`. Establish an SSH loopback tunnel from local `localhost:5848`.
5. **Browser End-to-End Test**: Open `http://localhost:5848/` in `ego-browser` (`Profile 1`), capture the landing screenshot, click **New Project**, measure cold load timing and `/character/` resource transfers, confirm WebGL rendering and zero console/page errors, test interactive body/pose/clothing controls, and capture editor screenshots.
6. **Export & File Validation**: Open **Export**, download both **Rigged model** (`.glb`) and **Surface model** (`.obj`), measure export durations, and validate binary headers, mesh/joint/material/image counts (GLB) and vertex/UV/normal/face counts (OBJ) locally with Node. Visually inspect saved screenshots.
7. **Cleanup & Reporting**: Finish the browser TaskSpace, terminate the SSH tunnel, remove the disposable Docker container and remote temporary directory, write `execution.md` and `result.json`, and run privacy/JSON validation checks.

## Expected Observable Behavior
- `npm ci` installs cleanly with Node 22.12+.
- `npm run setup:local` refuses non-interactive download until `--accept-terms` is passed, then downloads and SHA-256-verifies ~83 MB of character and material files into `/work/humanoit-home/PrivateAssets`.
- `npm run test:public` passes without requiring local private assets.
- `npm run dev` builds `output/web` and serves the editor at `http://localhost:5848/`.
- Clicking **New Project** loads the Petite 3D character in WebGL2 with interactive body/face/clothing/pose controls and exports valid rigged `.glb` and posed `.obj` files.
