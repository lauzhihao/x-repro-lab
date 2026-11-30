# 微软开源的AI量化投资研究与回测平台Qlib

- **全局追踪 ID (`run_id`)**: `lab-20261130-164750-981437927812-67ccb3`
- **当前终态**: `completed`（实测结论: `repro_with_gotcha`）
- **原帖链接**: https://x.com/hgg1668/status/2127320981437927812
- **原帖作者**: [@hgg1668](https://x.com/hgg1668)
- **原帖标题/主题**: 微软开源的AI量化投资研究与回测平台Qlib
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-11-30T08:47:19.100Z` -> 结束 `2026-11-30T09:44:09.722Z`（耗时 **56.8 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `microsoft/qlib`（github_repo）
- **提炼验证目标**: Install microsoft/qlib in an isolated Python environment on Ubuntu, execute a minimal sample dataset and LightGBM training/backtesting workflow, and verify that the end-to-end pipeline completes without errors.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.93 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.13 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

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

## 三、执行过程与自愈记录

# `microsoft/qlib` 实操评测执行日志

- **Run ID**: `lab-20261130-164750-981437927812-67ccb3`
- **评测节点与隔离容器**: `ubuntu_rtx5060` 宿主机上的临时非特权 Docker 容器 `xrl-lab-20261130-164750-981437927812-67ccb3`（镜像 `local/claude-tokyo:ubuntu24`，`--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`，非 root 用户 `uid=1000`）。

---

## 1. 容器启动与环境自举（含自愈 #1）

基础镜像内未预装 `git`、`gcc`/`g++`、`ensurepip` 及 `bzip2`，直接执行 `tar -xj` 解压 `micromamba` 失败（exit 2）：

```text
tar (grandchild): bzip2: Cannot exec: No such file or directory
tar: Child died with signal 13
```

**自愈步骤**：改用镜像自带的 Python 3.12 标准库 `tarfile`（`r:bz2`）将 `micromamba` 静态二进制提取至 `/work/bin/micromamba`：

```bash
curl -Ls https://micro.mamba.pm/api/micromamba/linux-64/latest -o /work/bin/mm.tar.bz2 && \
python3 -c 'import tarfile; tf=tarfile.open("/work/bin/mm.tar.bz2", "r:bz2"); m=tf.getmember("bin/micromamba"); m.name="micromamba"; tf.extract(m, "/work/bin")' && \
rm -f /work/bin/mm.tar.bz2 && /work/bin/micromamba --version
```

输出（exit 0）：
```text
2.10.0
```

---

## 2. 验证路径 A：PyPI `pyqlib`（`0.9.7`）开箱安装与实验记录器冒烟测试

按用户最常见方式在全新 Python `3.12.16` 环境 `/work/envs/qlib-pypi` 中安装 PyPI 最新版本 `pyqlib`：

```bash
/work/bin/micromamba create -y -p /work/envs/qlib-pypi -c conda-forge python=3.12 pip
/work/envs/qlib-pypi/bin/pip install pyqlib
```

安装耗时 `574s`（exit 0），解析出的关键包版本：
- `pyqlib 0.9.7`（PyPI 发布于 2025-08-15，未限制 `mlflow` 与 `filelock` 上限）
- `mlflow 3.18.0`、`filelock 4.3.2`、`lightgbm 4.7.0`、`pandas 3.1.1`、`numpy 2.5.5`

随后测试 Qlib 默认本地文件型实验管理器 `MLflowExpManager`：

```bash
/work/envs/qlib-pypi/bin/python -c '
import qlib, mlflow, filelock, lightgbm, pandas, numpy
from qlib.workflow import R
print("versions:", qlib.__version__, mlflow.__version__, filelock.__version__, lightgbm.__version__, pandas.__version__, numpy.__version__)
qlib.init(exp_manager={"class": "MLflowExpManager", "module_path": "qlib.workflow.expm", "kwargs": {"uri": "file:/work/mlruns_pypi", "default_exp_name": "pypi_smoke"}})
with R.start(experiment_name="pypi_smoke"):
    R.log_params(test_param=1)
'
```

实际输出（exit 1）：
```text
versions: 0.9.7 3.18.0 4.3.2 4.7.0 3.1.1 2.5.5
MlflowException: The filesystem tracking backend (e.g., './mlruns') is in maintenance mode and will not receive further updates. Please migrate to a database backend (e.g., 'sqlite:///mlflow.db') to access the latest MLflow features.
```

**结论**：PyPI 现行版本 `pyqlib 0.9.7` 未锁定 `mlflow<3.13`，导致全新安装后使用默认本地 `./mlruns` 文件后端时会直接抛出 `MlflowException` 报错（需降级 `mlflow<3.13`、切换 SQLite 后端，或改从 GitHub 源码构建）。

---

## 3. 验证路径 B：GitHub `microsoft/qlib`（`v0.9.8`）源码编译安装（含自愈 #2）

创建包含编译工具链的隔离环境 `/work/envs/qlib-src`（`python=3.12`、`git 2.56.1`、`gcc_linux-64`/`gxx_linux-64 16.2.0`、`cython 3.3.2`、`numpy 2.5.5`），并浅克隆仓库：

```bash
git clone --depth 1 https://github.com/microsoft/qlib.git /work/qlib
git -C /work/qlib fetch --tags --depth 1
git -C /work/qlib log -1 --oneline
git -C /work/qlib describe --tags --always
```

输出（exit 0）：
```text
5435523 fix(security): constrain config-driven code execution (#2340)
v0.9.8
```

执行标准 `pip install .` 时，`v0.9.8` 的 `pyproject.toml` 已修复依赖上限（`mlflow<3.13`、`filelock>=3.16.0,<3.30`），但默认 PyPI CDN 下载 `pyarrow-23.0.1`（47.6 MB）速率跌至 ~15–20 KB/s，预计耗时超 45 分钟。

**自愈步骤**：终止阻塞的下载任务并切换至高速 PyPI 镜像重新安装：

```bash
micromamba activate /work/envs/qlib-src
cd /work/qlib && pip install -i https://pypi.tuna.tsinghua.edu.cn/simple .
```

安装结果（exit 0，总耗时 `123s`）：
- `pyqlib 0.9.8`、`mlflow 3.12.0`、`filelock 3.29.7`、`lightgbm 4.7.0`、`pandas 2.3.3`、`numpy 2.5.5`、`pyarrow 23.0.1`
- 成功编译 Cython C++ 扩展并安装 `qrun` CLI：
  - `/work/envs/qlib-src/lib/python3.12/site-packages/qlib/data/_libs/expanding.cpython-312-x86_64-linux-gnu.so`（163K）
  - `/work/envs/qlib-src/lib/python3.12/site-packages/qlib/data/_libs/rolling.cpython-312-x86_64-linux-gnu.so`（131K）
  - `/work/envs/qlib-src/bin/qrun`

---

## 4. 数据准备、表达式引擎与 Point-in-Time（PIT）验证

### 4.1 下载 CN 日频数据集与验证表达式计算

```bash
python -m qlib.cli.data qlib_data --target_dir /work/qlib_data/cn_data --region cn --exists_skip True --delete_old False
```

输出（exit 0，总耗时 `12s`）：
- 下载 `qlib_data_cn_1d_latest.zip`（`196,549,189` 字节，约 187.4 MiB），解压 `31,008` 个文件。
- 验证日历与 `D.features` 表达式引擎：

```text
CALENDAR: 4943 1999-11-10 to 2020-09-25
CSI300_COUNT_2017_2020: 452
FEATURES_SHAPE=(42000, 4) WALL_SEC=0.497
```

在 2020-01-01 至 2020-08-01 区间内，对沪深 300 成分股执行 `$close`、`$volume`、`Ref($close, 1)`、`Mean($close, 5)/$close` 四项算子计算，`42,000` 行特征矩阵耗时仅 `0.497s`。

### 4.2 Point-in-Time（PIT）财务数据落盘与查询（含坑点实测）

1. 按默认 `v0` 路径下载 `--file_name qlib_data_pit_1d_latest.zip` 返回 `HTTP 404`（实际需加 `v2/` 前缀）。
2. 下载 `v2/qlib_data_pit_1d_latest.zip` 后，其 `period` 列为 `2007-12-31` 字符串格式，直接运行 `scripts/dump_pit.py` 会抛出 `TypeError: unsupported operand type(s) for //=: 'str' and 'int'`。
3. 改用官方发布的规范化 PIT 包 `v2/qlib_data_pit_normalize_1d_latest.zip`（`period` 为整型 `200704`）后，`scripts/dump_pit.py`（`--interval quarterly`）成功生成 `roewa_q.data` / `roewa_q.index` 与 `yoyni_q.data` / `yoyni_q.index`；通过 `D.features(["SH600519"], ["P($$roewa_q)"], start_time="2019-01-01", end_time="2020-08-01")` 成功查询返回 `(384, 1)` 非空 Point-in-Time 序列（如 `2019-01-02: 0.25522`）。

---

## 5. 端到端量化研究闭环实测（`qrun` + `Alpha158` + `LGBModel` + 回测）

使用官方基准配置 `/work/qlib/examples/benchmarks/LightGBM/workflow_config_lightgbm_Alpha158.yaml`（仅将 `provider_uri` 指向 `/work/qlib_data/cn_data`），在 `/work` 目录下执行 `qrun /work/workflow_lgb_alpha158.yaml`（训练 2008–2014、验证 2015–2016、测试回测 2017-01-01 至 2020-08-01，策略为 `TopkDropoutStrategy` topk=50, n_drop=5）：

```text
QRUN_RC=0 WALL_SEC=62.24 PEAK_RSS_MB=3127.2
```

关键阶段与输出指标（来自 `/work/qrun.log` 与 MLflow Recorder）：
- **数据加载与特征标准化**：`32.383s`（其中 `Loading data Done`: `30.501s`，`DropnaLabel`: `0.120s`，`CSZScoreNorm`: `1.313s`）。
- **LightGBM 训练与预测**：第 18 轮触发 Early Stopping（`train's l2: 0.982182`, `valid's l2: 0.993497`；Recorder 最终记录 `l2.train: 0.964544`, `l2.valid: 0.995054`），测试集预测 `pred.pkl` 形状 `(261300, 1)`。
- **信号分析（`SigAnaRecord`）**：
  - `IC`: `0.046806`
  - `ICIR`: `0.381568`
  - `Rank IC`: `0.049049`
  - `Rank ICIR`: `0.406749`
- **组合回测（`PortAnaRecord`，871 个交易日，回测循环速度约 `175.84 it/s`）**：
  - 基准 `SH000300`：年化收益 `11.36%`（`0.113561`），信息比率 `0.598699`，最大回撤 `-37.05%`（`-0.370479`）
  - **超额收益（不含交易成本）**：年化超额 `12.60%`（`0.126029`），信息比率 `1.428574`，最大回撤 `-7.23%`（`-0.072310`）
  - **超额收益（含交易成本）**：年化超额 `8.07%`（`0.080654`），信息比率 `0.914486`，最大回撤 `-8.61%`（`-0.086083`）

---

## 6. `v0.9.8` 安全策略（`trusted=True`）与模块完整性检查

在 `/work/envs/qlib-src` 中使用同一 MLflow Recorder 验证 `v0.9.8` 新增的反序列化安全限制：

1. **未加 `trusted=True` 加载模型 `params.pkl`**：
   ```text
   BLOCKED_OK: LoadObjectError Restricted loading of artifact 'params.pkl' failed: Forbidden class: qlib.contrib.model.gbdt.LGBModel. Only whitelisted classes are allowed for security reasons.
   ```
2. **显式传入 `trusted=True` 加载 `params.pkl`**：
   ```text
   UnsafeArtifactWarning: Loading a trusted pickle artifact may execute arbitrary code.
   TRUSTED_OK: qlib.contrib.model.gbdt LGBModel
   ```
3. **未加 `trusted=True` 读取纯数据 `pred.pkl`**：
   ```text
   PRED_UNTRUSTED_OK: <class 'pandas.core.frame.DataFrame'> (261300, 1)
   ```
4. **模块生态核对**：
   - `qlib/contrib/model/` 包含 LightGBM、XGBoost、CatBoost、Linear、DoubleEnsemble、TCN 以及 PyTorch LSTM/GRU/ALSTM/Transformer/Localformer/GATs/TabNet/TRA 等 35 个文件项（未安装可选依赖时会自动跳过并提示）。
   - `qlib/rl/` 包含强化学习交易执行环境与训练器模块（`simulator.py`、`order_execution/`、`reward.py`、`trainer/`）。
   - `README.md` 明确将 `RD-Agent`（`https://github.com/microsoft/RD-Agent/`）作为独立配套开源项目集成推荐（`R&D-Agent-Quant`），并非直接打包在 `pyqlib` 单个 Python 包中。

---

## 7. 远端清理

已销毁临时容器 `xrl-lab-20261130-164750-981437927812-67ccb3` 并删除远端临时目录，确认无残留容器或临时文件。

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261130-164750-981437927812-67ccb3/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 微软开源的 AI 量化投研与回测平台，将 Point-in-Time 数据架构、因子工程、机器学习/深度学习/强化学习模型训练与交易策略回测整合为标准化闭环工作流。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 从 GitHub 源码构建 v0.9.8 后，可在 62.24 秒内完整跑通沪深 300 Alpha158 + LightGBM 训练、信号评估与 TopkDropoutStrategy 回测闭环；但需注意 PyPI 现行版本 pyqlib 0.9.7 因未锁定 mlflow<3.13，安装最新版 mlflow 3.18.0 后会在默认本地文件型实验记录器上直接报错，且 v0.9.8 源码版加载持久化模型需显式传入 trusted=True。

### 实测亮点
- 全流程闭环效率高：CN 日频数据集（196.5MB、4943 个交易日）下载解压仅 12s，Alpha158 特征加载+LightGBM 训练+871 交易日组合回测全程 62.24s 完成（峰值内存 3127.2 MB）。
- 表达式引擎与信号指标可完整复现：Cython 扩展（rolling/expanding）加速后，42,000 行 CSI300 特征查询仅需 0.497s；基准实验实测 IC 0.0468、Rank IC 0.0490，含成本年化超额收益 8.07%（IR 0.9145）。
- 工程模块化程度高：YAML 驱动（qrun）与 Python API（D.features / R.start / PortAnaRecord）解耦清晰，内置 30+ 经典与 PyTorch 模型定义及 qlib.rl 强化学习执行框架。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| PyPI pyqlib 0.9.7 安装与默认实验记录器 | pip install pyqlib 开箱可用 | pip 安装耗时 574s（exit 0），但默认 MLflowExpManager 报错退出（exit 1） | pyqlib 0.9.7 拉取 mlflow 3.18.0 与 filelock 4.3.2，最新版 MLflow 禁用默认 ./mlruns 文件后端；GitHub v0.9.8 已限制 mlflow<3.13。 |
| GitHub v0.9.8 源码编译安装 | git clone 后 pip install . 编译安装 | 切换高速镜像后耗时 123s 编译成功（exit 0），生成 rolling/expanding Cython .so | commit 5435523 / tag v0.9.8，匹配 mlflow 3.12.0 与 pandas 2.3.3。 |
| 数据准备与特征/PIT 查询 | Point-in-Time 数据架构与表达式引擎 | CN 数据集下载解压 12s（31,008 文件）；42,000 行表达式查询 0.497s；PIT 查询 P($$roewa_q) 返回 (384, 1) | PIT 需使用 v2/qlib_data_pit_normalize_1d_latest.zip（整型 period）配合 dump_pit.py。 |
| Alpha158 + LightGBM 端到端工作流（qrun） | 数据清洗→特征→模型→回测全链路打通 | 总耗时 62.24s（数据准备 32.38s，回测 871 天 @ 175.84 it/s），峰值 RSS 3127.2 MB | IC=0.0468, ICIR=0.3816, Rank IC=0.0490, Rank ICIR=0.4067；含成本年化超额 8.07%（IR=0.9145, 最大回撤 -8.61%），不含成本年化超额 12.60%（IR=1.4286）。 |
| v0.9.8 安全加载策略（trusted=True） | 重载持久化产物需显式传入 trusted=True | params.pkl 未传 trusted=True 抛出 LoadObjectError；传入后成功加载 LGBModel；pred.pkl 无需 opt-in 可直接读取 | 与 v0.9.8 发布说明及 README 安全变更一致。 |

### 自愈修复记录
- 基础容器镜像缺少 bzip2，直接通过 tar -xj 解压 micromamba 失败（exit 2）: 使用镜像自带 Python 3.12 的 tarfile（r:bz2）模块提取 micromamba 二进制至工作目录 -> 成功自举 micromamba 2.10.0 并创建隔离 Python 3.12 环境
- GitHub 源码编译时默认 PyPI CDN 下载 pyarrow-23.0.1（47.6 MB）限速至 ~15-20 KB/s 导致停滞: 终止阻塞下载并改用高速 PyPI 镜像重新执行 pip install . -> 123s 内完成依赖安装与 Cython 扩展编译（exit 0）
- 按默认前缀下载 qlib_data_pit_1d_latest.zip 返回 404，且未归一化 PIT CSV 在 dump_pit.py 中触发 TypeError: 改用 v2/qlib_data_pit_normalize_1d_latest.zip（整型季度 period）执行 dump_pit.py -> 成功生成 PIT 索引与数据文件，并验证 P($$roewa_q) 查询返回 384 条有效记录

### 上手提醒 / 踩坑点
- PyPI 最新版仍停留在 0.9.7（未锁定 mlflow<3.13），直接 pip install pyqlib 后运行默认文件存储 MLflow 工作流会报 MlflowException，建议从 GitHub 源码/v0.9.8 安装或手动降级 mlflow<3.13。
- 官方示例数据 CLI 默认仍指向 Yahoo Finance 历史归档（CN 数据止于 2020-09-25），且未归一化字段的 PIT 原始压缩包会导致 dump_pit.py 报错，需使用 normalize 版本压缩包。
- v0.9.8 源码版加载保存的模型 pickle（params.pkl）默认拦截，必须核验来源并显式传入 trusted=True。
- RD-Agent 是微软关联的独立开源仓库（microsoft/RD-Agent），并非内置于 pyqlib 单包中，需单独部署衔接。

### 拟引用推文草稿
> 微软开源的 Qlib 真是量化人的救星，从数据、因子到训练回测一套搞定，省得自己东拼西凑对齐各种库。跑沪深 300 全程只要 62 秒，试错迭代特快；但别直接 pip 装 0.9.7，它会拉新版 mlflow 报错，记得用 GitHub v0.9.8 源码装。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/8
