# Execution Log: `RitOnchain/unlimited-code`

- **Run ID**: `lab-20261225-002619-142100959594-bb8b11`
- **Repository**: `RitOnchain/unlimited-code` (MIT license)
- **Commit**: `9cf5b72152e0c3b11803fd549ad23850d8d02735` (dated `2026-12-24T15:40:08Z`)
- **Hosted URL Checked**: `https://ritonchain.github.io/unlimited-code/` (HTTP 200)

## 1. Repository Metadata & Source Fetch

Checked repository metadata via `gh` and extracted the commit archive inside a disposable `local/claude-tokyo:ubuntu24` container (`ubuntu_rtx5060` route) mounted at `/work`:

```text
defaultBranchRef: main
licenseInfo: MIT License
stargazerCount: 2
forkCount: 0
```

Also cloned locally at commit `9cf5b72152e0c3b11803fd549ad23850d8d02735` on `mac_headless` (where `cargo`/`rustc` 1.100.1 are available) to run the Rattle crates conformance check.

## 2. Catalog & Overlay Audit

Inspected `web/src/data/catalog.json` and `data/overlay.json` using Node 22 inside `node:22-slim`:

```json
{
  "generated": "2026-12-10",
  "providers": 76,
  "models": 377,
  "browserChatYes": 47,
  "browserChatNo": 28,
  "browserChatUnk": 1,
  "keyless": 3,
  "overlayChecked": "2026-12-24"
}
```

Comparing `catalog.json` against `data/overlay.json` showed that `catalog.providers` with browser access enabled (`47`) includes the `2` local providers (`lmstudio`, `ollama`), leaving `45` cloud providers usable straight from a web page — matching the README statement (`76` providers, `377` models, `45` web-direct). Note also `overlay.json` includes `beatapi` and `wallaby` which are absent from `catalog.json`.

## 3. Rattle Crates Conformance Check (`mac_headless`)

None of the allowed remote Docker images include `cargo`/`rustc`/`gcc` and dropped capabilities disallow package installation, so `tools/check-crates-as-rust.py` was executed headlessly on macOS (`cargo 1.100.1`, `rustc 1.100.1`):

```text
$ python3 tools/check-crates-as-rust.py
Copied 9 crates to build/rust-check: uc_context, uc_edit, uc_json, uc_paths, uc_protocol, uc_router, unlimited_code, uc_types, conformance
warning: field `pattern` is never read (uc_paths/src/lib.rs:406)
warning: unused dependencies in conformance/Cargo.toml (uc_context, uc_paths, uc_protocol, uc_router)
running 193 tests ... ok. 193 passed; 0 failed; finished in 0.19s
running 13 tests  ... ok. 13 passed; 0 failed; finished in 0.00s
running 23 tests  ... ok. 23 passed; 0 failed; finished in 0.01s
Total wall time: 6.950s
```

Detailed `cargo test --offline` confirmed exact per-crate breakdown:
- `conformance`: `193 passed; 0 failed` (`0.16s`)
- `unlimited_code` (server): `23 passed; 0 failed` (`0.00s`)
- `uc_json`: `13 passed; 0 failed` (`0.00s`)
- Total: **229/229 passed** (exact match to claimed 229).

Note: `tools/check-crates-as-rust.py` validates the Rust-dialect source via `rustc`, not the real Rattle compiler (which requires x86-64 Linux, 32 GiB RAM, and 4–6 hours to bootstrap).

## 4. Web Install, Typecheck, Unit Tests, Bridge Security Tests & Builds (`node:22-slim`)

Initial `npm ci` attempt failed with `EACCES` because `/work/repo` had been extracted by `uid=1000` in `local/claude-tokyo:ubuntu24` and `--cap-drop=ALL` removes `CAP_DAC_OVERRIDE` from uid 0. Re-running `node:22-slim` with `--user 1000:1000` resolved this cleanly (documented in Self-Healing Events).

```text
=== NPM CI ===
added 116 packages in 10s (npm_ci_ms=10058)

=== TYPECHECK ===
tsc --noEmit (exit 0, typecheck_ms=781)

=== VITEST (v5.1.2) ===
Test Files  67 passed (67)
Tests       2613 passed (2613)
Duration    4.15s (vitest_ms=4466)

=== BRIDGE SECURITY TESTS ===
node --test tools/bridge.test.mjs
suites 12 | tests 112 | pass 112 | fail 0 | skipped 0
duration_ms 6774.99 (bridge_test_ms=6798)

=== BUILD SINGLE ===
vite build --mode single
313 modules transformed
dist-single/index.html  2,215.09 kB | gzip: 725.46 kB
built in 373ms (build_single_ms=585)

=== BUILD PROD ===
tsc --noEmit && vite build
313 modules transformed
dist/index.html  1.87 kB | gzip: 0.89 kB
dist/  2.3M across 54 files
built in 181ms (build_ms=719)
```

