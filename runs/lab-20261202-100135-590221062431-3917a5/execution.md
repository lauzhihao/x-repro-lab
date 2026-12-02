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
