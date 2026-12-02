# Hands-on Evaluation Plan: `3441293738/creatorhub`

## 1. Execution Node & Disposable Container
- **Target Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`, x86_64 Linux)
- **Container Image**: `local/claude-tokyo:ubuntu24` (Python 3.12.3, Node.js v18.19.1, Google Chrome 157, `curl`, `tar`, `gzip`)
- **Container Isolation & Limits**:
  - `--rm --label xrl.run_id=lab-20261202-151816-816178188375-47c6a3`
  - `--name xrl-lab-20261202-151816-816178188375-47c6a3`
  - `--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`
  - Bind mount `/tmp/xrl-lab-20261202-151816-816178188375-47c6a3:/work` (working dir `/work`)

## 2. Deployment & Verification Steps
1. **Source Acquisition & Codebase Audit**: Download the `main` archive of `3441293738/creatorhub` inside the container, inspect file/line counts, test coverage, `LICENSE` terms, and core modules (`ai_copywriting.py`, `comment_rules.py`).
2. **Official `./start.sh install` Flow**: Attempt `./start.sh install`; handle minimal container `ensurepip` absence cleanly via bounded self-healing (`--without-pip` + `get-pip.py`), then measure full dependency + Patchright Chromium installation time and disk footprint.
3. **Service Startup & Footprint**: Launch `./start.sh --no-open`, measure readiness latency on `http://[REDACTED_IP]/health`, capture server logs, uvicorn RSS memory, and SQLite (`data/creatorhub.db`) schema.
4. **Functional API, Persistence & Security Verification**:
   - Audit `/openapi.json` routes and tags.
   - Verify core GET endpoints (`/`, `/health`, `/static/workbench.js`, and key `/api/*` endpoints).
   - Perform live SQLite CRUD round-trip tests on local resources via HTTP API and verify DB persistence + cleanup.
   - Verify `LocalAccessMiddleware` rejects non-loopback `Host` headers (HTTP 403).
5. **Headless Browser UI & Screenshot Verification**: Launch Patchright Chromium against `http://[REDACTED_IP]/`, verify zero console/page errors, measure DOM/render metrics, navigate panels, and save screenshots to `/tmp/xrl-lab-20261202-151816-816178188375-47c6a3/out/screenshots/`.
6. **Cleanup**: Remove the disposable container and temporary remote workspace directory.

## 3. Expected Observable Behavior
- FastAPI + Uvicorn service starts cleanly on `http://[REDACTED_IP]` with SQLite auto-initialized.
- Web workbench UI renders completely in headless Chromium with zero runtime JS errors.
- API endpoints and local CRUD operations persist to `data/creatorhub.db`, while non-loopback `Host` access is blocked.
