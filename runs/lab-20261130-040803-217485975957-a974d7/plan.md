# Hands-On Evaluation Plan: `n8n-io/n8n`

## Target & Scope
- **Repository**: `n8n-io/n8n` (self-hostable workflow automation and AI agent platform)
- **Run ID**: `lab-20261130-040803-217485975957-a974d7`
- **Verification Goal**: Deploy `n8n` inside a compliant disposable Docker container on port `5678`, verify health/settings endpoints and built-in node counts, test CLI and live HTTP Webhook workflow execution, and verify the live web editor UI in a real browser.

## Execution Environment & Tooling
- **Remote Compute Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`, x86_64) inside a disposable container (`local/claude-tokyo:ubuntu24`) launched with `--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, loopback port binding `localhost:5678:5678`, and `/tmp/xrl-lab-20261130-040803-217485975957-a974d7:/work`.
- **Runtime**: Official Node.js LTS `v24.22.3` (Linux x64 `.tar.gz`) extracted into `/work/node24` inside the disposable container, because `n8n@latest` requires Node.js `>=24.0.0`.
- **Browser Verification**: Local `ego-browser` (`Profile 1`, TaskSpace `xrl-lab-20261130-040803-217485975957-a974d7`) over an SSH local port forward to inspect the live web editor and capture screenshots under `/tmp/xrl-lab-20261130-040803-217485975957-a974d7/out/screenshots/`.

## Deployment & Test Steps
1. Prepare local output/screenshot directories and remote temporary work directory.
2. Start the disposable `local/claude-tokyo:ubuntu24` container with required isolation flags and loopback port mapping.
3. Inside the container, download Node.js `v24.22.3`, inspect `n8n-io/n8n` GitHub metadata and `get.n8n.io` install behavior, install `n8n` via npm into `/work/n8n-app`, check its license file, and count built-in node packages.
4. Start the `n8n` server on port `5678` (with local HTTP testing settings and telemetry disabled), measure cold-start boot latency until `/healthz` and `/rest/settings` respond, and measure container/process RAM and loaded node count via `/types/nodes.json`.
5. Import and run a deterministic multi-step workflow (Manual Trigger -> JavaScript Code -> Edit Fields/Set) via `n8n` CLI, then test a live Webhook -> Code -> Respond to Webhook workflow over HTTP.
6. Forward port `5678` over SSH, open the web editor in `ego-browser`, complete local owner onboarding, execute a workflow visually on the canvas, save screenshots, and close the browser TaskSpace cleanly.
7. Stop and remove the disposable remote container and temporary remote directory.
8. Write and validate `execution.md` and `result.json` under `/tmp/xrl-lab-20261130-040803-217485975957-a974d7/out/`.

## Expected Observable Behavior
- `n8n` installs cleanly under Node `v24.22.3` and boots on port `5678` with `/healthz` returning `{"status":"ok"}`.
- CLI workflow execution completes with exit code `0` and deterministic JSON output.
- The web editor UI renders in `ego-browser`, allows local owner setup and interactive workflow execution, and live HTTP webhook requests return computed JSON responses.
