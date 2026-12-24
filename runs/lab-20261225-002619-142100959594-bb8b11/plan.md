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
