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
