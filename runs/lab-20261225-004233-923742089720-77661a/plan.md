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
