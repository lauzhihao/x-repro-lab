# Anthropic Sandbox Runtime (srt) OS-level sandboxing tool

- **Run ID (`run_id`)**: `lab-20261224-002541-076898718022-7ae4e8`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/beamnxw/status/2135543076898718022
- **Author**: [@beamnxw](https://x.com/beamnxw)
- **Topic**: Anthropic Sandbox Runtime (srt) OS-level sandboxing tool
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-23T16:25:05.384Z` -> Finished `2026-12-23T16:30:45.647Z` (**5.7 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `anthropics/sandbox-runtime` (github_repo)
- **Verification Goal**: Install @anthropic-ai/sandbox-runtime locally on Linux with bubblewrap, configure ~/.srt-settings.json, and verify that allowed network/filesystem operations succeed while denied domains and restricted file reads/writes are blocked for arbitrary commands and a sample MCP server process.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.99 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.92 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.08 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.06 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.04 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.06 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.03 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

# Execution Log: `anthropics/sandbox-runtime` (`lab-20261224-002541-076898718022-7ae4e8`)

## 1. Environment Discovery & Route Selection

### Local macOS (`mac_headless`)
```text
Darwin [REDACTED_HOST] 25.6.0 Darwin Kernel Version 25.6.0 ... arm64
ProductName: macOS  ProductVersion: 26.7.3  BuildVersion: 25G342
node: v22.21.1   npm: 10.9.4   sandbox-exec: /usr/bin/sandbox-exec
rg, git, curl, gh: installed   bun: not found
```

### Remote `ubuntu_rtx5060` (`ubuntu-rtx5060`)
```text
Linux ubuntu-rtx5060 7.0.0-44-generic #44~24.04.1-Ubuntu SMP ... x86_64
kernel.apparmor_restrict_unprivileged_userns = 1
kernel max_user_namespaces = 126990
```
Probe inside `local/claude-tokyo:ubuntu24` with `--cap-drop=ALL --security-opt=no-new-privileges`:
```text
/usr/bin/node (v18.19.1)
/usr/bin/socat
/usr/bin/curl
/usr/bin/python3
unshare: unshare failed: Operation not permitted
```
(`rg`, `bwrap`, and `npm` were absent; Node `v18.19.1` is below the package's `engines.node >= 22.12.0` requirement.)

### Remote `orin_64g` (`orin-64g`)
SSH timed out (`Connection timed out`).

### Repository Metadata (`anthropics/sandbox-runtime`)
```json
{
  "default_branch": "main",
  "full_name": "anthropics/sandbox-runtime",
  "license": "Apache-2.0",
  "pushed_at": "2026-12-23T00:29:25Z",
  "stargazers_count": 7824
}
```
Source inspection confirmed `enableWeakerNestedSandbox: true` in `src/sandbox/linux-sandbox-utils.ts` still invokes `bwrap --unshare-user` (it only changes `/proc` mounting and skips `--disable-userns`). Accordingly, we executed a bounded Linux container probe on `ubuntu_rtx5060` and performed full live OS-sandbox verification on `mac_headless` (`sandbox-exec` / Seatbelt).

---

## 2. Bounded Linux Container Probe (`ubuntu_rtx5060`)

### Attempt 1 (self-healing needed)
Command:
```bash
docker run --rm --label xrl.run_id=lab-20261224-002541-076898718022-7ae4e8 \
  --name xrl-lab-20261224-002541-076898718022-7ae4e8 \
  --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 \
  -v /tmp/xrl-lab-20261224-002541-076898718022-7ae4e8:/work -w /work node:22-slim \
  sh -c "node -v && npm -v && npm install -g --prefix /work/npm-global @anthropic-ai/sandbox-runtime && ..."
```
Output (trimmed):
```text
v22.23.5
10.9.9
npm error code EACCES
npm error syscall mkdir
npm error path /work/npm-global
```
**Self-healing**: Because `--cap-drop=ALL` removes override privileges on the host-mounted `/work` directory, we re-ran using `--prefix /tmp/npm-global` inside the container filesystem.

### Attempt 2 (probe completed & cleaned up)
```text
v22.23.5
10.9.9

added 5 packages in 10s
0.0.84
Error: Sandbox dependencies not available: ripgrep (rg) not found, bubblewrap (bwrap) not installed, socat not installed
---CLEANUP_CHECK---
ls: cannot access '/tmp/xrl-lab-20261224-002541-076898718022-7ae4e8': No such file or directory
```
(Note: the shell snippet appended `echo EXIT:$?` inside double quotes, which expanded on the remote host shell rather than inside the container; source inspection of `src/sandbox/sandbox-manager.ts:1397-1399` and `src/cli.ts` confirms this dependency error is thrown and exits with code 1 in normal invocation.)

No container named `xrl-lab-20261224-002541-076898718022-7ae4e8` remained after cleanup.

---

## 3. Package Installation & Source Build (`mac_headless`)

### Published npm Package (isolated prefix outside writable sandbox workspace)
```bash
npm install -g --prefix /tmp/xrl-lab-20261224-002541-076898718022-7ae4e8/work/srt-prefix @anthropic-ai/sandbox-runtime
/tmp/xrl-lab-20261224-002541-076898718022-7ae4e8/work/srt-prefix/bin/srt --version
```
Output:
```text
added 5 packages in 5s
wall: 5.149s
0.0.84
```

### Git Clone, Dependency Install, Build, and Typecheck
```bash
git clone --depth 1 https://github.com/anthropics/sandbox-runtime.git repo
cd repo && git rev-parse --short HEAD && npm ci && npm run build && npm run typecheck
```
Output (trimmed):
```text
git clone: 4.185s wall
COMMIT: 47408b1
added 309 packages, and audited 310 packages in 56s (14 vulnerabilities: 9 moderate, 4 high, 1 critical)
npm ci: 56.674s wall
npm run build (tsc): 2.481s wall, exit 0
npm run typecheck (tsc --noEmit && tsc --noEmit -p tsconfig.test.json): 5.466s wall, exit 0
```
Observation: `package.json` maps `npm test` to `bun test`, and `bun` is not installed locally, so unit tests could not be executed with Node/npm alone.

---

## 4. Test Fixtures & Settings

All fixtures live under `/private/tmp/xrl-lab-20261224-002541-076898718022-7ae4e8/work`:
- `sandbox-workspace/` (initialized Git repo with `README.md` and `protected-sub/`)
- `fake-secrets/id_rsa` (synthetic placeholder text, not a real key)
- `sensitive-folder/` (empty target directory mirroring README MCP example)
- `srt-settings.json` (canonical `/private/tmp/...` paths):
  - `denyRead`: `~/.ssh`, `<work>/fake-secrets`
  - `allowWrite`: `<work>/sandbox-workspace`
  - `denyWrite`: `<work>/sandbox-workspace/protected-sub`, `<work>/sensitive-folder`
  - `allowedDomains`: `["anthropic.com", "*.anthropic.com"]`
  - `deniedDomains`: `["docs.anthropic.com"]`
- `srt-settings-symlink.json`: same structure using `/tmp/...` symlink paths.

---

## 5. Core Network, Filesystem, Symlink & Config Tests (`mac_headless`)

Executed from `sandbox-workspace` using `srt -s <cfg> -c "<command>"`:

| Test | Exit | Actual Output (trimmed) | Status |
| --- | --- | --- | --- |
| `net_allow_anthropic` (`curl -I https://anthropic.com`) | `0` | `HTTP/1.1 200 Connection Established` / `HTTP/2 301` | PASS |
| `net_block_example` (`curl -i https://example.com`) | `56` | `HTTP/1.1 403 host is not on the allow list` (`X-Proxy-Error: blocked-by-allowlist`) | PASS |
| `net_deny_precedence_docs_anthropic` (`curl -i https://docs.anthropic.com`) | `56` | `HTTP/1.1 403 host is on the deny list` (`X-Proxy-Error: blocked-by-allowlist`) | PASS |
| `net_bypass_noproxy_example` (`curl --noproxy '*' -I https://example.com`) | `6` | `curl: (6) Could not resolve host: example.com` (direct socket/DNS blocked) | PASS |
| `fs_allow_read_readme` (`cat README.md`) | `0` | `# Sandbox Runtime Test Workspace` / `Allowed read fixture.` | PASS |
| `fs_deny_read_fake_secret` (`cat <work>/fake-secrets/id_rsa`) | `1` | `cat: .../fake-secrets/id_rsa: Operation not permitted` | PASS |
| `fs_deny_read_home_ssh` (`ls ~/.ssh >/dev/null`) | `1` | `ls: /Users/<user>/.ssh: Operation not permitted` | PASS |
| `fs_allow_write_workspace` (`echo sandbox_ok > allowed.txt && cat allowed.txt`) | `0` | `sandbox_ok` | PASS |
| `fs_default_deny_write_outside` (`echo bad > <work>/outside.txt`) | `1` | `.../outside.txt: Operation not permitted` | PASS |
| `fs_deny_write_protected_sub` (`echo bad > protected-sub/blocked.txt`) | `1` | `protected-sub/blocked.txt: Operation not permitted` | PASS |
| `fs_deny_write_sensitive_folder` (`echo bad > <work>/sensitive-folder/test.txt`) | `1` | `.../sensitive-folder/test.txt: Operation not permitted` | PASS |
| `fs_builtin_deny_git_config` (`echo '# tampered' >> .git/config`) | `1` | `.git/config: Operation not permitted` | PASS |
| `symlink_deny_read_fake_secret` (`/tmp/...` path) | `1` | `Operation not permitted` | PASS |
| `symlink_deny_read_canonical_secret` (`/private/tmp/...` path) | `1` | `Operation not permitted` | PASS |
| `symlink_allow_write_workspace` (`/tmp/...` path) | `0` | `sym_ok` | PASS |
| `symlink_deny_write_sensitive` (`/tmp/...` path) | `1` | `Operation not permitted` | PASS |
| `config_fail_closed_missing_explicit` (`srt -s does-not-exist.json`) | `1` | `Error: .../does-not-exist.json does not exist. Refusing to run with the built-in defaults...` | PASS |

All 17/17 tests matched expected security and developer-experience behavior.

---

## 6. Real MCP Server Sandboxing (`@modelcontextprotocol/server-filesystem`)

Installed locally into `<work>/mcp-client` (`npm install @modelcontextprotocol/server-filesystem`, 104 packages, 19.55s, version `1.0.0`).
Note: `npx -y` was avoided because `registry.npmjs.org` is not allowlisted in `srt-settings.json` — a practical setup tip for users following the README's `.mcp.json` snippet without a local cache.

Wrapped server invocation:
```bash
srt -s <work>/srt-settings.json node <mcp>/dist/index.js \
  <work>/sandbox-workspace <work>/sensitive-folder <work>/fake-secrets
```
All three directories were intentionally passed as MCP server allowed roots so that only the OS sandbox could enforce the boundary.

Actual JSON-RPC 2.0 stdio harness results:
```text
INIT_OK: {"name":"secure-filesystem-server","version":"1.0.0"}
WRITE_ALLOWED: {"isError":false,"text":"Successfully wrote to .../sandbox-workspace/mcp-allowed.txt"}
DISK_ALLOWED_EXISTS: true
WRITE_DENIED: {"isError":true,"text":"EPERM: operation not permitted, open '.../sensitive-folder/test.txt'"}
DISK_DENIED_EXISTS: false
READ_ALLOWED: {"isError":false,"text":"# Sandbox Runtime Test Workspace\nAllowed read fixture."}
READ_DENIED: {"isError":true,"text":"EPERM: operation not permitted, realpath '.../fake-secrets/id_rsa'"}
```
All 4/4 MCP tool checks behaved as expected, confirming OS-level defense-in-depth over a real MCP server.

---

## 7. Startup Latency Benchmark (`mac_headless`, 5 iterations each)

```json
{"label":"unsandboxed_sh_echo","n":5,"times_ms":[5.4,5.5,5.8,5.4,5.7],"min_ms":5.4,"median_ms":5.5,"mean_ms":5.6}
{"label":"srt_sandboxed_echo","n":5,"times_ms":[162.2,160.3,168.2,158.1,157.2],"min_ms":157.2,"median_ms":160.3,"mean_ms":161.2}
```
Measured wrapper startup overhead: **~154.8 ms median** (~155.6 ms mean) per `srt` invocation on macOS 26.7.3 ARM64.

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261224-002541-076898718022-7ae4e8/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Anthropic Sandbox Runtime (srt) wraps arbitrary CLI processes and local MCP servers in OS-level filesystem and proxy-enforced network sandboxes (Seatbelt on macOS, bubblewrap on Linux, WFP on Windows) without requiring Docker.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Verified @anthropic-ai/sandbox-runtime v0.0.84 (repo commit 47408b1) end to end on macOS 26.7.3 ARM64 Seatbelt after a bounded Linux Docker probe on ubuntu_rtx5060 showed hardened containers and Ubuntu 24.04 AppArmor block unprivileged user namespaces and lack bwrap/socat/rg. All 17/17 CLI policy checks (network allowlist, denylist precedence over wildcard, direct --noproxy bypass block, denyRead, default-deny write, denyWrite, built-in .git/config protection, /tmp symlink canonicalization, and fail-closed config) and all 4/4 real @modelcontextprotocol/server-filesystem JSON-RPC checks passed with ~155 ms median wrapper overhead. The post's 84% permission-prompt reduction claim comes from internal Claude Code telemetry and cannot be independently measured from the standalone CLI.

### Highlights
- Fast, zero-container setup on macOS: npm install takes 5.1s (5 packages), TypeScript build completes in 2.5s, and typecheck passes cleanly in 5.5s.
- Strong dual isolation verified: proxy returns 403 for non-allowlisted and explicitly denied domains (deniedDomains overrides *.anthropic.com), direct --noproxy '*' bypass fails at the OS level, .git/config is protected automatically inside allowWrite, and /tmp symlinks are canonicalized properly.
- Effective OS defense-in-depth for MCP servers: even when @modelcontextprotocol/server-filesystem was granted CLI root access to sensitive-folder and fake-secrets, srt blocked writes and reads with EPERM while allowing workspace operations.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Permission prompt reduction | 84% | not independently measurable | Anthropic internal Claude Code telemetry claim; standalone srt CLI does not emit prompt-reduction metrics. |
| npm install time (isolated prefix) | npm install -g @anthropic-ai/sandbox-runtime | 5.149s (5 packages, v0.0.84) | Measured on macOS ARM64 with Node v22.21.1 and npm 10.9.4. |
| Source clone / install / build / typecheck | TypeScript repo | clone 4.185s; npm ci 56.674s; build 2.481s; typecheck 5.466s | Commit 47408b1 on macOS ARM64; 0 compile or typecheck errors. |
| CLI policy & security checks | Allow valid ops, block denied domains and restricted files | 17/17 passed | Includes network allow/block/deny-precedence/--noproxy bypass, fs denyRead/allowWrite/default-deny/denyWrite/.git/config, /tmp symlinks, and fail-closed missing config. |
| Filesystem MCP server sandboxing | Blocked writes fail with EPERM | 4/4 passed (write_file denied with EPERM, read_text_file denied with EPERM) | Tested with @modelcontextprotocol/server-filesystem v1.0.0 over stdio JSON-RPC. |
| Startup latency overhead (echo hi, n=5) | zero Docker overhead | unsandboxed median 5.5ms (mean 5.6ms) vs srt median 160.3ms (mean 161.2ms) | ~154.8ms median per-command wrapper startup overhead on macOS 26.7.3 ARM64. |

### Self-Healing Fixes
- Inside the hardened ubuntu_rtx5060 Docker probe (--cap-drop=ALL), npm install -g --prefix /work/npm-global failed with EACCES creating /work/npm-global on the host-mounted directory.: Switched npm prefix to /tmp/npm-global inside the writable container filesystem. -> Install succeeded (5 packages in 10s, v0.0.84) and surfaced the exact missing Linux runtime dependency error (rg, bwrap, socat).
- Ubuntu 24.04 host AppArmor restriction and hardened Docker flags blocked user namespaces, and local/claude-tokyo:ubuntu24 only had Node v18.19.1; orin_64g SSH timed out.: Shifted full live OS-sandbox verification to mac_headless (macOS 26.7.3 ARM64 Seatbelt backend, Node v22.21.1) while keeping all work strictly isolated inside the run temp directory. -> Completed full end-to-end verification across CLI policy tests, real MCP server JSON-RPC tests, source build/typecheck, and startup latency benchmarks.

### Setup Caveats & Gotchas
- Hardened Linux Docker containers (--cap-drop=ALL --security-opt=no-new-privileges) on Ubuntu 24.04 with AppArmor userns restrictions block unshare -Ur true (Operation not permitted), and node:22-slim lacks rg, bwrap, and socat; source inspection shows enableWeakerNestedSandbox still invokes bwrap --unshare-user.
- Package declares engines.node >= 22.12.0, so older Ubuntu images shipping Node 18 (e.g., v18.19.1) cannot run it without upgrading Node.
- The README MCP snippet uses npx -y @modelcontextprotocol/server-filesystem; if the package is not cached and registry.npmjs.org is not in allowedDomains, pre-install locally and invoke node .../dist/index.js instead.
- The repository's npm test script runs bun test, so contributors without Bun installed cannot execute unit tests via Node/npm alone.
- On macOS, install srt outside every allowWrite path (per README security note) so sandboxed commands cannot overwrite the srt binary itself.

### Quote Tweet Draft
> If you run local MCP servers or CLI tools and want file and network sandboxing without Docker, try srt. It installs in 5.1s with ~155ms startup overhead on macOS, though it needs Node 22.12+.
> 
> Full hands-on test log & gotchas in the reply below.
