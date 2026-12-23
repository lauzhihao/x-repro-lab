# Execution Plan: `anthropics/sandbox-runtime` (`lab-20261224-002541-076898718022-7ae4e8`)

## Route Adjustment & Constraints

1. **Preferred route (`ubuntu_rtx5060` / `ubuntu-rtx5060`) — bounded container probe**:
   - The host runs Ubuntu 24.04 kernel with `kernel.apparmor_restrict_unprivileged_userns=1`.
   - Under the mandatory hardened Docker flags (`--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`), `unshare -Ur true` fails with `Operation not permitted`.
   - `local/claude-tokyo:ubuntu24` provides Node `v18.19.1`, whereas `@anthropic-ai/sandbox-runtime` declares `engines.node >= 22.12.0`. `node:22-slim` provides Node `v22.23.5` but does not ship `bwrap` or `socat`.
   - Even `enableWeakerNestedSandbox: true` in `src/sandbox/linux-sandbox-utils.ts` still invokes `bwrap --unshare-user`.
   - `orin_64g` (`orin-64g`) was unreachable (SSH connection timeout).
   - We therefore run a bounded disposable container probe on `ubuntu_rtx5060` using `node:22-slim` to capture the exact install and runtime behavior inside a hardened container, then clean it up completely.

2. **Primary live OS-sandbox verification (`mac_headless`)**:
   - macOS `sandbox-exec` (Seatbelt) is a first-class supported backend for `anthropics/sandbox-runtime`.
   - Environment: macOS 26.7.3 (ARM64), Node `v22.21.1`, npm `10.9.4`, `/usr/bin/sandbox-exec`, `rg`, `git`, `curl` preinstalled.
   - All work runs strictly headless (CLI only, no GUI windows) inside `/tmp/xrl-lab-20261224-002541-076898718022-7ae4e8/work`. We do not touch `~/.srt-settings.json`, global npm prefixes, or real user secrets.

## Test Matrix & Expected Observable Behavior

| Area | Test Case | Expected Result |
| --- | --- | --- |
| Linux Docker probe | Install `@anthropic-ai/sandbox-runtime` in `node:22-slim` under `--cap-drop=ALL --security-opt=no-new-privileges` and run `srt "echo hello"` | Install succeeds (if npm reachable) and `srt` reports missing `bwrap`/`socat` or namespace refusal |
| Package & source build | Install published CLI into isolated prefix; clone repo, `npm ci`, `npm run build`, `npm run typecheck` | Clean install, zero TS compile/typecheck errors; record timings and `bun test` requirement |
| Network isolation | `curl https://anthropic.com` (allowed), `curl https://example.com` (blocked), `curl https://docs.anthropic.com` (`deniedDomains` precedence over `*.anthropic.com`), `curl --noproxy '*'` direct bypass | Only `anthropic.com` succeeds; blocked domains return allowlist/denylist failure; direct bypass fails at OS Seatbelt level |
| Filesystem isolation | Read `README.md` (allowed), read synthetic `fake-secrets/id_rsa` (denied), `ls ~/.ssh >/dev/null` (denied, no output leaked), write `allowed.txt` (allowed), write outside `allowWrite` (denied), write `protected-sub/blocked.txt` (denied), write `sensitive-folder/test.txt` (denied), append `.git/config` (built-in deny) | Allowed ops exit 0; all denied/outside/dangerous-file ops fail with `Operation not permitted` |
| macOS symlink check | Repeat `denyRead`/`allowWrite` using `/tmp/...` symlink paths vs `/private/tmp/...` canonical paths | Verify whether Seatbelt path rules canonicalize `/tmp` -> `/private/tmp` |
| Fail-closed config | `srt -s <nonexistent.json> "echo hi"` | Exits non-zero refusing built-in defaults |
| MCP server sandboxing | Wrap locally installed `@modelcontextprotocol/server-filesystem` (given roots for workspace, `sensitive-folder`, and `fake-secrets`) in `srt` and drive stdio JSON-RPC | Allowed read/write succeeds; denied write/read fails with `EPERM` / operation not permitted despite MCP CLI root grant |
| Latency benchmark | 5 iterations comparing unsandboxed `sh -c "echo hi"` vs `srt -s <cfg> "echo hi"` | Record min/median/mean wall-clock overhead in ms |

## Safety & Cleanup

- All commands stay inside disposable directories under `/tmp/xrl-lab-20261224-002541-076898718022-7ae4e8`.
- Never run `env`/`printenv` or read real user credentials; `~/.ssh` is tested solely with `ls >/dev/null` expecting permission denial.
- Remote container and remote temp dir on `ubuntu-rtx5060` are removed immediately after the probe and verified clean.
