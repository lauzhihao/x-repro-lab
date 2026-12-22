# Open-source browser 3D character editor for sculpting, dressing, and animation

- **Run ID (`run_id`)**: `lab-20261222-234819-172671406290-557dfa`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/imsanzida/status/2135329172671406290
- **Author**: [@imsanzida](https://x.com/imsanzida)
- **Topic**: Open-source browser 3D character editor for sculpting, dressing, and animation
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-22T15:47:28.657Z` -> Finished `2026-12-22T16:02:59.599Z` (**15.5 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `azakhary/humanoit` (github_repo)
- **Verification Goal**: Clone the repository, install dependencies with npm ci, complete local setup, start the dev server on localhost:5848, and verify that a new character project loads and exports to GLB or OBJ.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.89 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.28 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.06 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

# Execution Log: `azakhary/humanoit`

- **Run ID**: `lab-20261222-234819-172671406290-557dfa`
- **Repository**: `https://github.com/azakhary/humanoit` (`main` commit `ab8ca9cfab35c1709d89a0311c297e76a0df8811`, `2026-12-22T13:24:01Z`, `Merge pull request #89 from azakhary/dev`)
- **Version**: `humanoit-editor@1.2.0`
- **Build/Server Environment**: Disposable Docker container (`node:22-slim`, Node `v22.23.5`, npm `10.9.9`) on `ubuntu_rtx5060` (`ubuntu-rtx5060`), dropped Linux capabilities, `no-new-privileges`, `pids-limit=256`, `16g` memory, `8` CPUs, non-root user.
- **Browser Environment**: Desktop Chromium via `ego-browser` sandbox (`Profile 1`) connected to `http://localhost:5848/` over an SSH loopback tunnel (WebGL2 `ANGLE Metal Renderer: Apple M1 Max`).

## 1. Source Fetch
Because `node:22-slim` does not include `git`, the `main` commit metadata and tarball were fetched directly via Node `fetch` inside the disposable container and extracted to `/work/humanoit`.

```text
node: v22.23.5
npm: 10.9.9
commit_sha: ab8ca9cfab35c1709d89a0311c297e76a0df8811
commit_date: 2026-12-22T13:24:01Z
commit_message: Merge pull request #89 from azakhary/dev
tarball_bytes: 18888727 elapsed_ms: 2996
37M /work/humanoit
```

## 2. Dependency Install (`npm ci`)
Ran `npm ci` inside `/work/humanoit` in the container.

```text
added 132 packages, and audited 133 packages in 2m
found 0 vulnerabilities
npm_ci_ms=95150
224M node_modules
```

## 3. Local Asset Setup (`npm run setup:local`)
Verified the non-interactive terms guard first (with empty stdin and without `--accept-terms`):

```text
Source: https://humanoit.dev/character
Target: /work/humanoit-home
The character files include MetaHuman data from Epic Games. Review the publisher terms before downloading:
https://www.unrealengine.com/eula/unrealengine
Setup failed: Review the terms, then run again with --accept-terms. Nothing was downloaded.
guard_exit_code=1
```

Then ran `npm run setup:local -- --home /work/humanoit-home --accept-terms`:

```text
Saved    CharacterRuntime/model.json           (1,530,766 bytes)
Saved    CharacterRuntime/calibration.bin      (5,326,564 bytes)
Saved    CharacterRuntime/body.student         (16,826,160 bytes)
Saved    CharacterRuntime/face.student         (25,630,296 bytes)
Saved    CharacterRuntime/skinning.student     (15,491,200 bytes)
Saved    CharacterRuntime/pose.student         (370,432 bytes)
Saved    CharacterRuntime/detail.student       (16,151,968 bytes)
Saved    Materials/foot.gz, lining.bin, and 16 makeup-*.gz files
(Plus CharacterRuntime/sha256.json and Materials/manifest.json)
setup_local_ms=41299
80M /work/humanoit-home/PrivateAssets
83521872 /work/humanoit-home/PrivateAssets
env_local_present=true
```

- Total downloaded and SHA-256-verified asset directory size: **83,521,872 bytes** (83.52 MB decimal / 79.65 MiB), matching the README's "~83 MB" claim.
- The preview directory setting was written to `.env.local` (ignored by Git).
- Note: `/character/manifest.json` served by the local server lists 28 version-1 entries totaling 85,867,643 bytes; the 3 entries not downloaded by `setup:local` are `layout.bin`, `studio/epic.ao`, and `studio/epic.skin`.

## 4. Public Tests & License Check
Ran `npm run test:public` and `npm run licenses:check` inside the container:

```text
# tests 343
# suites 0
# pass 332
# fail 1
# cancelled 0
# skipped 10
# todo 0
# duration_ms 5248.97931
test_public_exit_code=1 test_public_ms=5349
licenses_check_exit_code=0
```

- The single failing test (`tests/platform/package-audit.test.mjs:166`, `strict history checks detect a checkpoint tree outside commit history`) failed with `AssertionError: null !== 0` because the minimal `node:22-slim` image has no `git` binary installed.
- The 10 skipped tests require optional local fixtures (licensed body DNA, baked maps, legacy atlas/tables, MediaPipe fixture) or NumPy.
- `npm run licenses:check` exited `0`.

## 5. Build & Dev Server (`npm run dev`)
Started an in-container Node TCP relay forwarding container port `15848` to loopback port `5848` (because `scripts/start-editor.mjs` binds strictly to loopback on port `5848`, `5850`, or `5872`), then ran `npm run dev`.

Unlike a hot-reload Vite dev server, `npm run dev` builds a full Vite production web bundle (`output/web`, 40 MB) before starting the static HTTP server:

```text
vite v7.3.8 building client environment for web...
✓ built in 18.82s
Humanoit Editor at http://localhost:5848/editor
40M /work/humanoit/output/web
/ 200 text/html; charset=utf-8 28131
/editor 200 text/html; charset=utf-8 28131
/character/manifest.json 200 application/json 3238
manifest_version: 1 files: 28 total_bytes: 85867643
```

- Startup emitted non-fatal Rollup warnings about mixed JSON import attributes for `services/pack-files.json`, ignored `"use client"` directives in `lucide-react`, `@__PURE__` comment positions in `zod`, and a chunk over 800 kB (`editor-jsDwJDpK.js`, 994.07 kB / 396.51 kB gzip).
- An SSH loopback tunnel exposed `http://localhost:5848/` to local macOS (`HTTP/1.1 200 OK`).

## 6. Browser End-to-End Verification (`ego-browser`, `Profile 1`)
### Landing & New Project Cold Load
- Opened `http://localhost:5848/` — rendered the dark Project Launcher modal cleanly (`Humanoit v1.2`, **New Project**, **Open Project**, **Import folder**, **Explore Templates**, **Recent Projects**).
- Screenshot: `/tmp/xrl-lab-20261222-234819-172671406290-557dfa/out/screenshots/01-landing.png`
- Clicked **New Project** — navigated to `http://localhost:5848/editor.html` (`Untitled · Humanoit Editor`), set `dataset.ready="true"`, and fetched **11** `/character/` resources totaling **83,487,182 bytes** in **2,309 ms** wall time.
- WebGL2 initialized cleanly (`WebGL 2.0 (OpenGL ES 3.0 Chromium)`, `ANGLE (Apple, ANGLE Metal Renderer: Apple M1 Max, Unspecified Version)`, `contextLost: false`, canvas `968x834` CSS / `2002x1922` initial backing buffer).
- Zero console/page errors captured (`errors: []`).
- Rendered canvas capture: `/tmp/xrl-lab-20261222-234819-172671406290-557dfa/out/screenshots/02-editor-canvas.png` (visually verified: realistic female Petite base character in T-pose with fitted sand crop top and shorts, detailed facial features/eyes, and soft floor shadow).

### Interactive Sculpting & Posing
- Body panel exposed **121** range sliders (`Height` range `135–220`, initial `168.2818`; `Muscle definition` range `0–100`, initial `0`), plus clothing/physics toggles (`Show clothing: true`, `Show hair: false`, `Soft-body physics: true`, `Glute physics: true`, `Apply Humanoit sculpt: true`).
- Set `Height` to `174`, `Muscle definition` to `55`, `Pose` select to `contrapposto`, and `Camera angle` to `threeQuarter`.
- Rendered canvas capture: `/tmp/xrl-lab-20261222-234819-172671406290-557dfa/out/screenshots/03-sculpted-posed.png` (visually verified: character cleanly transitioned to contrapposto stance in three-quarter camera view with visibly increased torso definition and refitted clothing).

### Export Dialog & Terms Gate
- Opened **Export**, listing 15 options including **Editable project**, **Community character**, **Rigged model**, **Game-ready GLB** (52 bones · 51 facial shapes), **Surface model**, **Body state**, **Face state**, **Local assembly**, **Material maps**, **Face textures**, **Editable face**, **Measurements**, and **Viewport image**.
- Clicking **Rigged model** first displayed a mandatory modal dialog (`Character package terms`): requires clicking **I agree and download** to accept the Epic Games publisher agreement (including applicable royalty obligations). Subsequent covered exports did not re-prompt.

## 7. Export Execution & File Validation
| Export Option | File | Size (bytes) | Export Time (ms) | Re-prompted Terms? |
| --- | --- | ---: | ---: | --- |
| Rigged model | `Untitled.glb` | 49,972,032 | 3,017 | Yes (first time) |
| Surface model | `Untitled.obj` | 65,228,163 | 752 | No |
| Measurements | `Untitled.csv` | 8,735 | 567 | No |

Local Node validation confirmed:
- **`Untitled.glb`**: valid `glTF` v2 binary (`declared_length_matches: true`, JSON chunk valid, generator `THREE.GLTFExporter r181`, Epic Games notice retained in `asset.copyright`); **352 nodes, 8 meshes, 3 skins, 342 joints, 17 materials, 26 textures, 26 embedded images, 62 accessors, 0 animations**.
- **`Untitled.obj`**: **265,308 vertices, 181,617 texture coordinates, 265,308 normals, 457,880 faces** across **8 named objects**: `Fitted body`, `Right eye`, `Left eye`, `Individual brow hairs`, `Articulated lashes`, `Teeth`, `Sand track shorts`, `Sand crop top`.
- **`Untitled.csv`**: **95 rows** (header + 94 body measurements). `Height` row recorded target `174` cm, fitted `173.9931182861328` cm, and with-sculpt `174.203125` cm — confirming live solver fitting after slider edits.
- Final browser console error count after all exports: `[]`.

## 8. Self-Healing & Browser Notes
1. **Tarball fetch instead of `git clone`**: `node:22-slim` lacked `git`, so the `main` tarball was downloaded via Node `fetch` and extracted cleanly (causing 1 unit test in `package-audit.test.mjs` to fail on missing `git`).
2. **In-container loopback relay**: `scripts/start-editor.mjs` binds strictly to loopback; added a minimal in-container Node TCP relay (`15848 -> 5848`) mapped only to loopback on the remote host.
3. **Browser `window.forma` guard**: Initial wait polled for `window.forma` (only attached when `?qa=1` is passed), causing a 90 s timeout even though `dataset.ready` was already `"true"`. Switched to polling DOM state and performance entries directly.
4. **Screenshot method on active WebGL2 tab**: `page.screenshot()` timed out after 15 s on `editor.html` in `ego-browser`; fell back cleanly to `canvas.toDataURL('image/png')` to capture crisp PNG frames (`02-editor-canvas.png` and `03-sculpted-posed.png`).
5. **Terms dialog on first covered export**: First `download` event timed out waiting for the **Character package terms** confirmation modal; accepted the modal explicitly and both GLB and OBJ downloaded cleanly.

## 9. Cleanup
- Finished `ego-browser` TaskSpace (`keep: []`).
- Terminated local SSH tunnel daemon.
- Removed Docker container `xrl-lab-20261222-234819-172671406290-557dfa` and deleted `/tmp/xrl-lab-20261222-234819-172671406290-557dfa` on `ubuntu-rtx5060` (verified zero remaining containers and directory absent).

### Screenshots

![01-landing.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261222-234819-172671406290-557dfa/screenshots/01-landing.png?raw=1)
![02-editor-canvas.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261222-234819-172671406290-557dfa/screenshots/02-editor-canvas.png?raw=1)
![03-sculpted-posed.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261222-234819-172671406290-557dfa/screenshots/03-sculpted-posed.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261222-234819-172671406290-557dfa/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Humanoit is a browser-based Three.js 3D character editor that lets artists sculpt faces and bodies, dress fitted outfits, pose figures, and export rigged GLB or posed OBJ models locally.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Installed azakhary/humanoit v1.2.0 (commit ab8ca9c) inside a disposable node:22-slim container, ran npm ci (95.2 s) and SHA-256-verified setup:local (41.3 s, 83.52 MB downloaded), built and started the editor on localhost:5848 (18.8 s Vite build), and tested it end to end in desktop Chromium via ego-browser. Creating a New Project loaded 83.49 MB of character data in 2.31 s with zero console errors, interactive height/muscle/pose edits updated the 3D mesh and live body solver, and exports produced a valid 49.97 MB rigged GLB (342 joints, 26 embedded textures), a 65.23 MB posed OBJ (265,308 vertices, 457,880 faces), and an 8.7 KB measurements CSV.

### Highlights
- Cold browser load of a New Project fetched 11 character files (83.49 MB) in 2.31 s, rendered crisply in WebGL2 with zero console errors, and exposed 121 body sliders plus live clothing refitting and contrapposto posing.
- Exported a valid glTF 2.0 rigged GLB (49.97 MB, 352 nodes, 8 meshes, 3 skins, 342 joints, 17 materials, 26 textures) in 3.02 s and a posed OBJ (65.23 MB, 265,308 vertices, 457,880 faces, 8 named objects) in 0.75 s.
- Editing Height to 174 cm and Muscle definition to 55% physically drove the fitting solver, confirmed by the exported Measurements CSV (target 174 cm, fitted 173.993 cm, with sculpt 174.203 cm).

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Local character assets downloaded (setup:local) | ~83 MB | 83,521,872 bytes (83.52 MB / 79.65 MiB) in 41.3 s | 7 CharacterRuntime files, 18 Materials files, plus 2 SHA-256 manifest files |
| Browser cold load /character/ transfer | ~83 MB on first use | 83,487,182 bytes across 11 requests in 2,309 ms | Measured via PerformanceResourceTiming after clicking New Project in desktop Chromium |
| Dependency install (npm ci) | npm ci on Node 22.12+ | 95.15 s, 132 packages added, 0 vulnerabilities, 224 MB node_modules | Executed on Node v22.23.5 inside node:22-slim |
| Dev server build & start (npm run dev) | Serves localhost:5848 | Vite production build in 18.82 s (40 MB output/web); HTTP 200 on /, /editor, /character/manifest.json | scripts/start-editor.mjs runs a full build before starting the static HTTP server |
| Public test suite (npm run test:public) | Runs without character files | 332 passed, 10 skipped, 1 failed (5.25 s); licenses:check exit 0 | Single failure was package-audit.test.mjs calling git in minimal node:22-slim |
| Rigged model export (GLB) | GLB export supported | 49,972,032 bytes in 3,017 ms (glTF v2, 8 meshes, 342 joints, 26 embedded images) | Generator THREE.GLTFExporter r181; retains Epic Games copyright notice |
| Surface model export (OBJ) | OBJ export supported | 65,228,163 bytes in 752 ms (265,308 vertices, 457,880 faces, 8 named objects) | Includes body, eyes, brow hairs, lashes, teeth, shorts, and crop top |

### Self-Healing Fixes
- node:22-slim lacked the git binary for cloning: Fetched the GitHub main commit metadata and codeload tarball directly via Node fetch and extracted to /work/humanoit -> Resolved; exact commit ab8ca9cfab35c1709d89a0311c297e76a0df8811 retrieved in 3.0 s
- start-editor.mjs binds strictly to loopback inside the container: Ran a minimal in-container Node TCP relay (15848 -> 5848) mapped only to loopback on the remote host plus an SSH loopback tunnel to macOS -> Resolved; desktop Chromium reached http://localhost:5848/ with HTTP 200
- Initial waitForFunction polled window.forma, which is undefined outside ?qa=1 mode: Switched readiness inspection to document.documentElement.dataset.ready, canvas presence, and PerformanceResourceTiming entries -> Resolved; confirmed ready=true and 11 character requests loaded cleanly
- ego-browser page.screenshot() timed out after 15 s on the active WebGL2 editor tab: Used canvas.toDataURL('image/png') via page.evaluate() to capture the rendered WebGL2 frames -> Resolved; saved crisp 02-editor-canvas.png and 03-sculpted-posed.png images
- First GLB download timed out awaiting the download event because of the Character package terms modal: Explicitly clicked 'I agree and download' on the open disclosure dialog before awaiting downloads -> Resolved; GLB, OBJ, and CSV all downloaded cleanly with zero console errors

### Setup Caveats & Gotchas
- Non-interactive setup:local refuses to download until --accept-terms is passed (acknowledging the Epic Games Unreal Engine EULA); in the browser, the first covered export also opens a mandatory Character package terms modal covering royalty obligations (subsequent exports do not re-prompt).
- npm run dev runs a full Vite production build into output/web (40 MB, ~19 s) and serves static files strictly on loopback (ports 5848, 5850, or 5872) rather than running a hot-reload dev server.
- The Vite build emits non-fatal warnings about mixed JSON import attributes on services/pack-files.json and a large main editor chunk (994 kB minified / 397 kB gzip).
- One test in npm run test:public (tests/platform/package-audit.test.mjs) requires the git binary; 10 others skip when optional local fixtures or NumPy are absent.
- Native features such as cloth simulation require the separate Companion process; local browser preview covers sculpting, dressing, posing, and exports without Companion.
- The local /character/manifest.json lists 28 entries totaling 85.87 MB, while setup:local installs 25 model/material files (omitting layout.bin, studio/epic.ao, and studio/epic.skin).

### Quote Tweet Draft
> Humanoit lets 3D artists sculpt, dress, and export rigged characters right in the browser. It loads 83.49 MB in 2.31 s and exports a 342-joint GLB in 3.02 s, though setup:local needs --accept-terms.
> 
> Full hands-on test log & gotchas in the reply below.
