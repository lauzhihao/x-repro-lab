# Vite+ Unified Web Development Toolchain v1.12.0

- **Run ID (`run_id`)**: `lab-20261225-004233-923742089720-77661a`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/fengmk2/status/2135933923742089720
- **Author**: [@fengmk2](https://x.com/fengmk2)
- **Topic**: Vite+ Unified Web Development Toolchain v1.12.0
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-24T16:42:00.504Z` -> Finished `2026-12-24T17:01:22.383Z` (**19.4 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `voidzero-dev/vite-plus` (github_repo)
- **Verification Goal**: Install vite-plus (v1.12.0) in an isolated Linux container, verify vp toolchain and vp create Node.js version selection, run a sample project workflow (vp install, vp check, vp test, vp build), and benchmark cached vp run task execution with shared input files (comparing against the stated 209 tasks in under 4 s versus 25 s baseline).

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.90 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.06 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.06 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.03 | PASS (NO) |

## 2. Execution Plan

# Hands-On Evaluation Plan: `voidzero-dev/vite-plus` v1.12.0

- **Run ID**: `lab-20261225-004233-923742089720-77661a`
- **Target node**: `ubuntu_rtx5060` (SSH `ubuntu-rtx5060`, Linux `x86_64`)
- **Isolation**: Disposable Docker container (`local/claude-tokyo:ubuntu24`) with `--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, mounted strictly at `/tmp/xrl-lab-20261225-004233-923742089720-77661a:/work`.
- **No host modifications** outside the disposable `/tmp/xrl-lab-20261225-004233-923742089720-77661a` scratch directory.

## Test Matrix

1. **Install & Toolchain Inspection**
   - Install via the official script: `curl -fsSL https://vite.plus | bash`.
   - Verify `vp --version` reports `1.12.0`, inspect `vp toolchain`, `vp env list`, `vp create --help`, and `vp run --help`.
   - Verify `vp upgrade` round-trip (`1.12.0` -> `1.11.1` -> `1.12.0`).
   - Expected: clean install without root privileges, bundled tools match v1.12.0 release notes (Vite 8.4.5, Oxlint 1.99.0, Oxfmt 0.84.0, tsrs 7.1.0, tsdown 0.23.11, oxc-node 1.1.0).

2. **Sample Project End-to-End Lifecycle**
   - Scaffold `vite:application` into `/work/demo-app` non-interactively with `vp create`.
   - Run `vp toolchain`, `vp install`, `vp check`, `vp test --run`, `vp build`, and a brief `vp dev` smoke test against `localhost`.
   - If the starter template has no unit test, add a minimal Vitest test file and re-run `vp test --run` and `vp check`.
   - Expected: all commands exit with status 0 and `vp dev` serves HTTP 200 on `localhost`.

3. **`vp create` Automatic Node.js Version Selection (v1.12.0)**
   - Inspect `engines.node` of an npm template (such as `create-vite` or `create-void`).
   - Install and set `vp env default` to a Node.js release outside that range.
   - From an empty directory with no project version declaration, run `vp create` against that npm template.
   - Expected: `vp create` selects or installs a compatible Node.js version, explains the selection and source, keeps the configured global default unchanged, and suggests a `vp env pin` command if the created project declares no Node.js version.

4. **Package Manager Download Security Fix (`GHSA-wjh6-3hx9-jchm`)**
   - Create a local test project `/work/sec-repo` with a `.npmrc` specifying `registry=https://invalid.example.test/` and a `packageManager` pin requiring download of an uncached pnpm release.
   - Run `npm run check-pm` (which invokes `vp pm --version`) after removing that cached package manager version.
   - Compare v1.12.0 against v1.11.1.
   - Expected: v1.12.0 ignores the project's registry override when downloading the package manager itself and succeeds via the default registry; v1.11.1 attempts to contact `invalid.example.test` and fails.

5. **Cached `vp run` Shared-Input Benchmark (209 Tasks)**
   - Build a workspace `/work/bench-209` with 209 packages (`pkg-001` through `pkg-209`) and a shared directory of 3,000 small files (`~3 MB`, 627,000 task-input references across 209 packages for explicit input globs, plus an automatic file-read task).
   - Measure cold warmup + 3 timed cached runs (median wall time, verifying all 209 tasks hit cache) for both explicit manual input globs and automatic file-read tracking.
   - Verify cache invalidation by modifying one shared file and confirming cache misses occur.
   - Repeat the identical benchmark on v1.11.1 and compare medians against v1.12.0 and the stated post benchmark (209 cached tasks in under 4 s vs 25 s baseline on M4 Pro macOS; Linux 4-CPU VM 216 tasks: 6.4 s -> 3.4 s automatic, 6.1 s -> 2.0 s manual).
   - Finish by running `vp upgrade` back to v1.12.0.

## 3. Execution Log & Self-Healing

# Execution Log: `voidzero-dev/vite-plus` v1.12.0

- **Run ID**: `lab-20261225-004233-923742089720-77661a`
- **Node / Sandbox**: `ubuntu_rtx5060` (`local/claude-tokyo:ubuntu24`, Linux `7.0.0-44-generic x86_64`, 8 CPUs, 16 GB RAM, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, non-root user `claude`, working directory `/work`)

## 1. Container Launch & Tool Check

```bash
docker run -d --rm \
  --name xrl-lab-20261225-004233-923742089720-77661a \
  --label xrl.run_id=lab-20261225-004233-923742089720-77661a \
  --cap-drop=ALL \
  --security-opt=no-new-privileges \
  --pids-limit=256 \
  --memory=16g \
  --cpus=8 \
  -v /tmp/xrl-lab-20261225-004233-923742089720-77661a:/work \
  -w /work \
  --entrypoint /bin/bash \
  local/claude-tokyo:ubuntu24 -c "sleep 7200"
```

```text
Linux 7.0.0-44-generic x86_64
16
claude
/usr/bin/bash
/usr/bin/curl
/usr/bin/tar
/usr/bin/gzip
/usr/bin/python3
```

`git` is not present in the base image, so scaffolding tests used `--no-git --no-hooks`.

## 2. Install Vite+ v1.12.0 & Inspect Toolchain

```bash
curl -fsSL https://vite.plus | bash
```

```text
info: installing vite-plus@1.12.0...
info: Preparing Node.js and pnpm...
info: Installing dependencies...
✓ Dependencies installed.
...
Next Steps:
  Activate Vite+ in this terminal:
  Bash/Zsh: . "[REDACTED_PATH]/.config/vite-plus/env"
✓ Vite+ setup complete.
Install elapsed: 215.94s
```

On this Linux container, Vite+ installed to XDG directories (`~/.local/share/vite-plus` and `~/.config/vite-plus/env`) rather than `~/.vite-plus`.

```bash
. ~/.config/vite-plus/env
vp --version
vp toolchain
vp env list
```

```text
vp v1.12.0

Vite+ toolchain (global)

vite-plus@1.12.0
├── depends on @voidzero-dev/vite-plus-core@8.4.5000
│   ├── bundles vite@8.4.5
│   │   └── uses rolldown@1.5.1
│   │       ├── compiles oxc@0.163.0
│   │       └── compiles oxc-resolver@11.25.0
│   ├── bundles rolldown@1.5.1
│   │   ├── compiles oxc@0.163.0
│   │   └── compiles oxc-resolver@11.25.0
│   └── bundles tsdown@0.23.11
├── depends on vitest@5.1.2
├── depends on oxlint@1.99.0
├── depends on tsrs@7.1.0
├── depends on oxfmt@0.84.0
├── compiles vite-task (built 2026-12-24T00:44:01Z, revision dcb0254a24fc47990605f331be952e5bfc3e1162)
└── compiles oxc-node@1.1.0 (2792491121db09ba654cfa9b764eeb640e00826a)
    ├── compiles oxc@0.163.0
    └── compiles oxc-resolver@11.25.0

Node.js
  * v24.24.0
```

### Self-Healing Event 1: System-First Node.js v18.19.1 Crash

`vp env doctor` initially reported `All checks passed` in system-first mode resolving `/usr/bin/node` (`v18.19.1`), yet both `vp create --help` and `vp run --help` crashed immediately:

```text
import { stripVTControlCharacters, styleText } from "node:util";
                                   ^^^^^^^^^
SyntaxError: The requested module 'node:util' does not provide an export named 'styleText'
Node.js v18.19.1
```

Fix: ran `vp env on` to enable Vite+ managed mode.

### Self-Healing Event 2: Node.js 26.15.1 Missing `libatomic.so.1`

After `vp env on`, Vite+ resolved `lts` to `26.15.1` and downloaded it on first use, which failed to start in the minimal Ubuntu container:

```text
[REDACTED_PATH]/.local/share/vite-plus/js_runtime/node/26.15.1/bin/node: error while loading shared libraries: libatomic.so.1: cannot open shared object file: No such file or directory
```

Meanwhile, `v24.24.0` (already installed by the Vite+ installer) started cleanly without `libatomic.so.1`. Fix: set `vp env default 24.24.0` and removed `26.15.1` with `vp env uninstall 26.15.1`. Afterward, `vp create --help`, `vp run --help`, and `vp cache --help` all exited `0`.

## 3. Sample Project End-to-End Lifecycle (`/work/demo-app`)

### Self-Healing Event 3: Relative `--directory` Flag

Running `vp create vite:application --directory /work/demo-app ...` failed in `0.10s` with `Absolute path is not allowed`. Switched to relative `--directory demo-app` from `/work`.

```bash
cd /work
vp create vite:application --directory demo-app --no-interactive --no-git --no-hooks --no-agent --no-editor --package-manager pnpm
```

```text
exit=0 elapsed=102.49s
◇ Scaffolded demo-app with Vite application
• Node 24.24.0  pnpm 12.30.1
✓ Dependencies installed in 88s
→ Next: cd demo-app && vp run
```

Generated `vite.config.ts` included the new v1.12.0 `"vite-plus/vitest-matcher-types": "error"` rule alongside `prefer-vite-plus-imports` and type-aware linting/checking.

Added a minimal Vitest test file `src/sample.test.ts` importing from `"vite-plus/test"`, then ran the full lifecycle:

| Command | Exit | Elapsed | Key Output |
|---|---:|---:|---|
| `vp toolchain` (local) | 0 | 0.041s | `vite-plus@1.12.0`, local resolution |
| `vp install` | 0 | 3.320s | `Done in 3.2s using pnpm v12.30.1` |
| `vp check` (initial) | 0 | 0.226s | 8 files formatted (10ms), 3 files lint+typecheck clean (100ms) |
| `vp test --run` | 0 | 0.351s | Vitest `v5.1.2`: 1 test file passed, 1 test passed (104ms internal) |
| `vp check` (with test) | 0 | 0.223s | 9 files formatted (10ms), 4 files lint+typecheck clean (109ms) |
| `vp build` | 0 | 0.236s | 9 modules transformed, built in 35ms (`dist/assets/index-D2HdFEWk.js` 4.46 kB / gzip 2.01 kB) |
| `vp dev --port 4173 --strictPort` | — | <1s | `HTTP/1.1 200 OK` on `localhost:4173` |

## 4. `vp create` Automatic Node.js Version Selection (v1.12.0)

Checked template `engines.node` metadata from the npm registry:

```text
create-vite 9.4.2 {'node': '^20.19.0 || >=22.12.0'}
create-void 1.20.0 {'node': '^24.22.0 || >=26.12.0'}
create-vue 3.20261210.1 {'node': '^22.18.0 || >=24.12.0'}
create-next-app 16.5.3 {'node': '>=20.9.0'}
```

Installed Node.js `20.18.0` (strictly outside `create-vite@9.4.2`'s range) and set `vp env default 20.18.0`. Verified `vp env current` inside an empty directory `/work/empty-create-test` reported `20.18.0` (`Source: default`).

### Self-Healing Event 4: npm Template Directory Argument

`vp create vite --directory node-select-app ...` exited `1` with `The --directory option is only available for builtin and bundled @org templates`. Passed the target directory positionally after `--` instead:

```bash
cd /work/empty-create-test
vp create vite --no-interactive --no-git --no-hooks --no-agent --no-editor --package-manager pnpm -- node-select-app --template vanilla-ts --no-interactive
```

```text
exit=0 elapsed=1.47s
● pnpm@latest installing...
● pnpm@12.30.1 installed
◇ Generating project…
● Using Node.js 24.24.0 because create-vite requires ^20.19.0 || >=22.12.0
  Your Vite+ global default stays 20.18.0
● Running: vp dlx -- create-vite@9.4.2 node-select-app --template vanilla-ts 
  --no-interactive --no-immediate --no-rolldown
...
◇ Scaffolded node-select-app with Vanilla + TypeScript
• Node 24.24.0  pnpm 12.30.1
✓ Dependencies installed in 165ms
! The project declares no Node.js version, so Vite+ would run it on 20.18.0
→ Next: cd node-select-app && vp env pin 24.24.0 --target node-version && vp run
```

Confirmed `vp env current` in `/work/empty-create-test` remained `20.18.0` (`Source: default`) afterward, then restored `vp env default 24.24.0`.

## 5. High-Severity Package Manager Download Fix (`GHSA-wjh6-3hx9-jchm`)

Created `/work/sec-repo` containing `.npmrc` with `registry=https://invalid.example.test/` and `package.json` pinning an uncached `pnpm` version with `"check-pm": "pnpm --version"`. Executed `npm run check-pm` so npm forwarded the repository's registry setting to the child Vite+ shim.

- **v1.12.0** (`packageManager: "pnpm@10.28.0"`, uncached):

```text
v1.12.0 exit=0 elapsed=4.70s
STDOUT:
> check-pm
> pnpm --version

10.28.0
```

- **v1.11.1** (`packageManager: "pnpm@10.27.0"`, after clearing `~/.local/share/vite-plus/package_manager/pnpm/.cache-v1`):

```text
v1.11.1 exit=1 elapsed=6.64s
STDOUT:
> check-pm
> pnpm --version
STDERR: vp: Failed to resolve package manager for 'pnpm': Install error: error sending request for url (https://invalid.example.test/pnpm/10.27.0): client error (Connect): dns error: error resolving DNS: failed to lookup address information: Name or service not known
```

Note: an initial check using `vp pm --version` failed with `Unexpected argument '--version'`; invoking `pnpm --version` via the Vite+ shim exercised the actual package manager download path cleanly.

## 6. Cached `vp run` Shared-Input Benchmark (209 Tasks, v1.11.1 vs v1.12.0)

Built standalone 209-package workspaces (`pkg-001` through `pkg-209`) using plain `vite.config.mjs` without pinning `vite-plus` in `node_modules`, ensuring `vp upgrade` cleanly switched the compiled `vite-task` binary (`dcb0254a...` on v1.12.0 vs `dc93ae14...` on v1.11.1). Every timed cached run verified `209 tasks • 209 cache hits • 0 cache misses`.

### Workloads Tested

1. **`bench-heavy`** (`/work/bench-209-heavy`): 209 tasks sharing 200 × 256 KB files (50 MB shared; 10.45 GB total if re-read per task). Also tested after updating mtime (`os.utime`) on all 200 files while keeping contents identical.
2. **`bench-manual`** (`/work/bench-209`): 209 tasks with explicit workspace glob over 3,000 × 1 KB files (627,000 input references).
3. **`bench-auto`** (`/work/bench-209`): 209 tasks running `node ../../read-shared.mjs`, reading 1,000 × 1 KB shared files (209,000 automatically tracked input references).
4. **`bench-1m`** (`/work/bench-209-1m`): 209 tasks with explicit workspace glob over 6,000 × 256 B files (1,254,000 input references).

### Results Table

| Workload | State | v1.11.1 (runs) | v1.11.1 Median | v1.12.0 (runs) | v1.12.0 Median | Speedup |
|---|---|---|---:|---|---:|---:|
| `bench-heavy` (50 MB shared × 209) | Cold | 2.223s | 2.223s | 1.321s | 1.321s | 1.68x |
| `bench-heavy` (50 MB shared × 209) | Cached | 0.522s, 0.632s, 0.638s | **0.632s** | 0.152s, 0.123s, 0.120s | **0.123s** | **5.14x** |
| `bench-heavy` (touched mtime, same bytes) | Cached | 0.470s, 0.489s, 0.484s | **0.484s** | 0.123s, 0.141s, 0.145s | **0.141s** | **3.43x** |
| `bench-manual` (3,000 × 209 = 627k refs) | Cold | 1.839s | 1.839s | 1.715s | 1.715s | 1.07x |
| `bench-manual` (3,000 × 209 = 627k refs) | Cached | 0.748s, 0.718s, 0.714s | **0.718s** | 0.538s, 0.538s, 0.558s | **0.538s** | **1.33x** |
| `bench-auto` (1,000 reads × 209 = 209k refs) | Cold | 2.188s | 2.188s | 2.064s | 2.064s | 1.06x |
| `bench-auto` (1,000 reads × 209 = 209k refs) | Cached | 0.164s, 0.171s, 0.167s | **0.167s** | 0.160s, 0.128s, 0.123s | **0.128s** | **1.30x** |
| `bench-1m` (6,000 × 209 = 1.254M refs) | Cold | 2.472s | 2.472s | 2.272s | 2.272s | 1.09x |
| `bench-1m` (6,000 × 209 = 1.254M refs) | Cached | 1.371s, 1.349s, 1.333s | **1.349s** | 1.061s, 1.075s, 1.073s | **1.073s** | **1.26x** |

### Cache Invalidation Verification (v1.12.0)

Modified 1 shared file (`shared/d00/f000.txt`) and re-ran both `bench-manual` and `bench-auto`:

```text
bench-manual after-edit: 1.736s | 209 tasks • 0 cache hits • 209 cache misses
bench-auto after edit: 209 tasks • 0 cache hits • 209 cache misses
```

Both manual globs and automatic file-read tracking genuinely fingerprinted shared inputs and invalidated all 209 tasks on edit.

*Comparison note*: The post cites 209 cached tasks completing in under 4 s versus a 25 s baseline (M4 Pro macOS, modeled on void's integration suite with 1.1M inputs across 115,000 distinct paths). On this Linux x86_64 container with warm page cache, all four 209-task workloads completed in **0.123s to 1.073s** on v1.12.0 (well under 4 s), with the largest speedup (**5.14x**) on large shared files (50 MB × 209 tasks) where deduplicated file reading saves the most work.

## 7. `vp upgrade` Round-Trip & Self-Healing Event 5

- Downgrade: `vp upgrade 1.11.1` succeeded (`Updated vite-plus from 1.12.0 → 1.11.1`).
- Initial upgrade back to `1.12.0` via `vp upgrade` failed with:

```text
info: found vite-plus@1.12.0 (current: 1.11.1)
info: downloading vite-plus@1.12.0 for linux-x64-gnu...
info: installing...
error: I/O error: Text file busy (os error 26)
```

Cause: the earlier `vp dev --port 4173 --strictPort` smoke-test process (PID 1368 and its child Node process PID 1379) was still running the `1.12.0/bin/vp` binary from Step 3. Stopping PIDs 1379 and 1368 and re-running `vp upgrade` succeeded cleanly:

```text
✓ Updated vite-plus from 1.11.1 → 1.12.0
vp v1.12.0
vite-plus@1.12.0
├── compiles vite-task (built 2026-12-24T00:44:01Z, revision dcb0254a24fc47990605f331be952e5bfc3e1162)
```

## 8. Cleanup

Stopped and removed the disposable container `xrl-lab-20261225-004233-923742089720-77661a` and deleted `/tmp/xrl-lab-20261225-004233-923742089720-77661a` on `ubuntu-rtx5060`. Verified zero containers remained with label `xrl.run_id=lab-20261225-004233-923742089720-77661a`.

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-004233-923742089720-77661a/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Vite+ bundles Vite, Vitest, Oxlint, Oxfmt, tsrs, Rolldown, tsdown, oxc-node, runtime/package management, and Vite Task caching into a single vp CLI for web developers and monorepo teams.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Installed vite-plus v1.12.0 in a disposable Linux x86_64 container, verified the full sample app lifecycle (create, install, check, test, build, dev), reproduced vp create automatic Node.js version selection, confirmed the GHSA-wjh6-3hx9-jchm package manager download fix against v1.11.1, and verified vp upgrade round-trips. Across four 209-task shared-input benchmarks comparing v1.11.1 against v1.12.0, every cached v1.12.0 run finished between 0.123s and 1.073s (1.26x to 5.14x faster than v1.11.1), with full cache invalidation verified on single-file edits.

### Highlights
- 209-task cached vp run speedup verified: 50 MB shared input workload dropped from 0.632s median on v1.11.1 to 0.123s on v1.12.0 (5.14x faster, cold 2.223s -> 1.321s); touched-mtime reruns dropped from 0.484s to 0.141s (3.43x faster); 1.254M-ref small-file workload dropped from 1.349s to 1.073s (1.26x faster).
- vp create automatically switched to installed Node.js 24.24.0 when global default 20.18.0 fell outside create-vite@9.4.2's engines.node range, left global default at 20.18.0, and printed a vp env pin suggestion.
- Package manager download fix (GHSA-wjh6-3hx9-jchm) reproduced cleanly: with a repo .npmrc pointing to https://invalid.example.test/, v1.11.1 failed with a DNS error (exit 1, 6.64s) while v1.12.0 ignored the override and downloaded pnpm 10.28.0 cleanly (exit 0, 4.70s).
- Sub-second developer loop on demo-app: vp check 0.223s (format+lint+typecheck), vp test --run 0.351s (104ms Vitest), vp build 0.236s (35ms Rolldown).

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| 209 tasks cached (bench-heavy, 200 x 256 KB = 50 MB shared) | Under 4s (vs 25s baseline on M4 Pro macOS) | 0.123s median on v1.12.0 (vs 0.632s on v1.11.1; 5.14x faster; cold 1.321s vs 2.223s) | Linux x86_64 container with warm page cache; 209/209 cache hits across 3 runs |
| 209 tasks cached after mtime touch (bench-heavy, same bytes) | Reads each shared file once per run instead of once per task | 0.141s median on v1.12.0 (vs 0.484s on v1.11.1; 3.43x faster) | Forced mtime update on all 200 shared 256 KB files while preserving contents |
| 209 tasks cached (bench-manual, 3,000 x 1 KB = 627k input refs) | Under 4s (vs 25s baseline on M4 Pro macOS) | 0.538s median on v1.12.0 (vs 0.718s on v1.11.1; 1.33x faster; cold 1.715s vs 1.839s) | Single-file edit invalidated all 209 tasks (209 misses, 1.736s) |
| 209 tasks cached (bench-auto, 1,000 x 1 KB auto-tracked reads = 209k refs) | Faster automatic input tracking on cache hits | 0.128s median on v1.12.0 (vs 0.167s on v1.11.1; 1.30x faster; cold 2.064s vs 2.188s) | Single-file edit invalidated all 209 tasks (209 misses) |
| 209 tasks cached (bench-1m, 6,000 x 256 B = 1.254M input refs) | Under 4s (vs 25s baseline on M4 Pro macOS) | 1.073s median on v1.12.0 (vs 1.349s on v1.11.1; 1.26x faster; cold 2.272s vs 2.472s) | 209/209 cache hits across 3 runs; Linux container page cache makes baseline faster than macOS APFS |
| vp create Node.js version selection | Runs npm templates on a supported Node.js version without changing global default | Auto-selected Node 24.24.0 for create-vite@9.4.2 (^20.19.0 || >=22.12.0) in 1.47s; default stayed 20.18.0 | Summary printed vp env pin 24.24.0 --target node-version hint |
| Security fix GHSA-wjh6-3hx9-jchm (.npmrc registry override) | High-severity fix for package manager downloads | v1.11.1 failed (exit 1, 6.64s, DNS error to invalid.example.test); v1.12.0 succeeded (exit 0, 4.70s, pnpm 10.28.0) | Tested via repo .npmrc registry=https://invalid.example.test/ and npm run check-pm invoking pnpm shim |
| Sample project lifecycle (vite:application) | Unified create/install/check/test/build/dev toolchain | create 102.49s, install 3.320s, check 0.223s, test 0.351s, build 0.236s, dev HTTP 200 | All commands exited 0; Vite 8.4.5, Rolldown 1.5.1, Vitest 5.1.2, Oxlint 1.99.0, Oxfmt 0.84.0, tsrs 7.1.0 |

### Self-Healing Fixes
- vp create --help and vp run --help crashed on system Node.js v18.19.1 in default system-first mode: Ran vp env on to switch Vite+ to managed mode -> Resolved system Node 18 selection
- Managed LTS Node.js 26.15.1 failed with missing libatomic.so.1 in minimal Ubuntu 24.04 container: Set vp env default 24.24.0 (pre-installed by the installer) and uninstalled 26.15.1 -> All vp commands ran cleanly on Node.js 24.24.0
- vp create rejected absolute --directory paths and rejected --directory for npm template vite: Passed relative directory demo-app for vite:application and positional directory after -- for vp create vite -> Both scaffolds succeeded with exit code 0
- vp pm --version failed with Unexpected argument '--version' during security check: Changed package.json script check-pm to pnpm --version to invoke the managed pnpm shim directly -> Cleanly reproduced pre-fix failure on v1.11.1 and fix on v1.12.0
- vp upgrade back to v1.12.0 failed with Text file busy (os error 26): Killed leftover vp dev wrapper (PID 1368) and child Node process (PID 1379) from the smoke test, then re-ran vp upgrade -> Cleanly upgraded from 1.11.1 to 1.12.0

### Setup Caveats & Gotchas
- Default system-first mode on Ubuntu 24.04 picked /usr/bin/node (v18.19.1), which passed vp env doctor yet crashed vp create --help and vp run --help with missing node:util styleText export; run vp env on to switch to managed mode.
- In minimal Ubuntu containers without libatomic1, Node.js 26.15.1 (current LTS) fails to start with missing libatomic.so.1; Node.js 24.24.0 (installed by the Vite+ installer) works without it.
- vp create --directory rejects absolute paths and only applies to builtin/@org templates; npm templates like vite take the target directory positionally after --.
- On Linux, vp upgrade from v1.11.1 to v1.12.0 fails with Text file busy (os error 26) if a background vp dev process from v1.12.0 is still running; stop running vp processes before upgrading.
- On Linux with XDG directories, the installer places files in ~/.local/share/vite-plus and ~/.config/vite-plus/env rather than ~/.vite-plus.
- Note on synthetic benchmark scale: our Linux container with warm page cache already completed 209 tasks faster than the post's 25s macOS baseline (0.632s-1.349s on v1.11.1), so absolute times differ while relative speedups (1.26x-5.14x) confirm the optimization.

### Quote Tweet Draft
> Vite+ unifies lint, test, build, and caching into one CLI for web teams. Cached 209-task runs dropped from 0.632s to 0.123s on v1.12.0; on Ubuntu 24.04 run vp env on so system Node 18 won't crash.
> 
> Full hands-on test log & gotchas in the reply below.
