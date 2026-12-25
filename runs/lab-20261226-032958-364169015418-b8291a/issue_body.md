# Reverse API Engineer: website traffic to typed API client

- **Run ID (`run_id`)**: `lab-20261226-032958-364169015418-b8291a`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/k2sbhai/status/2136516364169015418
- **Author**: [@k2sbhai](https://x.com/k2sbhai)
- **Topic**: Reverse API Engineer: website traffic to typed API client
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-25T19:29:20.882Z` -> Finished `2026-12-25T19:47:16.447Z` (**17.9 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `k2s1/reverse-api-engineer` (github_repo)
- **Verification Goal**: Install reverse-api-engineer on Linux, verify CLI startup and default agent-mode browser capture tooling initialization, and test generating a typed API client (api_client.py, README.md, example_usage.py) from a public website or captured HAR file.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.99 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.92 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.24 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.06 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.10 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.06 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.04 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

# Execution Log: `k2s1/reverse-api-engineer`

## 1. Repository Metadata & Upstream Check
- Target repo `k2s1/reverse-api-engineer` is an exact, unmodified fork (`status: identical`, `ahead_by: 0`, `behind_by: 0`) of `kalil0321/reverse-api-engineer` (11,279 stars, MIT license, version `0.19.0`).
- PyPI package `reverse-api-engineer` is published at `0.19.0` with `requires-python >= 3.11`.

```text
k2s1/reverse-api-engineer: fork=true, parent=kalil0321/reverse-api-engineer, license=MIT
compare main...k2s1:main: status=identical, ahead_by=0, behind_by=0
PyPI reverse-api-engineer: 0.19.0, >=3.11
```

## 2. Container Setup & User-Space Bootstrap
- Execution node: `ubuntu_rtx5060` (Linux x86_64) inside disposable container `xrl-lab-20261226-032958-364169015418-b8291a` (`local/claude-tokyo:ubuntu24`, `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`, single `/work` bind mount, zero personal credentials).
- Self-healing: the base image shipped Node.js `v18.19.1` (below the `20.19+` agent-mode requirement) and omitted `uv`, `npm`, `npx`, `git`, and `xz`. Installed `uv 0.14.0` into user-space, downloaded Node.js `v22.24.0` (verified SHA-256 against `SHASUMS256.txt`), extracted the `.tar.xz` archive using Python's `tarfile` (`r:xz`) module into `/work/tools/node22`, and unpacked the `k2s1/reverse-api-engineer` `main` tarball into `/work/repo`.

```text
uv 0.14.0 (x86_64-unknown-linux-gnu)
v22.24.0
10.9.9
10.9.9
Python 3.12.3
Google Chrome 157.0.8103.78
```

## 3. PyPI Tool Installation, CLI Checks & Skill Installer
- Timed `uv tool install reverse-api-engineer`: resolved and installed 51 packages in **75.78s** (`RC=0`), including `claude-agent-sdk==0.2.205` (151.0 MiB) and prebuilt wheel `cryptography==51.0.1` (no source build required on Linux x86_64).

```text
Resolved 51 packages in 27.56s
Prepared 51 packages in 48.12s
Installed 51 packages in 17ms
Installed 1 executable: reverse-api-engineer
INSTALL_ELAPSED=75.78s RC=0
cryptography: 51.0.1
rae: 0.19.0
```

- CLI startup and non-interactive guard checks:

```text
$ reverse-api-engineer --version
reverse-api-engineer, version 0.19.0 (RC=0)

$ reverse-api-engineer --json-schema-version
1 (RC=0)

$ reverse-api-engineer </dev/null
error: no subcommand given and stdin is not a TTY; the interactive session requires a terminal. (RC=2)

$ reverse-api-engineer list --json
[] (RC=0)

$ reverse-api-engineer agent -p "fetch sample json" -u "https://httpbin.org/json" --headless --dry-run
status=ok, mode=dry-run, schema_version=1 (RC=0)
would_run: agent_provider="chrome-mcp", sdk="claude", model="claude-sonnet-4-6", headless=true
checks: prompt=ok (17 chars), url=ok, agent_provider=ok (chrome-mcp),
        sdk:claude=warn (credential not set), node=ok (v22.24.0), npx=ok, output_dir=ok
```

- Coding-agent skill installer check in isolated `/work/skill-test`:

```text
$ npx -y --ignore-scripts skills add kalil0321/reverse-api-engineer --list </dev/null
Source: https://github.com/kalil0321/reverse-api-engineer.git
[SKILLS_GIT_CLONE_FAILED] Failed to clone ...: Git was not found.
```

## 4. Source Build, Test Suite & Lint Check
- Ran `uv sync --locked --extra manual` in `/work/repo` (uv automatically fetched CPython 3.13.18 per `.python-version`): **49.48s**, `RC=0`, 67 packages installed (`cryptography==50.0.1`, `playwright==1.64.1`, `playwright-stealth==2.0.2`, `claude-agent-sdk==0.2.174`).
- Ran `uv run pytest -q`: **2,887 passed, 3 failed, 34 skipped, 1 warning in 105.97s** (wall-clock `107.26s`, `RC=1`).
  - `tests/test_batch.py::test_a_hung_run_takes_down_what_it_started_elsewhere` and `tests/test_runtime_commands.py::test_stopping_a_tree_also_stops_what_the_child_started`: orphan-reaping / process-tree assertions inside a container where PID 1 is `sleep 7200` rather than a reaping init process.
  - `tests/test_sandbox.py::test_a_run_that_cannot_be_held_does_not_start[dry1-settings0-flags0-sdk codex]`: returned `config_invalid` instead of `misuse` because the optional `codex` extra was not installed (`openai_codex installed: False`; CI runs `uv sync --all-extras --locked`).
- Ran `uv run ruff check src tests`: `All checks passed!` (`RC=0`).

## 5. Agent-Mode Browser Tooling Cache & Chrome Sandbox
- Installed the pinned Playwright MCP server package into `~/.reverse-api/node/rae-playwright-mcp@0.0.9`:

```text
$ uv run python -m reverse_api.system.node rae-playwright-mcp@0.0.9 "$HOME/.reverse-api/node/rae-playwright-mcp@0.0.9"
MCP_INSTALL_ELAPSED=3.50s RC=0
19M  ~/.reverse-api/node/rae-playwright-mcp@0.0.9
node_command -> ['/work/tools/node22/bin/node', '.../node_modules/rae-playwright-mcp/cli.js', '--version']
```

- Verified headless Google Chrome under `--cap-drop=ALL --security-opt=no-new-privileges`:
  - Default launch failed (`RC=134`): `Zygote process exited prematurely with exit code 82 (setuid sandbox: failed to move to new namespaces)`.
  - Self-healing: created `/work/tools/chrome-nosandbox` wrapping `/usr/bin/google-chrome --no-sandbox --disable-dev-shm-usage "$@"` (`RC=0`). Verified `rae-playwright-mcp@0.0.9` exposes both `--executable-path` and `--no-sandbox` options (and corresponding env overrides).

## 6. Zero-Credential Live End-to-End Generation, Fresh Replay & HAR Re-Engineering
- First warmup attempt ran `npx -y --ignore-scripts @opencode/cli@2.6.6 --version` which failed (`RC=1`, `10.85s`) because `@opencode/cli` requires its postinstall script; `generation_e2e.py` then failed in `1.61s` (`RC=1`) reusing that cached copy.
- Self-healing: cleared `~/.npm/_npx` and re-warmed `npx --yes @opencode/cli@2.6.6 --version` with scripts enabled (matching CI): **`opencode v2.6.6` in 5.44s (`RC=0`)**.
- Ran the repository's official live acceptance script against a local HTTP fixture server using only the explicitly zero-cost `opencode/big-pickle` model (`cost: input=0, output=0, cache.read=0, cache.write=0`), with zero personal credentials and the headless Chrome wrapper configured:

```text
$ timeout 600 uv run --no-sync python scripts/validation/generation_e2e.py --language python --artifacts-dir /work/e2e-python-2
E2E_ELAPSED=198.47s RC=0
status: "ok", language: "python", model: "opencode/big-pickle", package_version: "0.19.0"
har_entries: 3 (recording.har: 5.9 KB), page_hits: 2, api_hits: 8, browser calls: 10
captured_nonce: "09310d7e1b12053f7958f8109b6b93a9"
expected_response nonce (after mutation): "26df1ec8b891972f1d66cfdf512e0959"
client_returncode: 0, replay_api_hits: 1, fresh_response_verified: true
usage: input=29,754, output=2,642, reasoning=2,496, cache_read=354,048, total_cost_usd=0.0
```

- Generated files in run `ec954c2a0852`: `api_client.py` (2,408 bytes), `README.md` (1,022 bytes), `requirements.txt` (9 bytes), `.env` (43 bytes), `.env.example` (43 bytes), `.gitignore` (5 bytes).
- Note on generated client quality: `api_client.py` uses `from __future__ import annotations`, typed signatures (`requests.Session | None`, `float = 15.0`, `dict[str, Any]`), a reusable session factory, `.env` base-URL override loader, explicit exception handling, and prints raw live JSON from `GET /api/products` without hardcoded response data. (No separate `example_usage.py` file was produced because the prompt asked for `main()` inside `api_client.py`.)
- Verified history & inspection commands plus **browser-free HAR re-engineering**:

```text
list --json (RC=0, 0.09s) -> 1 run (ec954c2a0852, file_count=6)
show ec954c2a0852 --json (RC=0, 0.09s) -> har_entries=3, har_dir_exists=true, status="ok"
engineer ec954c2a0852 --dry-run (RC=0, 0.16s) -> run=ok, har=ok (recording.har), sdk:opencode=warn
engineer ec954c2a0852 --fresh --json -o /work/e2e-reengineer (RC=0, 97.02s)
  -> status="ok", usage: input=36,477, output=4,592, reasoning=3,725, cache_read=389,632, total_cost_usd=0.0
  -> produced fresh api_client.py (2,649 bytes), README.md (1,368 bytes), requirements.txt, .env, .env.example, .gitignore
```

## 7. Cleanup
- Removed disposable container `xrl-lab-20261226-032958-364169015418-b8291a` and host directory `/tmp/xrl-lab-20261226-032958-364169015418-b8291a`.
- Verified `docker ps -a --filter label=xrl.run_id=lab-20261226-032958-364169015418-b8291a` returned empty (`[]`) and `REMOTE_DIR_REMOVED=OK`.

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261226-032958-364169015418-b8291a/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Captures real browser network traffic (via Playwright/Chrome MCP, agent-browser, or manual browsing) to a HAR file and uses a configured LLM agent to generate a typed, runnable HTTP API client for developers and coding agents.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Installed reverse-api-engineer v0.19.0 from PyPI on Linux x86_64 inside a disposable container, verified the deterministic test suite (2,887 passed, 3 container/extra-related failures) and lint checks, cached the pinned Playwright MCP server in 3.50s, and ran the official zero-credential live E2E pipeline using opencode/big-pickle ($0 cost). Both initial browser-capture client generation (198.47s, fresh nonce replay verified) and browser-free HAR re-engineering via engineer <run_id> (97.02s) succeeded cleanly.

### Highlights
- Official zero-credential live E2E (generation_e2e.py) captured 3 HAR entries (5.9 KB) via Playwright MCP, generated a typed requests-based api_client.py in 198.47s using free opencode/big-pickle ($0.0), and passed mutated-nonce live replay (RC=0, fresh_response_verified=true).
- Browser-free HAR re-engineering (engineer ec954c2a0852 --fresh --json) succeeded in 97.02s ($0.0), regenerating api_client.py (2,649 bytes) and README.md (1,368 bytes) solely from the saved capture.
- Pinned Playwright MCP server (rae-playwright-mcp@0.0.9) installed cleanly under ~/.reverse-api/node in 3.50s (19 MB) and resolved directly to Node.js bypassing npx overhead; PyPI wheel install brought cryptography 51.0.1 with no source build.
- Strong developer ergonomics for scripting and coding agents: --json / --dry-run / list / show subcommands, explicit non-TTY exit code 2 guard, ruff clean, and 2,887/2,890 pytest tests passing even without optional codex extra.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| PyPI uv tool install time | Lightweight base install | 75.78s (51 packages, includes 151.0 MiB claude-agent-sdk) | RC=0; prebuilt cryptography==51.0.1 wheel on Linux x86_64 |
| Source uv sync --locked --extra manual | Python 3.11+ with optional [manual] Playwright extra | 49.48s (67 packages, CPython 3.13.18) | RC=0; installs playwright==1.64.1 and cryptography==50.0.1 |
| Pytest suite & ruff lint | CI checks across Linux/macOS/Windows | 2,887 passed, 3 failed, 34 skipped in 105.97s; ruff All checks passed | 2 failures tied to container PID 1 orphan reaping; 1 failure because optional codex extra was not installed |
| Playwright MCP cache install | Installed once per pinned version under ~/.reverse-api/node | 3.50s (19 MB, rae-playwright-mcp@0.0.9) | Direct node invocation verified via reverse_api.system.node.node_command |
| Live E2E capture + generate + replay | Website traffic -> HAR -> typed API client | 198.47s, RC=0, 3 HAR entries (5.9 KB), 10 browser calls, 29,754 in / 2,642 out tokens, $0.0 | opencode/big-pickle; mutated server nonce matched live replay output (fresh_response_verified=true) |
| HAR re-engineering (engineer --fresh) | Re-run generation on a previous HAR capture | 97.02s, RC=0, 36,477 in / 4,592 out tokens, $0.0 | Produced fresh api_client.py (2,649 bytes) and README.md (1,368 bytes) with no browser opened |

### Self-Healing Fixes
- Container base image lacked uv, npm, npx, git, and xz, and shipped Node.js v18.19.1 (below 20.19+ requirement).: Installed uv 0.14.0 into user-space and extracted verified Node.js v22.24.0 (.tar.xz) into /work/tools/node22 using Python tarfile (r:xz). -> Resolved; uv 0.14.0, Node v22.24.0, npm/npx 10.9.9 worked cleanly.
- Headless Google Chrome crashed (RC=134) under container --cap-drop=ALL and no-new-privileges due to setuid/namespace sandbox restrictions.: Created /work/tools/chrome-nosandbox wrapping /usr/bin/google-chrome with --no-sandbox --disable-dev-shm-usage and configured Playwright MCP executable-path and no-sandbox options. -> Resolved; Chrome returned RC=0 and Playwright MCP captured full HAR traffic.
- Warming @opencode/cli@2.6.6 with --ignore-scripts cached an uninitialized binary that failed postinstall checks during generation_e2e.py.: Removed ~/.npm/_npx and re-warmed npx --yes @opencode/cli@2.6.6 --version with install scripts enabled (matching CI). -> Resolved; opencode v2.6.6 warmed in 5.44s and completed both E2E and engineer runs.

### Setup Caveats & Gotchas
- k2s1/reverse-api-engineer is an identical, unmodified fork of kalil0321/reverse-api-engineer (11,279 stars, MIT, v0.19.0).
- Default agent mode requires Node.js 20.19+ (base container image shipped Node 18.19.1, requiring upgrade to Node 22 LTS) and a configured LLM provider (defaults to sdk=claude, agent_provider=chrome-mcp).
- Running headless Google Chrome inside unprivileged containers (--cap-drop=ALL, no-new-privileges) crashes with exit code 134 unless --no-sandbox and --disable-dev-shm-usage are supplied (supported by rae-playwright-mcp via --no-sandbox and --executable-path).
- The @opencode/cli@2.6.6 package requires its npm postinstall script; invoking npx with --ignore-scripts breaks it and caches a broken copy until ~/.npm/_npx is cleared.
- The npx skills add kalil0321/reverse-api-engineer command requires git on PATH, which minimal container images may omit.
- The base PyPI install pulls claude-agent-sdk (151.0 MiB) even if you plan to use OpenCode or another SDK.

### Quote Tweet Draft
> Turns browser traffic into a typed API client for devs and coding agents. Live generation took 198.47s ($0 via OpenCode) and HAR-only reruns took 97.02s, though default mode requires Node 20.19+.
> 
> Full test log & gotchas: https://github.com/lauzhihao/x-repro-lab/issues/52
