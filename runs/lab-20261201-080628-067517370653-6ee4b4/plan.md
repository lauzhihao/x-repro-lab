# Verification Plan: `anthropics/formal-math` (`lattices/`)

- **Run ID**: `lab-20261201-080628-067517370653-6ee4b4`
- **Target Repository**: `https://github.com/anthropics/formal-math` (`lattices/` subdirectory)
- **Target Node & Container**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), disposable Docker container using `local/claude-tokyo:ubuntu24` (`--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, mounted `/work`).
- **Time Budget**: 105 minutes hands-on evaluation (92-minute soft stop on long-running builds/checks to guarantee clean teardown and artifact generation).

## Staged Deployment & Verification Steps

1. **Container Bootstrap & Tool Provisioning**:
   - Launch the disposable container and audit pre-installed tools (`curl`, `wget`, `tar`, `gzip`, `python3`, `node` present; `git`, `xz`, `bzip2`, `jq`, `go`, `cargo`, `rustc`, `cc`/`gcc`, `make` absent).
   - Because the container runs non-root with dropped capabilities, bootstrap `micromamba` in user space under `/work/.tools` to install `git`, `xz`, `zstd`, `bzip2`, `jq`, C/C++ compilers, `make`, `go`, and `rust`, plus `elan` `v4.2.3` (SHA-256 verified) under `/work/.elan`.
2. **Repository Clone & Inventory**:
   - Shallow-clone `anthropics/formal-math` into `/work/formal-math`.
   - Inspect `lattices/` structure, `.lean` file count and line count, PDFs in `papers/`, `lean-toolchain` (`leanprover/lean4:v4.34.1`), `.github/pins/lattices.env`, and theorem counts across `comparator-*.json`.
3. **Toolchain & Mathlib Cache**:
   - Trigger `elan` download of `leanprover/lean4:v4.34.1` via `lean --version`.
   - Fetch precompiled Mathlib `.olean` files via `lake exe cache get`.
4. **End-to-End Comparator Baseline (`comparator-machine.json`)**:
   - Build `Challenge.Machine Solution.Machine` and verify zero `sorry` outside `Challenge/`.
   - Run `../.github/scripts/comparator-check.sh` on `comparator-machine.json` to compile and validate `leanprover/comparator`, `lean4export`, `nanoda_bin`, and `landrun` (provisioning `landrun` from its pinned commit tarball if the default Go module proxy is unreachable).
5. **Headline Paper 1 Build & Axiom Check (`Challenge.Paper1 Solution.Paper1`)**:
   - Build Paper 1 formalization (185 theorems on galactic quasi-polynomial quantum algorithms for integral and module lattices).
   - Cap Lean worker threads (`4`) and import workers (`2`) so `libleanshared.so` does not default to host CPU count (`16`) and hit `--pids-limit=256`.
   - Verify zero `sorry` outside `Challenge/` and check axioms (`propext`, `Classical.choice`, `Quot.sound` only).
6. **Time-Budgeted Continuation (`Papers2to4` & Full `PrintAxioms.lean`)**:
   - Within the 92-minute soft stop, build `Challenge.Papers2to4 Solution.Papers2to4` (137 theorems for Papers 2–4), verify zero `sorry` outside `Challenge/`, and run `scripts/PrintAxioms.lean` across all 385 compared theorems.
   - Run remaining comparator configs (`comparator-papers2to4.json` / `comparator-paper1.json`) only if sufficient budget remains before the 92-minute soft stop.
7. **Cleanup & Reporting**:
   - Remove the remote container and temporary `/tmp` workspace, then write `execution.md` and `result.json`.

## Expected Observable Behavior

- `lean --version` reports `4.34.1` and `lake exe cache get` populates `.lake/packages/mathlib`.
- `lake build` succeeds on verified targets with zero `sorry` warnings outside `Challenge/*.lean`.
- `comparator-check.sh` outputs `Your solution is okay!` and `PASS` using `nanoda` and `landrun`.
- `PrintAxioms.lean` shows only standard axioms (`propext`, `Classical.choice`, `Quot.sound`) across all 385 theorems.
- Note: Upstream `.github/pins/lattices.env` documents that full scratch CI + all three comparator configs takes 3–4 hours (`SPLIT_JOBS=1`, `MANUAL_ONLY=1`), so full-repo completion vs. staged coverage within 105 minutes is explicitly measured and reported.
