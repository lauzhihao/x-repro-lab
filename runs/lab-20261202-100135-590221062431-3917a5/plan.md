# Evaluation Plan: `brycewang-stanford/Auto-Empirical-Research-Skills`

## Target & Environment
- **Repository**: `https://github.com/brycewang-stanford/Auto-Empirical-Research-Skills`
- **Node / Sandbox**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), running inside an ephemeral, unprivileged Docker container (`local/claude-tokyo:ubuntu24`) with `--rm`, `--label xrl.run_id=lab-20261202-100135-590221062431-3917a5`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, and workspace mount `/tmp/xrl-lab-20261202-100135-590221062431-3917a5:/work`.
- **User-space Toolchain**: Since `local/claude-tokyo:ubuntu24` lacks `git`, `make`, `pip3`, and `ensurepip`, bootstrap a self-contained user-space environment in `/work/.tools` via `micromamba` (`git`, `make`, `python=3.12`, `pip`, `setuptools`).

## Verification Steps
1. **Container & Toolchain Setup**: Start the disposable container and install `git`, `make`, `python=3.12`, `pip`, `setuptools` into `/work/.tools/env`.
2. **Clone & Inventory Audit**: Clone the repository, record disk size and commit metadata, and verify actual counts in `skills/`, `catalog/skills.json`, `benchmark/`, and `eval-harness/` against both README claims and the social post claims.
3. **Stdlib Newcomer Flow**: Run `make quickstart` and `make doctor` inside the fresh checkout.
4. **CLI Installation & Scoring Loop (`aers-score`)**:
   - Install editable package via `pip install -e .` and verify `aers-score where`.
   - Run `aers-score tasks`, `aers-score describe rdd-recovery`, `aers-score describe lalonde-recovery`.
   - Test blank run (`aers-score init`, `aers-score grade` with and without `--strict`).
   - Test grading against the committed reference candidates and run a trap-detection negative test (substituting naive biased estimates) to confirm the grader catches traps.
5. **Built-in Rigor & Verification Gates**:
   - Run `make python-compat`, `make test`, `make eval-harness`, `make eval-smoke`, `make benchmark-lint`, `make benchmark`.
   - Test `make validate` out-of-the-box (recording missing submodule/scientific-stack diagnostics), then initialize `skills/69-Paper-WorkFlow` submodule and install `requirements.txt` to test full `make validate` end-to-end.
6. **Cleanup & Artifact Generation**: Remove the remote container and `/tmp/xrl-lab-20261202-100135-590221062431-3917a5` directory; write `execution.md` and `result.json`.

## Expected Observable Behavior
- Stdlib-only commands (`make quickstart`, `aers-score`, `make test`, `make eval-harness`, `make benchmark`) should run without external API keys, paid software, or third-party dependencies.
- `aers-score` should install cleanly in editable mode, score reference candidates at 100%, and fail `--strict` on unfilled or trapped naive estimates.
- `make validate` out-of-the-box should report missing `skills/69-Paper-WorkFlow` submodule / scientific stack (`requirements.txt`), and pass once initialized and installed.
