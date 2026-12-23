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
