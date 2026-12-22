# Theory and Lean 4 proofs on JEPA predictive representations

- **Run ID (`run_id`)**: `lab-20261223-014040-307667521803-95ee6b`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/SteinsCTH/status/2135233307667521803
- **Author**: [@SteinsCTH](https://x.com/SteinsCTH)
- **Topic**: Theory and Lean 4 proofs on JEPA predictive representations
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-22T17:39:58.009Z` -> Finished `2026-12-22T18:31:01.181Z` (**51.1 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `jsmy-CTH/predictive-representations` (github_repo)
- **Verification Goal**: Clone jsmy-CTH/predictive-representations, follow VERIFY.md to type-check and verify the Lean 4 proofs (including proofs/PaperI/Shared/Own169.lean), and confirm the Paper I PDF, LaTeX source files, and documentation are present and complete.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.97 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.90 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.08 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.06 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.09 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.02 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

# Execution Log: `jsmy-CTH/predictive-representations`

- **Run ID**: `lab-20261223-014040-307667521803-95ee6b`
- **Node**: `ubuntu_rtx5060` (16 vCPU, 31 GiB RAM, 128 GiB free disk)
- **Container**: Disposable `local/claude-tokyo:ubuntu24` (`--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, mounted `/tmp/xrl-lab-20261223-014040-307667521803-95ee6b:/work`)
- **Commit tested**: `f194db5e445718a02d89e164c0434bbf58a406f0` (`f194db5`, `2026-12-22 [REDACTED_IP] +0800`)

## 1. Environment Bootstrap & Repository Clone

The `local/claude-tokyo:ubuntu24` container includes Python 3.12.3, `curl` 8.5.0, `tar`, `gzip`, `dpkg-deb`, and `apt-get`, but omits `git`, `zstd`, and `xz`. We downloaded and extracted user-space Debian packages into `/work/.local`, installed `elan`, and cloned the repository.

```sh
apt-get "${APT_OPTS[@]}" update -qq
(cd /tmp/debs && apt-get "${APT_OPTS[@]}" download git git-man liberror-perl libcurl3t64-gnutls zstd xz-utils)
for d in /tmp/debs/*.deb; do dpkg-deb -x "$d" /work/.local; done
/work/.local/usr/bin/git --version
/work/.local/usr/bin/zstd --version
/work/.local/usr/bin/xz --version | head -n 1
```

Output (exit 0):
```
Initial missing libs: none
git version 2.43.0
*** Zstandard CLI (64-bit) v1.5.5, by Yann Collet ***
xz (XZ Utils) 5.4.5
```

### Self-healing 1: `elan` installer download reset
The first `elan-init.sh` invocation hit a transient `curl: (56) Failure when receiving data from the peer` fetching the `elan` archive. Retrying with HTTP/1.1 and retry flags succeeded in 2m27s:

```sh
curl -fSL --http1.1 --retry 5 --retry-all-errors --retry-delay 2 --connect-timeout 15 --max-time 180 \
  -o "$ELAN_TAR" https://github.com/leanprover/elan/releases/latest/download/elan-x86_64-unknown-linux-gnu.tar.gz
tar -xzf "$ELAN_TAR" -C /tmp/elan-dl
/tmp/elan-dl/elan-init -y --default-toolchain none --no-modify-path
/work/.elan/bin/elan --version
```

Output (exit 0):
```
elan 4.5.0 (36ddaff58 2026-11-30)
```

### Clone repository

```sh
git clone https://github.com/jsmy-CTH/predictive-representations.git /work/repo
git -C /work/repo log -1 --format="%H %ci %s"
du -sh /work/repo
```

Output (exit 0, `clone_seconds=2`):
```
f194db5e445718a02d89e164c0434bbf58a406f0 2026-12-22 [REDACTED_IP] +0800 Explain the JEPA reversal and the research series in both READMEs
f194db5
6.4M	/work/repo
```

## 2. Artifact Inspection & Python Checks