Note: `npm run build:single` outputs to `dist-single/index.html` rather than overwriting `dist/`, so a follow-up check of `dist/` before running `npm run build` exited with code 2 until `npm run build` ran.

## 5. Playwright E2E Browser Suite (`local/claude-tokyo:ubuntu24`)

Installed Playwright Chromium (`chromium-1243`, `chromium_headless_shell-1243`, `ffmpeg-1011`) into `/work/.pw-browsers` using `node:22-slim`, then executed the E2E suite inside `local/claude-tokyo:ubuntu24` (which carries Chromium shared libraries and Chrome 157) using the Node 22.23.5 binary copied to `/work/.node22/bin/node`.

The first attempt invoked `npm run test:e2e`, which returned `127: npm: command not found` because only the `node` binary was copied. Running `node tests/e2e/run.mjs` directly passed all 15 tests:

```text
v22.23.5
  ok    welcome screen fits every size and is quiet [phone] 130 ms
  ok    welcome screen fits every size and is quiet [small] 103 ms
  ok    welcome screen fits every size and is quiet [desktop] 104 ms
  ok    the app refuses to run inside another page [desktop] 104 ms
  ok    keyless first run: ask, see the diff, allow, the file is written [phone] 1254 ms
  ok    keyless first run: ask, see the diff, allow, the file is written [desktop] 1228 ms
  ok    a rate limit with nothing to switch to: it waits and carries on by itself [phone] 4337 ms
  ok    a model that is gone: the next free model answers [phone] 1215 ms
  ok    a hostile reply is shown as text and runs nothing [phone] 1466 ms
  ok    the live preview runs the page, locked out of the app [phone] 970 ms
  ok    the live preview runs the page, locked out of the app [desktop] 935 ms
  ok    your own endpoint: added in Settings, streams for real, and Stop ends a reply [phone] 3335 ms
  ok    your own endpoint: added in Settings, streams for real, and Stop ends a reply [desktop] 3271 ms
  ok    a reload brings back the project and the conversation [phone] 1790 ms
  ok    the smallest phone: chat, files, editor and preview all fit [small] 2231 ms

15 of 15 browser checks passed.
e2e_ms=23325
```

## 6. Self-Hosted Node Bridge Smoke Test & `Dockerfile` Check (`node:22-slim`)

Tested `tools/bridge.mjs` against a 3-file sample project (`index.html`, `style.css`, `app.js`) with shell both disabled (default) and enabled (`--shell`).

Initial smoke test sent `Authorization: Bearer [REDACTED_SECRET]`, which returned `401` on every `/api/*` endpoint. Inspecting `tools/bridge.mjs` confirmed the bridge enforces a custom `x-uc-token` header instead of `Authorization: Bearer`. Re-running with `x-uc-token: <redacted>`:

```text
[shell=false] GET / -> 200 (served built web/dist/index.html)
[shell=false] GET /api/info (no token) -> 401 {"error":"token","message":"The token is missing or wrong."}
[shell=false] GET /api/info (auth) -> 200 {"name":"unlimited-code","api":1,"server":"node","version":"0.1.0","root":"sample-proj","caps":{"write":true,"shell":false,"proxy":true,"engine":false},...}
[shell=false] GET /api/fs/tree -> 200 (3 files listed)
[shell=false] GET /api/fs/read?path=index.html -> 200 <h1>Hello</h1>
[shell=false] GET /api/fs/read?path=../repo/README.md -> 400 {"error":"bad_path","message":"That path cannot be used: path leaves the project."}
[shell=false] POST /api/exec -> 404 {"error":"not_found","message":"There is no such endpoint."}

[shell=true] GET /api/info (auth) -> 200 (caps.shell: true)
[shell=true] POST /api/exec (missing "command") -> 400 {"error":"bad_request","message":"Send the \"command\" to run, as text."}
[shell=true] POST /api/exec {"command":"echo ok"} -> 200
  {"kind":"out","data":"ok\n"}
  {"kind":"exit","code":0}
```

**`Dockerfile` Check**: `build/` does not exist in the repository. `Dockerfile` uses `FROM scratch` and copies a prebuilt static Rattle binary (`build/unlimited-code`) alongside `build/ui`. Running `docker build` out of the box requires bootstrapping `anthropics/rattle` first (documented by the repo as x86-64 Linux only, 32 GiB RAM, 4–6 hours).

## 7. Live Browser Hands-On Verification (`ego_web_sandbox`)

