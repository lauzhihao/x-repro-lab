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