```sh
echo "which python: $(command -v python || echo MISSING)"
echo "which python3: $(command -v python3 || echo MISSING) ($(python3 --version))"
find proofs -name "*.lean" | wc -l
find proofs/PaperI/FixedTarget -name "*.lean" | wc -l
find proofs/PaperI/Shared -name "*.lean" | wc -l
find proofs/PaperI -maxdepth 1 -name "*.lean" | wc -l
find questions -name "*.lean" | sort
```

Output (exit 0):
```
which python: MISSING
which python3: /usr/bin/python3 (Python 3.12.3)
Total .lean under proofs/: 43
FixedTarget .lean: 8
Shared .lean: 34
Top-level proofs/PaperI/*.lean: 1
Questions .lean: questions/Open172.lean
```

Forbidden-keyword scan across all 43 files under `proofs/` using Python regex `\b(sorry|admit|axiom|unsafe|native_decide|partial)\b`:
```
hits=0
```

Paper I artifacts, figures, and catalog counts:
```
papers/I/LEAN.html                359K
papers/I/PROOFS.md                5.3K
papers/I/README.md                5.3K
papers/I/STATEMENTS.md             24K
papers/I/discussion-preview.pdf   206K
papers/I/paper.pdf                1.5M
papers/I/paper.tex                4.1K
papers/I/references.bib            11K
papers/I/theory.pdf               303K

figures/: series.svg, series.zh.svg, targets.svg, targets.zh.svg, width.svg, width.zh.svg

catalog/appendices.tsv:     49 data rows
catalog/claims.tsv:        207 data rows
catalog/papers.tsv:          1 data rows
catalog/questions.tsv:      10 data rows
catalog/results.tsv:         4 data rows
catalog/shared-axioms.tsv: 223 data rows
catalog/shared.tsv:        119 data rows
catalog/statements.tsv:    145 data rows
```

PDF metadata check via `pdfinfo` (streamed over SSH to local `pdfinfo`):
```
=== papers/I/paper.pdf ===
Title:           What Does a Predictive Objective Select? Why JEPA Alone May Not Be Enough for General-Purpose World Models
Author:          Tianhao (Steins) Chen 陈添豪
Pages:           158
Page size:       595.276 x 841.89 pts (A4)
PDF version:     1.5

=== papers/I/theory.pdf ===
Pages:           8

=== papers/I/discussion-preview.pdf ===
Pages:           2
```

Python integrity scripts (run with `python3` since `python` is absent on Ubuntu 24.04):
```sh
python3 tools/check_catalog.py
python3 tools/check_lock.py
```

Output (exit 0):
```
1 paper record(s) and 4 claim record(s) checked. File checks only.
43 Lean sources match leanprover/lean4:v4.24.0
```

## 3. Lean 4.24.0 Toolchain, Dependency Setup & Mathlib Cache

```sh
lean --version
```

Output (exit 0, `lean_install_seconds=128`):
```
Lean (version 4.24.0, x86_64-unknown-linux-gnu, commit 797c613eb9b6d4ec95db23e3e00af9ac6657f24b, Release)
```

### Self-healing 2: `lake update` timeouts on flaky GitHub connectivity
Initial `lake update` cloned `mathlib4` and checked out the pinned commit `f897ebcf72cd16f89ab4577d0c826cd14afaafc7`, then failed when cloning `plausible` (`error: external command 'git' exited with code 128`). A second `lake update` and a third run with `lake -v update` and a retrying `git` wrapper showed that because no `lake-manifest.json` is committed in the repository, `lake update` re-ran `git fetch --tags --force origin` on `mathlib4` and hit repeated GitHub transfer timeouts (`curl 28 Operation too slow`).

Fix applied:
1. Generated `lake-manifest.json` (v1.1.0) from the pinned `mathlib` revision and `.lake/packages/mathlib/lake-manifest.json` (9 packages total).
2. Shallow-fetched (`git fetch --depth 1 --no-tags origin <rev>`) the 8 remaining pinned dependencies into `.lake/packages/` using the retrying `git` wrapper (`deps_fetch_seconds=807`), verifying every `HEAD` commit matched the pin.

