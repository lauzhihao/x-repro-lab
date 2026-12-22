# Hands-On Verification Plan: `jsmy-CTH/predictive-representations`

- **Run ID**: `lab-20261223-014040-307667521803-95ee6b`
- **Repository**: `https://github.com/jsmy-CTH/predictive-representations.git`
- **Execution Node**: `ubuntu_rtx5060` (16 vCPU, 31 GiB RAM, 128 GiB free disk)
- **Container**: Disposable `local/claude-tokyo:ubuntu24` container with `--rm`, `--label xrl.run_id=lab-20261223-014040-307667521803-95ee6b`, `--name xrl-lab-20261223-014040-307667521803-95ee6b`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, mounting `/tmp/xrl-lab-20261223-014040-307667521803-95ee6b:/work`.
- **Toolchain**: Python 3.12.3 (pre-installed), user-space `git` (extracted from Ubuntu `.deb` packages via `dpkg-deb -x`), `elan`, Lean `4.24.0`, Mathlib4 (pinned commit `f897ebcf72cd16f89ab4577d0c826cd14afaafc7`) via Lake cache.

## Verification Steps
1. **Bootstrap & Clone (Phase A)**
   - Configure unprivileged `apt-get` under `/tmp/apt` inside the container, download and extract `git` (plus `git-man`, `liberror-perl`, `libcurl3t64-gnutls`, `zstd`, `xz-utils`, and any missing shared libraries) into `/work/.local`.
   - Install `elan` into `/work/.elan`.
   - Clone `https://github.com/jsmy-CTH/predictive-representations.git` into `/work/repo` and record commit metadata and clone time.
2. **Artifact Inspection & Python Checks (Phase B)**
   - Check `python` vs `python3` availability.
   - Count tracked `.lean` files under `proofs/` (expected 43) and verify `questions/Open172.lean` is separate.
   - Scan `proofs/` for forbidden keywords (`sorry`, `admit`, `axiom`, `unsafe`, `native_decide`).
   - Verify presence and sizes of Paper I artifacts (`papers/I/paper.pdf`, `paper.tex`, `README.md`, `references.bib`, `STATEMENTS.md`, `PROOFS.md`, `theory.pdf`, `discussion-preview.pdf`, `figures/*.svg`) and measure exact PDF page counts.
   - Count rows in `catalog/*.tsv` (including `statements.tsv`, `claims.tsv`, `results.tsv`, `shared.tsv`, `shared-axioms.tsv`).
   - Run `python3 tools/check_catalog.py` and `python3 tools/check_lock.py`.
3. **Fresh Lake Setup & Lean 4.24.0 Verification (Phase C)**
   - Fetch Lean `4.24.0` via `elan` (`lean --version`).
   - Run the fresh Lake workflow from `VERIFY.md`:
     - `lake update`
     - `lake exe cache get`
     - `lake env python3 tools/check_lock.py .lake/packages/mathlib`
     - `lake env python3 tools/check_fixed.py`
     - `lake env python3 tools/check_fixed.py --four-cells`
     - `lake env python3 tools/check_shared.py`
     - `lake env lean -DwarningAsError=true proofs/PaperI/PlanScores.lean`
     - `lake env lean -DwarningAsError=true questions/Open172.lean`
   - Inspect axiom reports for `Own169`, `Interval165`, `Growth170`, `FixedTarget`, `FourCells`, `PlanScores`, and `Open172`.
4. **Cleanup (Phase D)**
   - Confirm no leftover Docker containers labeled `xrl.run_id=lab-20261223-014040-307667521803-95ee6b`.
   - Remove `/tmp/xrl-lab-20261223-014040-307667521803-95ee6b` on the remote host.

## Expected Observable Behavior
- All 43 tracked Lean 4 proof files compile cleanly with Lean `4.24.0` and `-DwarningAsError=true` using only standard axioms (`propext`, `Classical.choice`, `Quot.sound`).
- Both open conjectures in `questions/Open172.lean` type-check as `Prop` with no proofs.
- `check_catalog.py` and `check_lock.py` pass with zero mismatches.
- Paper I PDF, LaTeX source files, figures, and catalog files are complete and match documented counts (158 pages, 145 appendix statements, 43 Lean proof files, 2 open conjectures).
