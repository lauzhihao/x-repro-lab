# Hands-On Verification Plan: `microsoft/qlib`

- **Run ID**: `lab-20261130-164750-981437927812-67ccb3`
- **Target Repository**: `https://github.com/microsoft/qlib`
- **Execution Node & Sandbox**:
  - Remote Linux host (`ubuntu_rtx5060`), inside a disposable Docker container `xrl-lab-20261130-164750-981437927812-67ccb3` based on `local/claude-tokyo:ubuntu24` (`--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`).
  - Non-root `micromamba` binary bootstrapped into `/work/bin/micromamba` to create isolated Python 3.12 environments (matching Qlib's Conda recommendation without root/apt).

## Test Matrix & Steps

1. **PyPI `pyqlib` (`0.9.7`) Clean Install & Recorder Smoke Check**:
   - Create isolated Python 3.12 environment `/work/envs/qlib-pypi`, run `pip install pyqlib`.
   - Record resolved dependency versions (`mlflow`, `filelock`, `lightgbm`, `pandas`, `numpy`) and run an MLflow experiment recorder smoke test to check out-of-the-box compatibility.
2. **GitHub `microsoft/qlib` (`main` / `v0.9.8`) Source Build**:
   - Create isolated Python 3.12 environment `/work/envs/qlib-src` with `git`, `gcc_linux-64`, `gxx_linux-64`, `cython`, and `numpy`.
   - Shallow-clone `https://github.com/microsoft/qlib.git` into `/work/qlib`, run `pip install .`, and verify compiled Cython extensions (`_libs/rolling*.so`, `_libs/expanding*.so`) and `qrun` CLI.
3. **Data Preparation & Point-in-Time / Feature Engine Check**:
   - Download Chinese daily dataset (`qlib_data_cn_1d_latest.zip`) via `python -m qlib.cli.data qlib_data` and PIT sample dataset (`qlib_data_pit_1d_latest.zip`).
   - Verify calendar range, CSI300 universe, expression engine (`$close`, `$volume`, `Ref`, `Mean`), and PIT query support.
4. **End-to-End Quantitative Workflow (`qrun`)**:
   - Execute `examples/benchmarks/LightGBM/workflow_config_lightgbm_Alpha158.yaml` (`Alpha158` + `LGBModel` + `SignalRecord` + `SigAnaRecord` + `PortAnaRecord` with `TopkDropoutStrategy` over 2017-01-01 to 2020-08-01).
   - Record wall-clock runtime, peak memory, IC/ICIR/Rank IC/Rank ICIR, and annualized excess return / information ratio / max drawdown (with & without cost).
5. **Security Hardening (`trusted=True`) & Modularity Check**:
   - Verify `v0.9.8` restricted artifact loading on saved `params.pkl` (blocked without `trusted=True`, succeeds with `trusted=True`) and check `pred.pkl` behavior.
   - Inspect built-in model zoo (`qlib/contrib/model/`), RL modules (`qlib/rl/`), and confirm `RD-Agent` companion status in `README.md`.
6. **Cleanup & Output Generation**:
   - Remove remote container and temporary `/tmp/xrl-lab-20261130-164750-981437927812-67ccb3` directory.
   - Write `execution.md` and `result.json` under `/tmp/xrl-lab-20261130-164750-981437927812-67ccb3/out/`.

## Expected Observable Behavior
- Real timing, memory, installation behavior (including any PyPI vs source dependency differences), dataset extraction stats, signal metrics (IC / Rank IC), portfolio backtest numbers, and `trusted=True` behavior captured directly from command outputs.