Output (exit 0):
```
[ok-existing] mathlib @ f897ebcf72cd
[fetched] plausible @ dfd06ebfe8d0
[fetched] LeanSearchClient @ 99657ad92e23
[fetched] importGraph @ d768126816be
[fetched] proofwidgets @ 556caed0eadb
[fetched] aesop @ 725ac8cd67ac
[fetched] Qq @ dea6a3361fa3
[fetched] batteries @ 8da40b72fece
[fetched] Cli @ 91c18fa62838
```

### Self-healing 3: `proofwidgets:release` failed due to missing `v0.0.74` tag
`lake exe cache get` built `cache:exe` and downloaded `leantar 0.1.15`, then failed on `Fetching ProofWidgets cloud release...` because our `--no-tags` shallow fetch omitted the `v0.0.74` tag that Lake uses to resolve the release tarball URL.

Fix applied:
```sh
git -C .lake/packages/proofwidgets tag -f v0.0.74
lake -v build proofwidgets:release
lake exe cache get
du -sh .lake
lake env python3 tools/check_lock.py .lake/packages/mathlib
```

Output (exit 0):
```
v0.0.74
(Optional) Fetched proofwidgets:optRelease (19s)
Downloaded: 7335 file(s) [attempted 7335/7335 = 100%, 47 KB/s]
Decompressing 7335 file(s)
Unpacked in 5380 ms
Completed successfully!
cache_get_seconds=62 cache_ok=1
6.2G	.lake
43 Lean sources match leanprover/lean4:v4.24.0
Mathlib git HEAD matches the pin
8 dependency revisions match the Mathlib manifest
```

## 4. Full Lean 4 Proof Verification (`VERIFY.md` Commands)

All five official verification commands ran inside the disposable container with Lean `4.24.0` and `-DwarningAsError=true`.

### 4.1 `lake env python3 tools/check_fixed.py`
Exit code: `0` | Duration: `30s`
```
RiskA 13
DenseA 3
DecodeA 6
LimitA 3
SquareA 1
FixedTarget 6
verified 32
fixed_unique_axioms= ['Classical.choice', 'Quot.sound', 'propext']
```

### 4.2 `lake env python3 tools/check_fixed.py --four-cells`
Exit code: `0` | Duration: `6s`
```
AnglesI 2
FourCells 2
verified 4
DirectionI.columns	Classical.choice Quot.sound propext
DirectionI.path	Classical.choice Quot.sound propext
PredictiveGeometry.FourCells.loss	Classical.choice Quot.sound propext
PredictiveGeometry.FourCells.reversal	Classical.choice Quot.sound propext
```

### 4.3 `lake env python3 tools/check_shared.py`
Exit code: `0` | Duration: `159s`
```
34 files, 223 named axiom reports
shared_modules=34 shared_unique_decls=223 shared_unique_axioms=['Classical.choice', 'Quot.sound', 'propext']
  Own169: {'Ia6.bothCross': ['Classical.choice', 'Quot.sound', 'propext'], 'Ia6.bothFit': ['Classical.choice', 'Quot.sound', 'propext'], 'Ia6.ownTargetDominance': ['Classical.choice', 'Quot.sound', 'propext']}
  Interval165: {'Ia6.fixedFit': ['Classical.choice', 'Quot.sound', 'propext'], 'Ia6.fixedRisks': ['Classical.choice', 'Quot.sound', 'propext'], 'Ia6.intervalDominance': ['Classical.choice', 'Quot.sound', 'propext'], 'Ia6.rotatedCross': ['Classical.choice', 'Quot.sound', 'propext']}
  Growth170: {'Growing170.orthogonalRisk': ['Classical.choice', 'Quot.sound', 'propext'], 'Growing170.sharedMinimum': ['Classical.choice', 'Quot.sound', 'propext']}
  Final6: {'Ia6.full': ['Classical.choice', 'Quot.sound', 'propext'], 'Ia6.orbit_iff': ['Classical.choice', 'Quot.sound', 'propext']}
```

Excerpt from `Own169.log`:
```
lean -j2 -DwarningAsError=true -R /work/repo/proofs/PaperI/Shared -o /tmp/shared-ey6oze_w/Own169.olean /work/repo/proofs/PaperI/Shared/Own169.lean
'Ia6.bothCross' depends on axioms: [propext, Classical.choice, Quot.sound]
'Ia6.bothFit' depends on axioms: [propext, Classical.choice, Quot.sound]
'Ia6.ownTargetDominance' depends on axioms: [propext, Classical.choice, Quot.sound]
exit=0
```

