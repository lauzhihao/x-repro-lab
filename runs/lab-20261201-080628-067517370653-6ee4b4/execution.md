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
