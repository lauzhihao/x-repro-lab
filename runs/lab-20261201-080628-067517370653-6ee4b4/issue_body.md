# 格密码与数学定理 Lean4 形式化证明仓库

- **全局追踪 ID (`run_id`)**: `lab-20261201-080628-067517370653-6ee4b4`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/dotey/status/2127549067517370653
- **原帖作者**: [@dotey](https://x.com/dotey)
- **原帖标题/主题**: 格密码与数学定理 Lean4 形式化证明仓库
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-01T00:05:54.994Z` -> 结束 `2026-12-01T01:41:45.673Z`（耗时 **95.8 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `anthropics/formal-math`（github_repo）
- **提炼验证目标**: Clone anthropics/formal-math, enter the lattices/ subdirectory, execute `lake build` on the pinned Lean 4 toolchain (v4.34.1), and run `../.github/scripts/comparator-check.sh` to verify that the formalizations build without `sorry` outside trusted statement files and pass the comparator check.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.94 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.13 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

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

## 三、执行过程与自愈记录

# `anthropics/formal-math` (`lattices/`) 实测执行日志

- **Run ID**: `lab-20261201-080628-067517370653-6ee4b4`
- **评估目标**: `https://github.com/anthropics/formal-math` 下 `lattices/` 子项目（四篇格密码论文与量子字长 RAM 计算模型的 Lean 4 形式化证明）
- **测试环境**: 远程 `ubuntu_rtx5060` (`ubuntu-rtx5060`，宿主机 16 核 / 31 GiB 内存，Ubuntu 内核 7.0.0) 上的一次性 Docker 容器 `local/claude-tokyo:ubuntu24`（限制：`--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`，工作目录挂载至 `/work`）
- **总耗时**: `5,335s`（约 `88.9` 分钟，控制在 `105` 分钟预算及 `92` 分钟软上限内）

---

## 1. 启动一次性容器与环境工具审计

启动受限容器后检查基础环境与可用命令行工具：容器内为非 root 用户 `uid=1000(claude)`，仅预装 `curl`、`wget`、`tar`、`gzip`、`python3`（3.12）与 `node`，缺失 `git`、`xz`、`jq`、`go`、`cargo`、`rustc`、`cc`/`gcc`/`clang` 与 `make`。

```bash
id
# uid=1000(claude) gid=1000(claude) groups=1000(claude)
for b in git curl wget tar xz gzip jq go cargo rustc cc gcc clang make; do command -v $b || echo MISSING:$b; done
# MISSING:git / MISSING:xz / MISSING:jq / MISSING:go / MISSING:cargo / MISSING:rustc / MISSING:cc / MISSING:gcc / MISSING:clang / MISSING:make
```

### 自愈动作 1：无 root 权限下在用户空间补齐构建工具链

由于容器以 `uid=1000` 运行且禁用提权与特权能力，不能使用 `apt-get`。改为下载单文件版 `micromamba` 2.10.0（通过 Python 标准库 `tarfile` 解压），从 `conda-forge` 安装 `git 2.56.1`、`xz 5.8.3`、`zstd`、`bzip2`、`jq 1.8.2`、`gcc/c-compiler 15.3.0`、`cxx-compiler`、`make`、`go 1.27.4`、`rust/cargo 1.100.0` 到 `/work/.tools/env`（耗时 `34.777s`），并下载安装与 CI 一致的 `elan 4.2.3`（SHA-256 校验通过）：

```text
=== 1. Download micromamba ===
2.10.0
=== 2. Install conda-forge toolchain ===
real	0m34.777s
=== 3. Install elan v4.2.3 ===
/work/.tools/elan.tar.gz: OK
=== 4. Verify tool versions ===
git version 2.56.1
jq-1.8.2
go version go1.27.4 linux/amd64
cargo 1.100.0 (3acc79c0c 2026-11-05)
rustc 1.100.0 (0ef1bc386 2026-11-09)
cc (conda-forge gcc 15.3.0-7) 15.3.0
xz (XZ Utils) 5.8.3
elan 4.2.3 (b6cec7e10 2026-06-08)
```

---

## 2. 克隆仓库与 `lattices/` 规模盘点

浅克隆 `anthropics/formal-math`（commit `487d55985d80f85f6b749248c513ec43eae38336`），耗时 `5.500s`，盘点 `lattices/` 目录：

```bash
git clone --depth 1 https://github.com/anthropics/formal-math.git /work/formal-math
cd /work/formal-math/lattices
find . -name "*.lean" ! -path "./.lake/*" | wc -l
# 4328
find . -name "*.lean" ! -path "./.lake/*" -print0 | xargs -0 wc -l | tail -n 1
# 302652 total
for f in comparator-*.json; do echo "  $f: $(jq ".theorem_names | length" "$f")"; done
```

关键盘点结果：
- **Lean 工具链锁定**：`leanprover/lean4:v4.34.1`；CI 配置 `.github/pins/lattices.env` 声明 `SPLIT_JOBS=1`、`MANUAL_ONLY=1`，并明确注释完整检查需 3–4 小时（`The check takes three to four hours, so pull requests and pushes do not run it.`）。
- **代码体量**：`4,328` 个 `.lean` 文件（不含 `.lake`），共 `302,652` 行 Lean 代码。
- **随附论文**（`papers/` 共 `6.2 MB`）：
  - `01-quasi-polynomial-quantum-algorithms.pdf`（`2.7M`）
  - `02-search-svp-to-sis-and-lwe.pdf`（`1.5M`）
  - `03-converse-of-the-dual-attack.pdf`（`1.3M`）
  - `04-pke-from-gapsvp-classical.pdf`（`793K`）
- **Comparator 对比定理数**：`comparator-machine.json` `63` 条、`comparator-paper1.json` `185` 条、`comparator-papers2to4.json` `137` 条，总计 `385` 条受检定理。
- **静态 `sorry` 扫描**：排除 `Challenge/` 目录后共 `0` 处。

---

## 3. 安装 Lean 4.34.1 与拉取 Mathlib 预编译缓存

```bash
cd /work/formal-math/lattices
lean --version
# Lean (version 4.34.1, x86_64-unknown-linux-gnu, commit 5045d0056413266e57c625dcd7c365b10e377c52, Release)  [real 0m20.064s]
lake --version
# Lake version 5.0.0-src+5045d00 (Lean version 4.34.1)
taskset -c 0-5 lake exe cache get
# Downloaded: 8908 file(s) ... Decompressed 8908 file(s)  [real 1m57.109s]
du -sh .lake /work/.elan
# 7.7G	.lake
# 3.0G	/work/.elan
```

8,908 个 Mathlib 缓存文件在 `1m57.1s` 内全部拉取并解压完成。

---

## 4. 阶段 B：编译 `Machine` 模块并完成全套 Comparator + Nanoda + Landrun 校验

### 4.1 构建 `Challenge.Machine` 与 `Solution.Machine`

```bash
taskset -c 0-5 lake build Challenge.Machine Solution.Machine > /work/logs/build-machine.log 2>&1
# Build completed successfully (2821 jobs).  [real 2m30.163s]
```

检查日志中 `declaration uses 'sorry'` 警告：
- `Challenge/` 之外：`0` 条（`SORRY_OUTSIDE_COUNT=0`）。
- `Challenge/Machine.lean` 内：`63` 条（与 `comparator-machine.json` 的 63 条定理严格一致）。
- cgroup 峰值：内存 `7,901,941,760` 字节（约 `7.36 GiB`），进程/线程峰值 `238`（逼近容器 `--pids-limit=256` 上限）。

### 4.2 编译 Comparator 工具链与运行 `comparator-check.sh`（`comparator-machine.json`）

首次执行 `../.github/scripts/comparator-check.sh` 时，`comparator`（`d03acab154d269c06e60e4de7e4cc85deebff94b`）、`lean4export`（`076e8e57707e813375e8f9da8bf989799ace9680`）和 `nanoda_lib`（`ammkrn/nanoda_lib` `0da9f98feadd3a0a2ef4b3dbcf52a298a6fef929`）均一次编译通过，但在安装 `landrun`（`811cfff51ceaf3d9843708aa6d22e9b84ccac8b4`）时遇到环境网络阻断。

### 自愈动作 2：`landrun` 构建阻断与源码包自愈

1. 默认 Go 模块代理与校验库连接超时（`dial tcp ...:443: i/o timeout`）；
2. 切换为国内 Go 模块镜像后，因该伪版本未命中代理缓存而回退到 `git ls-remote`，又触发 conda-forge 新版 `git`（OpenSSL 3.6.5）对 GitHub 的偶发 TLS EOF（`error:0A000126:SSL routines::unexpected eof while reading`）；
3. 通过 `curl` 直接下载 `landrun` 指定 commit（`811cfff51ceaf3d9843708aa6d22e9b84ccac8b4`）的官方源码压缩包，配合可达 Go 代理镜像完成本地 `go build` 并写入版本标记，随后重新运行 `comparator-check.sh`。

```text
== comparator @ d03acab154d269c06e60e4de7e4cc85deebff94b
Build completed successfully (15 jobs).
== lean4export @ 076e8e57707e813375e8f9da8bf989799ace9680
Build completed successfully (6 jobs).
== nanoda_lib @ 0da9f98feadd3a0a2ef4b3dbcf52a298a6fef929
== landrun @ 811cfff51ceaf3d9843708aa6d22e9b84ccac8b4
== comparator comparator-machine.json  (log: /work/logs/comparator-machine.log)
Building Challenge.Machine
⚠ [1989/1989] Replayed Challenge.Machine
...
Building Solution.Machine
Build completed successfully (2820 jobs).
...
Running nanoda kernel on solution
nanoda kernel accepts the solution
Running Lean default kernel on solution.
Lean default kernel accepts the solution
Your solution is okay!
PASS comparator-machine.json
All 1 comparator configuration(s) accepted.

real	1m18.732s
```

`comparator-machine.json` 在 `1m18.732s` 内一次性通过 Lean 默认内核与独立 `nanoda` 内核双重重放校验（全程运行于 `landrun` Landlock 沙箱内，cgroup 内存峰值升至 `11,049,586,688` 字节 / 约 `10.29 GiB`）。

---

## 5. 阶段 C：编译 Paper 1（185 条主定理）与公理检验

### 自愈动作 3：解决 Lean 运行时无视 CPU 亲和性导致的 256 线程上限触发问题

1. **首次尝试**（`taskset -c 0-3 lake build Challenge.Paper1 Solution.Paper1`）：运行 `28m16.942s`、完成 `[8054/8068]` 个任务后，因部分模块编译时触发 `libc++abi: terminating due to uncaught exception of type lean::exception: failed to create thread: Resource temporarily unavailable`（退出码 `134`）失败；检查 cgroup 确认 `oom 0`、`pids.events` 达到上限 `30` 次。
2. **二次尝试**（`taskset -c 0-1`）：运行 `1m47.749s` 仍中止（退出码 `134`，`pids.events max=37`），通过 `ps -ef` 排查发现 `lake` 与 `libleanshared.so` 并未遵循 `taskset` CPU 亲和性，仍按宿主机 CPU 核数（`16`）并发拉起多个 `lean` 进程与内部线程池，总线程数突破容器 `256` 限制。
3. **有效修复**：清理残留 `lean` 进程后，使用二进制符号检查确认 `libleanshared.so` 支持显式线程数与导入工作线程数配置，将 Lean 工作线程数限制为 `4`、导入工作线程数限制为 `2` 后重跑增量续编（复用已完成的 `.olean` 缓存）：

```bash
lake build Challenge.Paper1 Solution.Paper1 > /work/logs/build-paper1-final.log 2>&1
# ✔ [8068/8068] Built Solution.Paper1 (2.4s)
# Build completed successfully (8068 jobs).  [real 25m14.212s]
```

校验结果：
- 并发控制生效后，容器 CPU 稳定跑满 8 核（`790%–804%`），活动进程/线程数维持在 `96–102 / 256`，`pids.events` 保持在 `max 37` 未再新增超限，`oom 0`。
- `sorry` 检查：`Challenge/` 之外 `0` 条；`Challenge/Paper1.lean` 内 `185` 条（与 `comparator-paper1.json` 严格一致）。
- 对 Paper 1 全部 `185` 条定理执行公理核验（耗时 `3.650s`）：

```text
Generated lines: 185
Axiom output lines: 185
Bad axiom lines: 0 []
Other lines: 0 []
Sample: ["'QL.P01.theorem_1_1' depends on axioms: [propext, Classical.choice, Quot.sound]", "'QL.P01.theorem_1_4a' depends on axioms: [propext, Classical.choice, Quot.sound]", "'QL.P01.theorem_1_4b' depends on axioms: [propext, Classical.choice, Quot.sound]"]
```

---

## 6. 阶段 D：编译 Papers 2–4（137 条定理）与全量 `PrintAxioms.lean` 校验

在 Paper 1 构建好大部分公共量子/格理论证明库的基础上，继续构建论文 2–4 的对比目标：

```bash
lake build Challenge.Papers2to4 Solution.Papers2to4 > /work/logs/build-p2to4.log 2>&1
# ✔ [7475/7476] Built QL.Papers.P04 (2.4s)
# ✔ [7476/7476] Built Solution.Papers2to4 (2.1s)
# Build completed successfully (7476 jobs).  [real 14m28.658s]
```

- `sorry` 检查：`Challenge/` 之外 `0` 条；`Challenge/Papers2to4.lean` 内 `137` 条。
- 运行仓库自带的 `scripts/PrintAxioms.lean` 对全部 `385` 条受检定理一次性核验（耗时 `4.911s`）：

```bash
lake env lean scripts/PrintAxioms.lean > /work/logs/print-axioms.log 2>&1
```

解析输出统计：
- 核验定理总数：**`385` 条**（Paper 1 `185` 条 + Papers 2–4 `137` 条 + Machine `63` 条）。
- 依赖公理集合：仅包含标准公理 **`['Classical.choice', 'Quot.sound', 'propext']`**，无任何 `sorryAx` 或自定义公理（`Bad entries: 0`）。
- 最终磁盘与资源读数：
  - `.lake/` 目录占用 `19G`；`.elan/` 占用 `5.9G`；工具缓存目录占用 `1.3G`。
  - `.lake/build/lib/lean/` 已生成 `4,027` 个 `.olean` 编译产物（全目录非缓存 `.lean` 文件共 `4,327` 个，未包含的约为顶层汇总与独立 `QLStatement` 文件）。
  - 容器全生命周期 cgroup 内存峰值 `17,179,869,184` 字节（触及 `16 GiB` 容器上限并产生 `212` 次内存限流回压，但 `oom 0`、`oom_kill 0`，无 OOM 杀死）。

---

## 7. 未在单次 105 分钟预算内覆盖的部分与清理

- **时间边界说明**：在 `88` 分钟节点已完成 `Machine`、`Paper 1`、`Papers 2–4` 的全量形式化证明编译与 `385` 条定理公理校验，以及 `comparator-machine.json` 的完整 Comparator + Nanoda + Landrun 校验。按计划在 `92` 分钟软上限前停止，未继续执行 `comparator-papers2to4.json` 与 `comparator-paper1.json`（README 与 CI 配置预估二者合计还需约 `100` 分钟以上，全套 CI 流程总耗时 `3–4` 小时）。
- **环境清理**：已执行 `docker rm -f` 删除容器并确认无 `xrl.run_id=lab-20261201-080628-067517370653-6ee4b4` 残留容器；在修复 Go 模块缓存只读权限后彻底删除远程临时目录 `/tmp/xrl-lab-20261201-080628-067517370653-6ee4b4`。

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261201-080628-067517370653-6ee4b4/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 这是 Anthropic 发布的格密码与复杂性理论 Lean 4 形式化证明仓库，为四篇格密码论文（含针对 ML-KEM/ML-DSA 背后结构化格的渐近拟多项式量子算法）及量子字长 RAM 机器模型提供可由计算机逐步核验的 385 条核心定理证明。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在受限 Ubuntu 24.04 容器（8 核、16 GiB 内存、256 进程/线程上限）中克隆 anthropics/formal-math 后，成功安装锁定工具链 Lean 4.34.1 并拉取 8,908 个 Mathlib 缓存文件，完整编译通过 Challenge/Solution 的 Machine、Paper 1 与 Papers 2–4 全部目标（4,027 个 .olean 产物），Challenge 之外零 sorry。通过 scripts/PrintAxioms.lean 实测全部 385 条对比定理仅依赖标准公理 propext、Classical.choice 与 Quot.sound，且 comparator-machine.json（63 条定理）在 Landrun 沙箱下同时通过 Lean 默认内核与独立 nanoda 内核重放检验。

### 实测亮点
- 全量 385 条对比定理（Paper 1 共 185 条、Papers 2–4 共 137 条、Machine 共 63 条）的 Solution 与 Challenge 目标均编译通过，且 Challenge 目录之外 zero sorry。
- 官方 scripts/PrintAxioms.lean 在 4.91s 内完成全部 385 条定理公理扫描，100% 仅依赖标准三公理（propext、Classical.choice、Quot.sound），无任何 sorryAx 或额外公理。
- comparator-check.sh（leanprover/comparator + lean4export + nanoda_bin + landrun）在 1m18.7s 内对 comparator-machine.json 给出 'Your solution is okay!'，证明独立内核与沙箱流水线可复现。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| lattices/ 代码规模 | 4 篇格密码论文及机器模型形式化证明 | 4,328 个 .lean 文件（302,652 行代码），4 篇论文 PDF 共 6.2 MB | commit 487d55985d80f85f6b749248c513ec43eae38336 |
| Lean 工具链与 Mathlib 缓存耗时 | leanprover/lean4:v4.34.1 + lake exe cache get | Lean 4.34.1 安装 20.1s；8,908 个 Mathlib 缓存文件下载解压 1m57.1s | 初始 .lake 占 7.7 GiB，编译完成后 .lake 占 19 GiB（与 README 约 21 GB 接近） |
| Solution 编译耗时与产物 | 12 核约 1 小时完成构建（12 GB 内存） | Machine 2m30.2s (2821 jobs) + Paper 1 含线程自愈重跑 28m16.9s/25m14.2s (8068 jobs) + Papers 2–4 14m28.7s (7476 jobs)，共编译 4,027 个 .olean | 在 8 核 16 GiB 容器中峰值触及 16.0 GiB 限额但 OOM 杀死为 0 |
| 标准公理与 sorry 检查 | 仅 Challenge/ 含 sorry，全部定理仅依赖 propext / Classical.choice / Quot.sound | 385/385 条对比定理仅依赖 [propext, Classical.choice, Quot.sound]（4.91s），Challenge 外 sorry 为 0 | Challenge/ 内部占位 sorry 精确匹配 63 + 185 + 137 = 385 |
| Comparator + nanoda 独立内核复核 | Machine 约 5m、Papers 2–4 约 40m、Paper 1 约 60m（完整 CI 约 3–4 小时） | comparator-machine.json（63 条定理）实测 1m18.7s 通过（Your solution is okay!）；其余两项因 105 分钟总评估窗口限制未运行 | 与 .github/pins/lattices.env 标注的 MANUAL_ONLY=1 及 3–4 小时全量耗时一致 |

### 自愈修复记录
- 容器镜像 local/claude-tokyo:ubuntu24 为非 root 用户且缺少 git、xz、jq、go、cargo、C 编译器与 elan，且禁用提权能力无法使用 apt-get。: 在用户空间 /work/.tools 下载静态 micromamba（使用 python3 tarfile 解压）安装 conda-forge 全套构建工具与 git/jq/go/rust/gcc，并安装 SHA-256 校验通过的 elan 4.2.3。 -> 34.8s 内完成全部工具链补齐，所有后续构建与校验工具顺利编译运行。
- 运行 comparator-check.sh 安装 Go 沙箱工具 landrun 时，默认 Go 代理与校验服务器连接超时，且新版 git 的 OpenSSL 3.6.5 拉取伪版本触发偶发 TLS EOF。: 改用 curl 下载 landrun 锁定 commit 的 GitHub 源码压缩包，配合可达 Go 代理镜像本地执行 go build 并写入版本标记文件。 -> 成功构建 landrun 并顺利完成 comparator-machine.json 的 Landlock 沙箱内核重放验证。
- 编译 Paper 1 时因 Lean 运行时无视 taskset 仍按宿主机 16 核拉起线程，撞上容器 256 线程上限并退出（exit 134）。: 清理残留 lean 进程后，显式限制 Lean 工作线程数为 4、导入工作线程数为 2，并借助 Lake 增量缓存继续构建。 -> 后续构建总线程数稳定在 96–106（远低于 256 上限），顺利完成 Paper 1（8,068 jobs）与 Papers 2–4（7,476 jobs）全量编译。

### 上手提醒 / 踩坑点
- 体量与硬件门槛高：编译完整 Solution 后 .lake 占用 19 GiB、.elan 占用 5.9 GiB，容器 16 GiB 内存上限出现 212 次限流回压；完整跑完全部 3 份 Comparator 配置需 3–4 小时，超出单次 105 分钟评测预算。
- Lean 4 运行时在受限容器中会按宿主机物理核数（16 核）创建工作线程而忽略 taskset 限制，在 --pids-limit=256 容器内直接编译 Paper 1 会触发 failed to create thread (exit 134)，必须显式限制 Lean 工作线程与导入工作线程数。
- 在受限网络环境下，comparator-check.sh 安装 landrun 时直接访问默认 Go 代理会超时，需从官方源码压缩包搭配可达 Go 代理镜像完成构建。

### 拟引用推文草稿
> Anthropic 把四篇格密码论文做成给密码学研究者用的 Lean 4 证明库，385 条定理全编通且无多余公理，不用干啃论文也能用电脑验完。不过很吃配置，占 25G 硬盘和 16G 内存，限进程容器里还得调小线程数。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/10