### 4.4 `lake env lean -DwarningAsError=true proofs/PaperI/PlanScores.lean`
Exit code: `0` | Duration: `2s`
```
'PredictiveGeometry.PaperI.shift' depends on axioms: [propext, Classical.choice, Quot.sound]
'PredictiveGeometry.PaperI.regret' depends on axioms: [propext, Classical.choice, Quot.sound]
'PredictiveGeometry.PaperI.strictChoice' depends on axioms: [propext, Classical.choice, Quot.sound]
'PredictiveGeometry.PaperI.tieBoundary' depends on axioms: [propext, Classical.choice, Quot.sound]
'PredictiveGeometry.PaperI.opposed' depends on axioms: [propext, Classical.choice, Quot.sound]
'PredictiveGeometry.PaperI.transfer' depends on axioms: [propext, Classical.choice, Quot.sound]
```

### 4.5 `lake env lean -DwarningAsError=true questions/Open172.lean`
Exit code: `0` | Duration: `2s`
```
Open172.CompressionGap : Prop
Open172.JointPrice : Prop
'Open172.CompressionGap' depends on axioms: [propext, Classical.choice, Quot.sound]
'Open172.JointPrice' depends on axioms: [propext, Classical.choice, Quot.sound]
```

**Totals verified across `proofs/`**: `6 + 2 + 34 + 1 = 43` Lean proof files and `32 + 4 + 223 + 6 = 265` audited declarations, all depending solely on `[propext, Classical.choice, Quot.sound]` with zero warnings.

## 5. Cleanup

Confirmed zero containers remain with `--filter label=xrl.run_id=lab-20261223-014040-307667521803-95ee6b` and removed `/tmp/xrl-lab-20261223-014040-307667521803-95ee6b` on the remote host (`cleanup_done=1`).

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261223-014040-307667521803-95ee6b/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Publishes Paper I (158 pages) on theoretical limitations of JEPA predictive objectives for world models alongside catalog indices, Python integrity checkers, 43 Lean 4.24.0 proof files, and 2 formalized open conjectures.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Cloned jsmy-CTH/predictive-representations (commit f194db5) inside an isolated Ubuntu 24.04 container, verified all Paper I PDF/LaTeX/figure/catalog artifacts and Python checks, installed Lean 4.24.0 with 7,335 cached Mathlib files (6.2 GB), and compiled all 43 proof files plus questions/Open172.lean under -DwarningAsError=true. Every single verification suite exited 0, confirming 265 audited declarations across the 43 proof files depend only on the standard Lean axioms (propext, Classical.choice, Quot.sound) with zero sorry/admit/axiom/unsafe/native_decide hits.

