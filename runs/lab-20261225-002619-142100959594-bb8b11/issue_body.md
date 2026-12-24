# Unlimited Code: Browser-based open-source coding agent

- **Run ID (`run_id`)**: `lab-20261225-002619-142100959594-bb8b11`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/RitOnchain/status/2136126142100959594
- **Author**: [@RitOnchain](https://x.com/RitOnchain)
- **Topic**: Unlimited Code: Browser-based open-source coding agent
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-24T16:25:41.432Z` -> Finished `2026-12-24T16:38:06.493Z` (**12.4 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `RitOnchain/unlimited-code` (github_repo)
- **Verification Goal**: Clone RitOnchain/unlimited-code, build and self-host the application locally using Node.js or Docker, execute the included test suites (unit, browser, bridge security, and Rattle crate tests), and verify core browser-tab agent operations including project loading, file read/search/edit diffs, sandboxed script/page checks, and checkpoint undo.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.97 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.92 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.10 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.08 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.16 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.05 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.04 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.03 | PASS (NO) |

## 2. Execution Plan

# Evaluation Plan: `RitOnchain/unlimited-code`

- **Run ID**: `lab-20261225-002619-142100959594-bb8b11`
- **Target Repo**: `https://github.com/RitOnchain/unlimited-code` (MIT license)
- **Target Commit**: `9cf5b72152e0c3b11803fd549ad23850d8d02735`
- **Verification Goal**: Clone, build, self-host, run all repository test suites (typecheck, unit, bridge security, browser E2E, and Rattle crates as Rust), audit the free-provider catalog claims, and verify live browser-tab agent workflows (project loading, Ask-mode diff approval, file edits, sandboxed preview/checks, and checkpoint undo) on both a locally self-hosted bridge and the hosted GitHub Pages deployment.

## Execution Environments

1. **Remote Linux Disposable Docker (`ubuntu_rtx5060` route)**
   - Allowed images: `node:22-slim` (Node 22.23.5, npm 10.9.9) and `local/claude-tokyo:ubuntu24` (curl, tar, Chrome 157 and Chromium shared libraries).
   - Every container runs with `--rm`, run-scoped label, fixed container name, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, and only the disposable run directory mounted at `/work`.
   - Purpose: tarball download, catalog audit, `npm ci`, typecheck, Vitest unit tests, Node bridge security tests, Vite production and single-file builds, Playwright E2E tests (320px/390px/1280px viewports against mocked LLM server), and Node bridge API/security smoke tests.
2. **Local Headless CLI (`mac_headless`)**
   - Purpose: Run `python3 tools/check-crates-as-rust.py` using installed `cargo`/`rustc` 1.100.1 (since allowed remote Docker images lack Rust/gcc and cannot install packages under dropped capabilities), and run a temporary local Node bridge process for interactive browser testing.
3. **Local Sandboxed Browser (`ego_web_sandbox`)**
   - Tool: `ego-browser nodejs` using blank sandbox profile (`Profile 1`) and isolated task space `xrl-lab-20261225-002619-142100959594-bb8b11`.
   - Purpose: Verify self-hosted bridge UI + live keyless gateway (`ai-gateway.kilo.ai`), Ask-mode edit diff approval, disk file verification, checkpoint undo / `/context` inspection, and hosted GitHub Pages app (`https://ritonchain.github.io/unlimited-code/`). Capture screenshots under `out/screenshots/`.

## Planned Test Steps & Expected Results

1. **Source Fetch & Catalog Audit**: Extract commit tarball into `/work/repo`; verify `catalog.json` reports 76 providers, 377 models, and 45 browser-direct providers; inspect `data/overlay.json` and `Dockerfile` prerequisites.
2. **Web Build & Unit/Security Suites**:
   - `npm ci` installs cleanly.
   - `npm run typecheck` exits 0.
   - `npm test` passes (claimed: 2,613 unit tests).
   - `node --test tools/bridge.test.mjs` passes (claimed: 112 bridge security tests).
   - `npm run build` produces `web/dist`; `npm run build:single` produces a single-file bundle; re-run `npm run build` afterward if overwritten.
3. **Browser E2E Suite**: Install Playwright Chromium into `/work/.pw-browsers` and execute `npm run test:e2e` inside `local/claude-tokyo:ubuntu24` using copied Node 22 binary (claimed: 15 browser tests across phone, small phone, and desktop sizes).
4. **Bridge Self-Host Smoke Test**: Start `tools/bridge.mjs` against a sample project, confirm unauthenticated requests return `401`, authenticated info/tree/read calls return `200`, path traversal is rejected, and shell execution is blocked unless explicitly enabled (then verified benign execution when enabled). Also verify `Dockerfile` prerequisite (requires prebuilt Rattle binary).
5. **Rattle Crates Conformance Test**: Run `python3 tools/check-crates-as-rust.py` locally with Rust toolchain and record per-crate test counts (claimed: 229 total — 193 engine, 23 server, 13 json).
6. **Live Browser Verification & Screenshots**:
   - Self-hosted bridge on `localhost` with sample project: verify file tree, live keyless model discovery, Ask-mode diff approval and real file edit on disk, checkpoint undo/revert, and `/context`.
   - Hosted GitHub Pages app: verify welcome screen and in-browser project creation with live preview.
7. **Cleanup & Reporting**: Remove remote temporary directory and verify no containers remain; close ego-browser task space; stop local bridge; write `execution.md` and `result.json` with exact observed outputs and redacted credentials.

## Safety & Privacy Guardrails

- No `env`/`printenv` calls, no personal API keys or login sessions mounted remotely.
- Redact tokens as `<redacted>`; do not write IP addresses, proxy URLs, or environment variable names into output reports.
- Abort immediately if any malware, credential exfiltration, CAPTCHA/rate-limit bypass, or paid login requirement is discovered.

## 3. Execution Log & Self-Healing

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

### Screenshots

![01-selfhost-workspace.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-002619-142100959594-bb8b11/screenshots/01-selfhost-workspace.png?raw=1)
![02-ask-mode-diff.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-002619-142100959594-bb8b11/screenshots/02-ask-mode-diff.png?raw=1)
![03-after-edit-applied.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-002619-142100959594-bb8b11/screenshots/03-after-edit-applied.png?raw=1)
![04-context-and-preview.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-002619-142100959594-bb8b11/screenshots/04-context-and-preview.png?raw=1)
![05-hosted-github-pages.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-002619-142100959594-bb8b11/screenshots/05-hosted-github-pages.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-002619-142100959594-bb8b11/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Unlimited Code is a browser-based, MIT-licensed coding agent (with a TypeScript/Preact UI, a zero-dependency Node self-host bridge, and Rattle-written engine/server crates) that connects to free keyless gateways, user-supplied provider API keys, or local models to read, edit, preview, and checkpoint projects with no sign-up.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Built and verified RitOnchain/unlimited-code (commit 9cf5b72) across unit, bridge security, Playwright E2E, and Rust-dialect crate conformance suites: every claimed test count matched and passed (2,613 unit, 112 bridge security, 15 browser E2E, and 229 crate tests). Live hands-on testing with the self-hosted Node bridge and keyless Kilo AI Gateway (Auto Free) successfully read files, showed Ask-mode inline diffs, wrote edited HTML/JS to disk, ran sandboxed check_page, displayed the context meter, and reverted both files byte-for-byte via Undo all. The hosted GitHub Pages deployment also loaded cleanly with no sign-up required.

### Highlights
- All four claimed test suites matched exact counts and passed: 2,613/2,613 Vitest unit tests (4.15s), 112/112 bridge security tests (6.77s), 15/15 Playwright E2E tests across 320px/390px/1280px viewports (23.33s), and 229/229 Rattle crate conformance tests compiled via Rust (6.95s).
- Fast, lightweight builds: production Vite build completed in 181ms (54 files, 2.3M) and single-file build produced a 2.2M HTML bundle (725.46 kB gzip) in 373ms.
- Strong first-run UX on real keyless models: Kilo AI Gateway surfaced 14 free models (plus 9 on BlockRun through the bridge proxy), Auto Free completed a multi-file Ask-mode edit with inline diffs, ran check_page (1.6s), rendered the sandboxed live preview, and reverted cleanly via Undo all.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Vitest unit tests | 2,613 | 2,613 passed / 67 files (4.15s) | Exact match inside node:22-slim |
| Playwright browser E2E tests | 15 | 15 passed / 15 (23.33s) | Exact match across phone (390px), small phone (320px), and desktop (1280px) against mock LLM |
| Node bridge security tests | 112 | 112 passed / 12 suites (6.77s) | Exact match; path traversal returns 400 and /api/exec returns 404 unless --shell is enabled |
| Rattle crate tests (via Rust compiler) | 229 | 229 passed (193 conformance + 23 server + 13 uc_json in 6.95s) | Checked with cargo/rustc 1.100.1; not compiled with the Rattle compiler itself |
| Provider catalog counts | 76 providers, 377 models, 45 web-direct | 76 providers, 377 models, 47 browser=yes (45 cloud + 2 local: ollama, lmstudio) | Exact match; overlay.json also lists beatapi and wallaby not in catalog.json |
| Production & single-file build | Static web build | dist: 2.3M / 54 files (181ms Vite); dist-single: 2,215.09 kB / 725.46 kB gzip (373ms) | TypeScript check (tsc --noEmit) passed in 781ms |
| Live keyless models discovered (via bridge) | Keyless gateway works with no sign-up | 14 Kilo AI Gateway + 9 BlockRun models listed; Auto Free completed Ask-mode edit + check_page | Context meter reported 2.8k / 60k tokens used; Undo all restored files byte-for-byte |

### Self-Healing Fixes
- npm ci failed with EACCES inside node:22-slim because /work/repo was extracted by uid 1000 and --cap-drop=ALL drops CAP_DAC_OVERRIDE.: Ran node:22-slim with --user 1000:1000 and a writable home directory under /work/.home. -> Resolved; npm ci, typecheck, unit tests, bridge tests, and builds all succeeded.
- npm command not found inside local/claude-tokyo:ubuntu24 when invoking npm run test:e2e.: Invoked the Playwright runner directly with the copied Node 22 binary (node tests/e2e/run.mjs). -> Resolved; 15/15 browser E2E tests passed.
- Initial Node bridge smoke test received 401 when sending Authorization: Bearer.: Inspected tools/bridge.mjs and switched to the required x-uc-token request header. -> Resolved; authenticated info/tree/read/exec calls returned 200 and traversal returned 400.
- Remote cleanup failed to delete root-owned .node22/bin/node from host user account.: Deleted /work/.node22 from inside a disposable node:22-slim container before removing the temp directory. -> Resolved; remote temp dir removed and zero labeled containers remain.

### Setup Caveats & Gotchas
- Dockerfile is FROM scratch and expects a prebuilt static Rattle binary at build/unlimited-code, which is not included in the repo and requires bootstrapping anthropics/rattle on x86-64 Linux (32 GiB RAM, 4-6 hours). For practical self-hosting, use tools/bridge.mjs instead.
- The Rattle crate check script (tools/check-crates-as-rust.py) validates Rattle's Rust dialect using standard cargo/rustc, not the actual Rattle verifier/compiler; it also emitted minor dead_code and unused-dependency warnings.
- The Node self-host bridge authenticates /api/* calls via the custom x-uc-token header (not Authorization: Bearer), and POST /api/exec returns 404 (disabled) unless started with --shell.
- Every keyless model surfaced in the picker is tagged 'may train on prompts' — do not open repositories containing secrets on free third-party hosts.
- The single-file build writes to web/dist-single/index.html rather than web/dist/, while tools/bridge.mjs and the E2E suite expect web/dist/.

### Quote Tweet Draft
> For devs wanting a browser coding agent without sign-up, it builds in 181ms with 14 free Kilo models, inline diffs, and undo. Self-host via tools/bridge.mjs; Dockerfile needs a prebuilt binary.
> 
> Full hands-on test log & gotchas in the reply below.
