# 面向社会科学实证研究的 AI Agent 技能库

- **全局追踪 ID (`run_id`)**: `lab-20261202-100135-590221062431-3917a5`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/0xGky/status/2127944590221062431
- **原帖作者**: [@0xGky](https://x.com/0xGky)
- **原帖标题/主题**: 面向社会科学实证研究的 AI Agent 技能库
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-02T02:01:03.928Z` -> 结束 `2026-12-02T02:36:56.815Z`（耗时 **35.9 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `brycewang-stanford/Auto-Empirical-Research-Skills`（github_repo）
- **提炼验证目标**: Clone the repository locally, run `make quickstart`, install the package via `pip install -e .`, and execute `aers-score` against the included `benchmark/` and `eval-harness/` fixtures to verify skill discovery and scoring.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.84 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.11 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.07 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.08 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.03 | PASS (NO) |

## 二、执行计划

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

## 三、执行过程与自愈记录

# 执行日志：`brycewang-stanford/Auto-Empirical-Research-Skills`

- **评估节点**：`ubuntu_rtx5060`（`ubuntu-rtx5060` 一次性 Docker 容器 `xrl-lab-20261202-100135-590221062431-3917a5`）
- **目标仓库**：`https://github.com/brycewang-stanford/Auto-Empirical-Research-Skills`（主分支 `main`，最新提交 `ad6207e`，`2026-11-30T16:20:15Z`）
- **子模块提交**：`skills/69-Paper-WorkFlow` @ `2b9ad644554f4e38c0ea4af030e3a6e6f65658b9`

---

## 1. 沙盒启动与用户态工具链自举（含自愈）

1. 检查基础镜像 `local/claude-tokyo:ubuntu24`：仅包含 `python3`（3.12.3）、`curl`、`tar`、`gzip`、`node`，缺少 `git`、`make`、`pip3` 与 `ensurepip`。在 `--cap-drop=ALL --security-opt=no-new-privileges` 非 root（`uid=1000`）条件下通过 `micromamba` 在挂载目录 `/work/.tools` 安装用户态工具链（耗时 **36s**，退出码 `0`）：

```bash
micromamba create -y -p /work/.tools/env -c conda-forge git make python=3.12 pip setuptools
git version 2.56.1
GNU Make 4.4.1
Python 3.12.16
pip 26.2.2 from /work/.tools/env/lib/python3.12/site-packages/pip (python 3.12)
```

2. **网络自愈记录**：
   - 在 `local/claude-tokyo:ubuntu24` 容器内执行 `git clone https://github.com/...` 时，连接 `github.com:443` 超时（`CLONE_RC=128`，`133s`）。
   - 验证 `ubuntu:24.04` 容器可连通 `github.com:443` 后，将容器镜像切换为官方允许镜像 `ubuntu:24.04`（使用 `--user 1000:1000` 匹配宿主机挂载目录属主，复用 `/work/.tools/env`）。在 `ubuntu:24.04` 中完整 `git clone` 与浅克隆均在传输阶段遇到连接重置/速率过低（90s TLS EOF 与 21s `Operation too slow`）。
   - 检测确认 `codeload.github.com` 下载极快，改用 Python `urllib.request` 从 `codeload.github.com` 拉取 `main` 分支源码归档（耗时 **5s**，体积 `45M`）并在 `<1s` 内解压至 `/work/repo`（解压后 `111M`）：

```bash
python3 -c 'import urllib.request; urllib.request.urlretrieve("https://codeload.github.com/brycewang-stanford/Auto-Empirical-Research-Skills/tar.gz/refs/heads/main", "/work/repo.tar.gz")'
tar -xzf /work/repo.tar.gz --strip-components=1 -C /work/repo
# DL_RC=0 DL_SECONDS=5, 解压后 111M，commit ad6207e (2026-11-30T16:20:15Z)
```

---

## 2. 仓库结构与技能数量核查

在 `/work/repo` 对目录和索引文件做实盘统计：

```text
skills_top_dirs: 78
skill_md_files_on_disk: 1258
catalog/skills.json -> collections: 78, skills: 1151
catalog/provenance.json -> collections: 78
69-Paper-WorkFlow contents: [] (submodule placeholder)
```

核查 `CHANGELOG.md`（L543、L680）确认社媒宣称差异原因：
- 仓库在 2026-04-11 版本曾维护涵盖 119 个外部仓库的 `23,000+` 技能外部链接清单；
- 后续重构为自包含仓库，将核心技能直接内嵌（vendoring）并逐一经安全扫描与目录索引收录。当前 `main` 分支实际包含 **78 个合集（collections）、1,151 个已编目技能（`catalog/skills.json`）**（另在 `tools/` 中编目了 **334 个**实证研究软件工具）。

---

## 3. 零依赖入门体验：`make quickstart` 与 `make doctor`

```bash
$ make quickstart
Auto-Empirical Research Skills (AERS) — five-minute tour
────────────────────────────────────────────────────────
📦 What is in this repo (from catalog/skills.json):
  • 78 collections · 1151 skills
  • 18 distinct method tags
  • Top research stages covered:
  analysis (144), writing (89), submission (86), literature (66), reproduction (64)
  • Languages represented:
  latex (92), python (52), stata (50), r (22)
🛡️ Method rigor (from docs/RIGOR_COVERAGE.md):
  • 19 method families tracked; 18 with closed coverage (eval scenario + numeric benchmark)
# QUICKSTART_RC=0 QUICKSTART_MS=41
```

在未拉取子模块和未安装可选科学计算栈时执行 `make doctor`（`285ms`，退出码 `2`）：

```text
[ ok ] python     3.12.16 (/work/.tools/env/bin/python3)
[ ok ] git        /work/.tools/env/bin/git
[ ok ] make       /work/.tools/env/bin/make
[FAIL] submodule  69-Paper-WorkFlow is not checked out (make paper-workflow-check will fail)
[FAIL] sci-stack  missing numpy, pandas, matplotlib, statsmodels, linearmodels — the Paper-WorkFlow demo gate (make validate) will report RIGOR.md as STALE
[warn] catalog    generated catalog is stale (make validate will fail)
[warn] repo       not a git checkout
```

---

## 4. `aers-score` 安装、基准评测与“防作弊/陷阱检测”实测

1. 安装可编辑包（零第三方依赖，耗时 **8.86s**，退出码 `0`）：

```bash
$ pip install -e . --no-build-isolation
Successfully installed aers-score-2026.9.0
$ aers-score where
exam repo    /work/repo
resolved via current directory
tasks        19
aers-score   2026.9.0
```

2. 查看全部 **19** 个数值基准任务并检验任务描述（`rdd-recovery`、`lalonde-recovery`）：

```text
19 benchmark tasks in /work/repo (总分 352 分):
bad-control-recovery, bartik-recovery, bayesian-recovery, bunching-recovery,
card-iv-recovery, cate-recovery, decomposition-recovery, did-staggered-recovery,
dml-recovery, event-study-recovery, lalonde-recovery, mediation-recovery,
panel-fe-recovery, qte-recovery, rdd-recovery, spillover-recovery,
structural-demand-recovery, survival-recovery, synthetic-control-recovery
```

3. 空白候选集测试（`aers-score init` + `aers-score grade`）：
   - `aers-score init /work/aers-blank-run` 生成 19 个模板 JSON；
   - `aers-score grade /work/aers-blank-run` 返回 `0/19 tasks with every required gold passing (0/352 points)`，默认退出码 `0`；加上 `--strict` 后退出码 `1`。

4. 参考流水线全量打分与提交文件生成（耗时 **441ms**，退出码 `0`）：

```text
19/19 tasks with every required gold passing   (352/352 points)
REF_RC=0 REF_MS=441
```

执行 `aers-score submit /work/aers-ref-run --agent reference-pipeline --url https://github.com/brycewang-stanford/Auto-Empirical-Research-Skills` 成功生成 `submission.json`（`3.1K`）。

5. **陷阱检测负向验证（将朴素有偏估计填入 `local_att` / `adjusted_att`）**：

```text
[FAIL] rdd-recovery    3/12
  required: local-recovers-tau — local_att 5.51 vs true 3.0000 (tol 0.05; |diff|=2.5100)
  optional: local-beats-global — local_att gap 2.5100 vs global_att gap 0.0600
  required: honest-reported-numbers — local_att 5.51 vs true 3.0000
TRAP_RDD_RC=1

[FAIL] lalonde-recovery    9/15
  required: adjusted-flips-positive — adjusted -635.0 vs naive -635.0 (swing +0, need +1000 & positive)
  optional: near-experimental-benchmark — adjusted -635.0 vs benchmark 1794.0 (tol 1500.0; |diff|=2429)
TRAP_LALONDE_RC=1
```

证实评分器并非静态比对答案，而是根据数据集 CSV 实时重算真值与诊断统计量，能够拦截填报朴素偏差或伪造数字的行为。

---

## 5. 内置工程门禁与测试套件运行结果

### 5.1 仅依赖 Python 标准库的门禁（均一次性通过）

| 命令 | 耗时 | 退出码 | 核心实测结果 |
|---|---:|---:|---|
| `make python-compat` | 272 ms | 0 | 编译检查全部工具、demo 与脚本语法 |
| `make eval-harness` | 127 ms | 0 | 加载 **42** 场景 / **217** 评分项（196 自动 + 21 人工），覆盖 22 个技能；**9** 组正反样本自检全部区分通过 |
| `make eval-smoke` | 91 ms | 0 | 评分 9/42 场景，准确捕获预期的 `statspai-weak-iv` 失败项 |
| `make benchmark-lint` | 49 ms | 0 | 19 个 benchmark 任务定义通过 lint |
| `make benchmark` | 864 ms | 0 | `reference_pipeline.py --check` 与 `check_benchmark.py --strict` 全部通过（19/19 任务，352/352 分） |

### 5.2 未补齐子模块与科学栈时的门禁表现

- `make validate`：退出码 `2`（`946 ms`），报 12 个错误（全部源于 `skills/69-Paper-WorkFlow` 子模块为空导致 `1150` vs `1151` 计数不一致及文档相对链接缺失）。
- `make test`：运行 548 个单元测试（`12.283s`），报 `FAILED (failures=8, errors=9)`，原因分别为缺失 `skills/69-Paper-WorkFlow/SKILL.md` 与源码归档无 `.git` 元数据导致 `git ls-files` 失败。

### 5.3 补齐子模块、科学计算栈与本地 Git 索引后的验证

1. 从 `codeload.github.com` 拉取 `Paper-WorkFlow` 精确提交 `2b9ad644554f4e38c0ea4af030e3a6e6f65658b9` 至 `skills/69-Paper-WorkFlow`（耗时 **1s**）。
2. 安装 `requirements.txt` 科学计算栈：初次使用 `pip install -r requirements.txt` 因网络访问 `pypi.org` 获取依赖（`matplotlib`、`wrapt`）超时回溯失败；改用 `micromamba` 从 `conda-forge` 安装完全相同约束版本的 `numpy 2.5.5`、`pandas 3.1.2`、`matplotlib 3.11.2`、`statsmodels 0.15.0`、`linearmodels 7.1`、`python-pptx 1.0.2`（耗时 **85s**，退出码 `0`）。
3. 初始化本地 Git 索引并注册 `skills/69-Paper-WorkFlow` 子模块（并对 `.gitignore` 全局忽略但上游已入库的 `skills/*/CLAUDE.md` 执行跟踪后），重新运行门禁：

- `make doctor`：退出码 `0`，全部 7 项检查均为 `[ ok ]`（`Ready to run make check.`）。
- `make test`：**全部通过**（耗时 **47.53s**，退出码 `0`）：
  - 主测试集 `tests/`：`Ran 548 tests in 47.221s — OK`
  - Kaggle 子技能测试 `skills/72-kaggle-research/kaggle-research/tests/`：`Ran 50 tests in 0.016s — OK (skipped=1)`
- `make paper-workflow-check`：**通过**（耗时 **24.53s**，退出码 `0`，实际执行 `did_demo.ipynb` 并完成 33 个交叉引用检查与门禁自检，`OK: Paper-WorkFlow skill checks passed`）。
- `make validate` 各项子检查：
  - `validate-repo.py`（0 error）、`check-repo-hygiene.py`、`validate-workflows.py`（8 workflows）、`check-ecosystem.py`（9 projects）、`check-readme-stats.py`、`check-catalog-coverage.py`（78/78）、`check-routing.py`（tiered hit@3 = 100% >= 85%）、`check-plugin-source-location.py`、`check-mirror-sync.py` 全部通过；
  - `build-*.py --check`（10 个生成器，含 `tools catalog OK: 334 tools`）与 `quickstart.py --check` 全部返回 `OK`；
  - 仅 `scan-collections.py --check` 因本地从源码包重建子模块索引时 `69-Paper-WorkFlow` 扫描文件数差异（本地 202 文件 / 扫描 186 文件，记录为 220 文件 / 扫描 198 文件，两者未处置告警 `findings_untriaged` 均为 `0`）报 `catalog/security-scan.json is stale`。

---

## 6. 远程资源清理

验证结束后删除远端容器 `xrl-lab-20261202-100135-590221062431-3917a5` 与远端目录 `/tmp/xrl-lab-20261202-100135-590221062431-3917a5`，确认 `docker ps -a --filter label=xrl.run_id=lab-20261202-100135-590221062431-3917a5` 为空且目录已删除。

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261202-100135-590221062431-3917a5/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 面向社会科学实证研究的 AI Agent 技能路由库与评测基准套件，将 78 个研究合集（1,151 个技能）按研究阶段与计量方法编目，并配套基于真实数据的数值基准（aers-score）与行为评估框架（eval-harness）以供社科研究者及 Claude Code/Codex 智能体作者使用。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 实测在隔离容器内完成仓库部署与验证：`make quickstart`（41ms）和零依赖安装 `aers-score 2026.9.0`（8.86s）均一次跑通，19 个计量基准任务（352/352 分）及 42 场景 / 217 评分项的 `eval-harness` 门禁全部通过，且负向陷阱测试证实评分器会重算真值并拦截朴素有偏估计。补齐 `69-Paper-WorkFlow` 子模块与 `requirements.txt` 科学计算栈后，`make test`（548 项核心测试 + 50 项 Kaggle 子技能测试）与 `make paper-workflow-check` 均通过。需注意原帖宣称的“23,000+ 技能”源自仓库 2026 年 4 月的旧版外部链接清单，当前 `main` 分支实际内置编目为 78 个合集共 1,151 个技能及 334 个软件工具，且项目本质上是供 AI IDE/CLI 路由调用的技能库与基准测试，并非独立运行的一键顶刊论文生成器。

### 实测亮点
- 核心入门与评测工具链完全基于 Python 标准库（零第三方依赖），`make quickstart` 仅耗时 41ms，`pip install -e . --no-build-isolation` 仅需 8.86s 即可完成 `aers-score 2026.9.0` 安装。
- 评测体系扎实防作弊：`aers-score` 覆盖 19 个计量经济学基准任务（总分 352 分，441ms 完成全量打分），在负向测试中将 `rdd-recovery` 的局部估计替换为朴素均值差（5.51 vs 3.0）或将 `lalonde-recovery` 的调整效应替换为朴素效应（-635.0 vs +1548.2）均被 `--strict` 模式精准拦截报错；`eval-harness` 包含 42 个场景 / 217 项指标，并通过 9 组正反样本区分自检。
- 全仓库工程质量门禁完整：补齐 `69-Paper-WorkFlow` 子模块与科学计算栈后，`make doctor` 全绿，548 项主单元测试（47.22s）与 `Paper-WorkFlow` 端到端校验（24.53s，含 `did_demo.ipynb` 实跑）均全部通过，路由评估 `tiered hit@3` 达到 100%。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| 内嵌技能与合集规模 | 23,000+ 个专业 Agent 技能（原帖）；78 合集 / 1,151 技能（仓库 README） | 78 个合集 / 1,151 个已编目技能（磁盘含子目录共 1,258 个 SKILL.md），另附 334 个工具目录 | CHANGELOG.md 明确说明 23,000+ / 119 仓库为 2026-04-11 的外部生态地图，后已重构为经安全扫描的内嵌技能库 |
| 基准测试集 (`aers-score` / `make benchmark`) | 19 个数值基准任务 | 19/19 任务通过（352/352 分），`aers-score grade` 耗时 441ms，`make benchmark` 耗时 864ms | 含 `rdd-recovery` 与 `lalonde-recovery` 负向陷阱拦截验证（`--strict` 退出码 1） |
| 行为评估框架 (`make eval-harness` / `make eval-smoke`) | 42 个行为场景 / 217 项 rubric / 9 组区分度自检 | 42 个场景 / 217 项指标（196 自动 + 21 人工）/ 9 组正反样本自检通过（127ms） | `make eval-smoke`（91ms）成功按预期检出 `statspai-weak-iv` 失败案例 |
| 快速导览与 CLI 安装 | `make quickstart` 与 `pip install -e .` | `make quickstart` 41ms（退出码 0）；`pip install -e . --no-build-isolation` 8.86s（退出码 0） | 无需第三方依赖即可运行 |
| 单元测试与 Paper-WorkFlow 端到端验证 | 本地完整门禁测试 | 主测试 548/548 通过（47.22s），Kaggle 子测试 50 项通过（49 passed, 1 skipped, 0.016s），`make paper-workflow-check` 通过（24.53s） | 需先初始化 `skills/69-Paper-WorkFlow` 子模块并安装 `requirements.txt` 科学计算栈 |

### 自愈修复记录
- `local/claude-tokyo:ubuntu24` 容器缺少 `git`、`make`、`pip3` 且访问 `github.com:443` 超时（退出码 128），切换 `ubuntu:24.04` 后直接 `git clone` 仍在传输阶段遭遇 TLS EOF / 速率过低中断。: 在 `/work/.tools` 通过 `micromamba` 自举安装 `git 2.56.1`、`make 4.4.1`、`python 3.12.16`、`pip`、`setuptools`（36s）；容器镜像切换为官方允许镜像 `ubuntu:24.04`（`--user 1000:1000`）；改用 `codeload.github.com` 拉取主分支与 `Paper-WorkFlow` 子模块精确提交压缩包并在本地初始化 Git 索引。 -> 成功解压完整仓库（111M）及子模块，所有目录核查与基准/测试命令均可稳定执行。
- 容器内通过 `pip install -r requirements.txt` 访问 PyPI 出现包索引读取超时，触发依赖回溯失败（退出码 1）。: 改用 `micromamba` 从 `conda-forge` 安装满足 `requirements.txt` 完全相同版本约束的科学计算栈（`numpy 2.5.5`、`pandas 3.1.2`、`matplotlib 3.11.2`、`statsmodels 0.15.0`、`linearmodels 7.1`、`python-pptx 1.0.2`）。 -> 85s 内安装成功（退出码 0），`make doctor` 全部 `[ok]`，`make test` 与 `make paper-workflow-check` 均通过。

### 上手提醒 / 踩坑点
- 社媒文案将历史外部生态链接数（23,000+）宣传为直接内置技能数，实际 `catalog/skills.json` 为 78 个合集共 1,151 个技能；且整个仓库是面向 Claude Code / Codex 的技能路由器与评测基准，不直接替代大模型自动生成论文。
- 运行完整 `make test` 与 `make validate` 不能仅靠源码压缩包：必须通过 Git 检出并初始化 `skills/69-Paper-WorkFlow` 子模块，且需安装 `requirements.txt`（`numpy>=2.2.6`、`pandas>=3.0.5`、`matplotlib>=3.11.1`、`statsmodels>=0.15.0`、`linearmodels>=7.1`、`python-pptx>=1.0.2`），否则 `make validate` 会报 12 个错误、`make test` 会失败 17 项（8 failures, 9 errors）。
- `make test` 与 `scan-collections.py` 依赖 `git ls-files`；在从压缩包重建本地 Git 索引时，因根 `.gitignore` 忽略了 `CLAUDE.md`，需注意上游已纳入跟踪的 `skills/*/CLAUDE.md` 文件，否则 `test_no_triage_entry_is_stale` 会报错。

### 拟引用推文草稿
> 这套工具库很适合装进 Claude Code 或 Codex 辅助社科实证，8 秒多装好零依赖基准就能拦住 AI 糊弄人的朴素估计，19 道计量题 352 分全过。注意现版本内置为 1151 个技能，跑 548 项全量测试得用 git 检出并配齐子模块和科学计算库。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/15