### Highlights
- All 43 tracked Lean 4.24.0 proof files (including Own169.lean, Interval165.lean, Growth170.lean, FixedTarget, FourCells, and PlanScores) compiled cleanly under -DwarningAsError=true in 197s total (30s FixedTarget, 6s FourCells, 159s Shared, 2s PlanScores).
- Independent regex scan found 0 occurrences of sorry, admit, axiom, unsafe, native_decide, or partial across proofs/, and all 265 audited declarations plus the 2 open conjectures use only propext, Classical.choice, and Quot.sound.
- Catalog and hash lock verification (check_catalog.py and check_lock.py against pinned Mathlib commit f897ebcf72cd16f89ab4577d0c826cd14afaafc7 and all 8 dependency revisions) passed with exact matches; Mathlib cache (7,335 files) downloaded in 62s and unpacked in 5.4s.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Paper I PDF pages | 158 | 158 | Verified via pdfinfo on papers/I/paper.pdf (plus theory.pdf: 8 pages, discussion-preview.pdf: 2 pages) |
| Appendix statements in catalog | 145 | 145 | Data rows in catalog/statements.tsv (excluding header); 49 entries in catalog/appendices.tsv |
| Tracked Lean 4 proof files | 43 | 43 | 8 FixedTarget + 34 Shared + 1 PlanScores.lean; all matched SHA-256 hashes in lean-dependencies.json |
| Open mathematical conjectures | 2 | 2 | Open172.CompressionGap and Open172.JointPrice type-checked as Prop in 2s with no proofs |
| Shared-code axiom reports | 223 declarations across 34 files | 223 declarations across 34 files | check_shared.py passed in 159s (exit 0); includes Own169.lean (3 reports), Interval165.lean (4), Growth170.lean (2), Final6.lean (2) |
| FixedTarget + FourCells + PlanScores axiom reports | 6 PlanScores reports; FixedTarget & FourCells verified | 42 reports (32 FixedTarget + 4 FourCells + 6 PlanScores) | 30s + 6s + 2s under -DwarningAsError=true; standard axioms only (265 total across all 43 proof files) |
| Repository clone & size | N/A | 2s clone, 6.4 MB repo (6.2 GB .lake with Mathlib cache) | Commit f194db5e445718a02d89e164c0434bbf58a406f0 |
| Mathlib cache download & unpack | N/A (fresh workflow noted untested in VERIFY.md) | 7,335 files in 62s (unpacked in 5,380 ms) | Lean 4.24.0 toolchain installed in 128s; ProofWidgets cloud release fetched in 19s |

### Self-Healing Fixes
- Base disposable container image local/claude-tokyo:ubuntu24 lacked git, zstd, and xz.: Configured unprivileged apt-get directories under /tmp/apt, downloaded git/git-man/liberror-perl/libcurl3t64-gnutls/zstd/xz-utils .deb packages, and extracted them into /work/.local via dpkg-deb -x. -> User-space git 2.43.0, zstd 1.5.5, and xz 5.4.5 worked cleanly with zero missing shared libraries.
- Initial elan installer download failed with curl (56) peer reset from GitHub.: Downloaded the elan release tarball directly with curl --http1.1 --retry 5 --retry-all-errors --retry-delay 2 and ran elan-init locally. -> elan 4.5.0 installed cleanly in 2m27s.
- lake update repeatedly exited 128 due to intermittent GitHub TCP stalls while re-fetching mathlib4 tags (no lake-manifest.json committed).: Added a retrying git wrapper for clone/fetch/ls-remote, materialized lake-manifest.json (v1.1.0) from the already-cloned mathlib4 manifest, and shallow-fetched (--depth 1 --no-tags) the 8 remaining pinned dependencies. -> All 9 packages verified at their exact pinned commit SHAs.
- lake exe cache get failed fetching ProofWidgets cloud release because the --no-tags shallow fetch omitted tag v0.0.74.: Added git tag -f v0.0.74 on .lake/packages/proofwidgets (already at pinned commit 556caed0eadb7901e068131d1be208dd907d07a2), ran lake -v build proofwidgets:release, then re-ran lake exe cache get. -> ProofWidgets release fetched in 19s, all 7,335 Mathlib cache files downloaded in 62s, and check_lock.py passed.

### Setup Caveats & Gotchas
- VERIFY.md examples invoke `python`, which is missing on stock Ubuntu 24.04; use `python3` (3.12.3 works cleanly).
- No `lake-manifest.json` is committed in the repo, so re-running `lake update` after a partial clone repeatedly triggers `git fetch --tags --force origin` on mathlib4, which easily times out on flaky GitHub connections.
- VERIFY.md explicitly notes this public repository is a selected formalization subset (43 files covering core lemmas, own-target reversal, interval dominance, growth theorem core, four-cell arithmetic, and single-decision scoring); full Gaussian model reductions and probability constructions remain in the written proofs, and LaTeX rebuild requires CJKutf8/Arphic gbsn fonts.
- No software license has been assigned in the repository yet (explicitly noted in VERIFY.md as a working paper).

### Quote Tweet Draft
> For researchers probing JEPA's limits for world models, this repo pairs a 158-page paper with 43 Lean 4.24.0 proof files compiling in 197s. Expect a 6.2 GB Mathlib cache and use python3 on Ubuntu.
> 
> Full hands-on test log & gotchas in the reply below.
