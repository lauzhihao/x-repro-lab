# Evaluation Plan: `k2s1/reverse-api-engineer`

## Target Repository
- **Repo**: `k2s1/reverse-api-engineer` (exact unmodified fork of `kalil0321/reverse-api-engineer`, MIT license, v0.19.0)
- **PyPI Package**: `reverse-api-engineer` (`0.19.0`, requires Python >= 3.11)

## Execution Environment
- **Node**: `ubuntu_rtx5060` (Linux x86_64, disposable Docker container `xrl-lab-20261226-032958-364169015418-b8291a`)
- **Base Image**: `local/claude-tokyo:ubuntu24` (Python 3.12.3, Google Chrome pre-installed, non-root `claude` user, Node.js 18.19.1)
- **Isolation**: `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`, single bind mount `/tmp/xrl-lab-20261226-032958-364169015418-b8291a:/work`, zero personal credentials or AI login sessions mounted.

## Verification Stages
1. **User-Space Bootstrap**: Install `uv` and Node.js 22 LTS into user-space inside the container (since the base image ships Node 18.19.1 and omits `uv`, `npm`, `npx`, and `git`). Download the `k2s1/reverse-api-engineer` `main` branch tarball into `/work/repo`.
2. **PyPI Install & CLI Smoke Tests**: Time `uv tool install reverse-api-engineer`, verify v0.19.0 and Linux x86_64 wheels (including `cryptography>=50.0.0`), check `--version`, `--json-schema-version`, `--help`, non-TTY stdin exit code `2` guard, `list --json`, and `agent --headless --dry-run`. Check non-interactive resolution of the coding-agent skill package via `npx skills add kalil0321/reverse-api-engineer`.
3. **Source Build & Deterministic Suite**: Run `uv sync --locked --extra manual`, `uv run pytest -q`, and `uv run ruff check src tests` inside `/work/repo`.
4. **Agent-Mode Browser Tooling Cache**: Verify `reverse_api.system.node` installs the pinned Playwright MCP server (`rae-playwright-mcp@0.0.9`) into `~/.reverse-api/node/rae-playwright-mcp@0.0.9` and resolves direct `node` execution without `npx`. Test headless Google Chrome launch under `--cap-drop=ALL` and prepare a `--no-sandbox` wrapper if required by the container sandbox.
5. **Zero-Credential Live E2E Client Generation & Replay**: Run the repository's official `scripts/validation/generation_e2e.py --language python` against a local HTTP fixture server using only the explicitly zero-cost `opencode/big-pickle` model (no personal credentials). Verify HAR capture, typed `api_client.py` generation, fresh nonce replay via `reverse-api-engineer run`, and re-engineering from the saved HAR via `engineer <run_id>`. If the free external model is unavailable or rate-limited, fall back to a deterministic HAR capture via `rae-playwright-mcp@0.0.9` and `engineer <run_id> --dry-run`.
6. **Cleanup**: Force-remove the disposable Docker container and remote temporary directory, then confirm no labeled containers remain.

## Expected Observable Behavior
- Clean PyPI wheel install (no Rust/OpenSSL source build on Linux x86_64) and working CLI startup with JSON preflight diagnostics.
- Deterministic unit test suite and lint check pass cleanly.
- Pinned Playwright MCP server installs under `~/.reverse-api/node` and records real HTTP API traffic to a HAR file.
- Official live E2E script produces a typed Python API client that fetches fresh, non-cached data from the mutated fixture endpoint; `engineer <run_id>` accepts the captured HAR without re-browsing.