Started `node tools/bridge.mjs --root .../demo-site --ui .../web/dist --port 18787` locally against a 3-file sample web app (`index.html`, `style.css`, `script.js` with a counter button and light/dark CSS classes already defined). Opened `http://localhost:18787/#token=<redacted>` in `ego-browser` (sandbox `Profile 1`, isolated task space).

1. **Workspace Load & Keyless Model Discovery**:
   - Loaded `demo-site` automatically with `index.html`, `script.js`, and `style.css` in the sidebar and `Auto` model selected.
   - Model picker listed **14 live keyless models under Kilo AI Gateway** (including `Auto Free`, Nemotron 3.5 Super VL/Lightning, Recursive Flint 1.1, INTELLECT-4, Upstage Solar Mini 4.5, OpenRouter Free Models Router, LFM3-1.7B) plus **9 keyless models under BlockRun** (accessible via the self-hosted bridge proxy). Every free model displayed a `"may train on prompts"` warning badge.
   - Screenshot: `out/screenshots/01-selfhost-workspace.png`
2. **Real Agent Task in Ask Mode**:
   - Submitted: `"Read index.html and script.js, then add a dark mode toggle button to index.html and update script.js so clicking it toggles the dark class on document.body and updates #status text."`
   - `Kilo AI Gateway · Auto Free` autonomously called `read_file` on 2 files (`25 ms`), read `style.css` (`6 ms`), and proposed an inline diff on `index.html` (`+1 -0`) while pausing in Ask mode (`Allow [Enter]` / `Deny [Esc]` / `Always allow this session`).
   - Screenshot: `out/screenshots/02-ask-mode-diff.png`
3. **Edit Approval, Live Preview, & Disk Verification**:
   - Approved all 3 proposed edits (`index.html` +1, `script.js` +2, `script.js` +7). Both files updated cleanly on disk with matching indentation and working click handler.
   - Opened the sandboxed preview pane; rendered **Demo Note App** with the new `Toggle Dark Mode` button and showed `Changes 2` with `M` markers in the sidebar.
   - Agent subsequently invoked `check_page` (`Check index.html 1.6 s Done`) and reported the page loaded without errors.
   - Screenshot: `out/screenshots/03-after-edit-applied.png`
4. **Context Breakdown Panel**:
   - Opened the Context meter popover (`2.8k of 60k tokens in use`: System `494`, Tools `1.2k`, Project notes `0`, Pinned files `0`, Conversation `467`, Tool output `654`, Free `57k / 95%`), model window `256K`, auto-compact toggle (`80% full`, slider `50%`–`95%`), `Compact now`, and `Clear conversation`.
   - Screenshot: `out/screenshots/04-context-and-preview.png`
5. **Checkpoint Undo**:
   - Switched to the `Changes 2` tab (`2 files +10 -0`), clicked `Undo all`, and confirmed the modal dialog (`"All 2 files the agent changed in this chat will go back to how they were before"`).
   - Sidebar reset to `"The agent has not changed anything yet."` and both `index.html` and `script.js` on disk matched their original byte-for-byte contents.
6. **Hosted GitHub Pages App**:
   - Opened `https://ritonchain.github.io/unlimited-code/` in a second tab. Rendered welcome screen cleanly with `Open a folder`, `Import from GitHub`, `Start a new project`, and `Upload a folder or .zip`, plus privacy notice about free model prompt logging/training.
   - Screenshot: `out/screenshots/05-hosted-github-pages.png`
7. Closed the ego-browser task space and stopped the local bridge daemon.

## 8. Self-Healing Events

1. **Docker `EACCES` on `/work/repo/web/node_modules`**: `/work/repo` was extracted by `uid=1000` inside `local/claude-tokyo:ubuntu24`, so uid 0 in `node:22-slim` lacked override permission under `--cap-drop=ALL`. Fixed by running `node:22-slim` with `--user 1000:1000`; `npm ci` and all tests succeeded.
2. **Missing `npm` in `local/claude-tokyo:ubuntu24`**: Only the `node` binary was copied into `/work/.node22/bin/`. Invoked `node tests/e2e/run.mjs` directly instead of `npm run test:e2e`; all 15 E2E tests passed.
3. **Bridge smoke test `401` with `Authorization: Bearer`**: Initial test assumed Bearer auth. Inspected `tools/bridge.mjs` and switched to the documented `x-uc-token` header; all authenticated endpoints returned `200` and path traversal returned `400`.
4. **Remote cleanup permission denied on `.node22/bin/node`**: Removed `/work/.node22` via a disposable `node:22-slim` container (root ownership) before deleting the remote temp directory. Verified `REMOTE_CLEAN` with zero leftover containers.

## 9. Cleanup Verification

- Local ego-browser task space closed (`task.finish({ keep: [] })`).
- Local temporary bridge daemon terminated.
- Remote temp directory removed and zero containers with the run label remain on the remote host.
