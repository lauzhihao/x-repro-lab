# 面向AI智能体的Rust高速二进制逆向工程与反编译引擎

- **全局追踪 ID (`run_id`)**: `lab-20261212-100741-190624038930-92596b`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/0xGky/status/2131564190624038930
- **原帖作者**: [@0xGky](https://x.com/0xGky)
- **原帖标题/主题**: 面向AI智能体的Rust高速二进制逆向工程与反编译引擎
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-12T02:07:05.980Z` -> 结束 `2026-12-12T02:28:13.033Z`（耗时 **21.1 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `sai2fast/zword`（github_repo）
- **提炼验证目标**: Clone sai2fast/zword, build the zword and zword-mcp Rust binaries locally, and verify whole-binary decompilation speed, typed C pseudocode output with complete/partial annotations, and MCP server tool execution on sample binaries.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.96 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.90 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.06 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.10 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.15 | PASS (NO) |

## 二、执行计划

# 实测评估计划：`sai2fast/zword`

## 1. 评估目标与背景
- **目标仓库**：`sai2fast/zword`（Apache-2.0，Rust Edition 2024，`rust-toolchain.toml` 锁定 Rust 1.98.1）。
- **核心验证点**：
  1. 从源码编译生成 `zword` CLI 与 `zword-mcp` 原生 MCP 服务二进制文件；
  2. 验证全量二进制反编译速度、失败率、内存峰值（RSS）以及与宣称基准的对比情况；
  3. 验证类型化 C 伪代码输出质量、`complete` / `partial` 状态标识、直接读取与推断（`inferred`）溯源信息，以及反编译结果重编译校验与容器/压缩包支持；
  4. 验证 `zword-mcp` 在 stdio 与 Streamable HTTP（本地回环 localhost:8765）两种传输模式下的工具调用、路径隔离安全限制与二进制对比能力。

## 2. 执行节点与隔离环境
- **节点**：`ubuntu_rtx5060` 远端 Linux 构建节点。
- **容器隔离**：使用一次性 `ubuntu:24.04` Docker 容器（`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`，挂载 `/tmp/xrl-lab-20261212-100741-190624038930-92596b:/work`）。
  - 选择 `ubuntu:24.04` 而非 `local/claude-tokyo:ubuntu24`，是因为后者以非 root 用户运行且缺少 `git`/`gcc`/`rustc`，在 `--cap-drop=ALL` 限制下无法安装系统编译工具；`ubuntu:24.04` 在覆盖 apt 缓存路径与沙箱参数后可干净安装 `build-essential`、`git`、`curl` 与 Rust 1.98.1。
- **安全与隐私约束**：所有操作仅限容器内与指定临时目录，绝不执行环境变量转储命令，不在任何输出文件中写入 IP 地址、代理配置、令牌或环境变量名称。

## 3. 详细部署与测试步骤
1. **工具链安装**：在容器内安装 `ca-certificates`、`curl`、`git`、`build-essential`、`pkg-config`、`python3`、`time`、`binutils`、`file`、`tar`、`zip`，并通过 `rustup` 安装 Rust `1.98.1`（`minimal` profile）。
2. **源码克隆与构建**：浅克隆 `sai2fast/zword`，执行 `cargo build --release --locked --bin zword --bin zword-mcp`，通过 `/usr/bin/time -v` 记录编译耗时与峰值内存，检查 `--version` 与 `--help`。
3. **全量反编译基准测试**：选取容器内真实 ELF x64 二进制（`/usr/bin/tar`、`/bin/bash`、`/usr/bin/git`、`/usr/bin/python3.12`），各自使用独立的 `chmod 700` 私有存储目录执行 `zword sweep-export`，记录发现函数数、失败数、`complete`/`partial` 分布、端到端墙钟耗时与峰值 RSS，并测试单函数查询（`find-function`、`callers`、`find-string`、`decompile --text` 及 JSON 溯源输出）。
4. **伪代码质量、重编译与压缩包验证**：编写含结构体、循环、`switch` 分支与字符串常量的 `demo_v1.c` / `demo_v2.c`，编译为带符号及 stripped ELF x64 二进制，评估伪代码可读性，提取关键函数伪代码经 `gcc` 重编译运行比对一致性，并测试 `.zip` 容器内二进制反编译。
5. **MCP 原生服务验证**：
   - **stdio 模式**：启动 `zword-mcp --tools compact`，通过 Python 测试脚本依次验证 `initialize`、`tools/list`、`find_function`、`decompile`、`callers`、`find_string`、`diff_binaries` 及越权路径拒绝（`--import-root` 沙箱边界）。
   - **Streamable HTTP 模式**：在本地回环地址（localhost:8765）启动 `zword-mcp`，验证未授权请求被拒（401）以及携带 Bearer 令牌的 `initialize` 与 `tools/call` 正常响应（输出中隐藏具体令牌）。
6. **清理与归档**：删除远端容器与临时目录，汇总真实观测数据输出 `execution.md` 与 `result.json`。

## 4. 预期可观测结果
- 成功产出 `zword` 与 `zword-mcp` 两个无外部运行时依赖的 Release 可执行文件；
- 对数千至上万函数的 ELF 二进制实现秒级全量反编译与低内存占用（几十 MiB 量级）；
- 反编译 JSON 输出包含 `complete`/`partial` 标注与 `inferred` 溯源字段，关键函数 C 伪代码可重编译并通过输入一致性测试；
- `zword-mcp` 在 stdio 与 HTTP 模式下均能正常响应 MCP 工具调用并强制执行 `--import-root` 路径隔离。

## 三、执行过程与自愈记录

# `sai2fast/zword` 实测执行日志

- **运行标识**：`lab-20261212-100741-190624038930-92596b`
- **评估节点与容器**：`ubuntu_rtx5060` 远端 Linux 节点，一次性 `ubuntu:24.04` Docker 容器（`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`）
- **仓库提交**：`6770042`（版本 `0.2.1`，Apache-2.0 协议）

---

## 1. 环境初始化与工具链安装

启动隔离容器后，安装系统编译工具（`build-essential`、`git`、`curl`、`python3`、`time`、`binutils`、`file`、`tar`、`zip` 等），并通过 `rustup` 安装 `rust-toolchain.toml` 指定的 Rust `1.98.1`（`minimal` profile）。

### 遇到的环境问题与自愈（Self-Healing）
1. **`--cap-drop=ALL` 下 `apt-get` 缓存目录权限受限**：默认 `/var/cache/apt/archives/partial` 触发 `Permission denied`。通过创建 `/tmp/apt/partial` 并附加 `-o APT::Sandbox::User=root -o Dir::Cache::archives=/tmp/apt` 成功完成安装。
2. **宿主机挂载目录 `/work` 写入权限问题**：容器内 `root` 在 `--cap-drop=ALL` 下缺少 `CAP_DAC_OVERRIDE`，无法向宿主机 `uid=1000` 属主的 `/work` 新建目录。改为在容器内独享目录 `/tmp/eval` 下克隆、构建与评测（同时保证 `chmod 700` 私有存储目录属主校验正常）。
3. **GitHub 首次浅克隆 TLS 中断**：首次 `git clone --depth 1` 出现 `GnuTLS recv error (-110)`，改用 `git -c http.version=HTTP/1.1 clone --depth 1` 后一次性克隆成功。

```bash
rustc --version
# rustc 1.98.1 (48a229cea 2026-09-01)
cargo --version
# cargo 1.98.1 (797e8a9bc 2026-08-05)
```

---

## 2. 源码构建与产物验证

在 `/tmp/eval/zword` 执行锁定依赖的 Release 构建：

```bash
/usr/bin/time -v cargo build --release --locked --bin zword --bin zword-mcp
```

实际观测输出：
- 编译状态：成功（`Exit status: 0`）
- 编译耗时：cargo 编译 `3m 21s`，端到端含锁定依赖拉取 `3:25.95`（CPU 占比 `439%`）
- 编译阶段峰值 RSS：`6,695,848 kbytes`（约 `6,538.9 MiB`）
- 产物体积与版本：

```text
-rwxr-xr-x 2 root root 46M Dec 12 02:23 target/release/zword
-rwxr-xr-x 2 root root 64M Dec 12 02:24 target/release/zword-mcp
zword 0.2.1 (commit 677004211c47, x86_64-unknown-linux-gnu)
zword-mcp 0.2.1 (commit 677004211c47, x86_64-unknown-linux-gnu)
```

---

## 3. 全量二进制反编译基准测试（速度、失败率、内存峰值）

从容器系统提取 4 个真实 stripped ELF x86-64 可执行文件到私有采样目录，各自配合独立新建的 `chmod 700` store 运行全量反编译导出 `zword sweep-export`（每例均为冷启动端到端耗时与 `/usr/bin/time -v` 实测峰值 RSS）：

| 二进制样本 | 体积 | 发现函数数 | Complete | Partial | Failed | 模式 / 线程 | 墙钟耗时 | 峰值 RSS |
| :--- | ---: | ---: | ---: | ---: | ---: | :--- | ---: | ---: |
| `tar` (stripped ELF x64) | 434K | 1,043 | 1,011 | 32 | 0 | 默认（7 workers） | 0.35 s | 63,028 KiB (61.55 MiB) |
| `bash` (stripped ELF x64) | 1.4M | 2,800 | 2,665 | 135 | 0 | 默认（7 workers） | 1.03 s | 77,340 KiB (75.53 MiB) |
| `git` (stripped ELF x64) | 3.9M | 4,968 | 3,948 | 1,020 | 0 | 默认（7 workers） | 3.09 s | 96,920 KiB (94.65 MiB) |
| `python3.12` (stripped ELF x64) | 7.7M | 12,252 | 11,113 | 1,139 | 0 | 默认（7 workers） | 3.33 s | 114,468 KiB (111.79 MiB) |
| **4 样本合计（7 workers）** | **13.4M** | **21,063** | **18,737** | **2,326** | **0** | 默认并行 | **7.80 s** | 峰值 **111.79 MiB** |
| `python3.12`（单核对照） | 7.7M | 12,252 | 11,113 | 1,139 | 0 | `--workers 1` | 19.89 s | **60,712 KiB (59.29 MiB)** |

关键观察：
- 4 个真实系统 ELF 二进制共 **21,063 个函数**在 8 核容器默认 7 worker 下合计仅耗时 **7.80 秒**，失败数为 **0**；其中 12,252 函数的 stripped `python3.12` 仅用 **3.33 秒**（README 32 核参考为 6.71 秒）。
- 内存方面：默认 7 并发 worker 处理 `python3.12` 时峰值 RSS 为 `111.79 MiB`，而通过 `--workers 1` 限制单核运行（与仓库 README 单核基准条件一致）时，峰值 RSS 降至 **`59.29 MiB`**（`60,712 KiB`），符合宣称的 `< 60MB` 量级。
- 单函数交互延迟测试（`tar` 冷库首次导入并查询 `main`）：

```bash
/usr/bin/time -v /tmp/eval/zword/target/release/zword find-function --store /tmp/eval/store-query /tmp/eval/samples/tar main
```
输出结果显示：在无调试符号的 `tar` 上，Zword 通过 `__libc_start_main` 第一个参数自动推断出 `main`（`0xbc00`），且在 JSON 中明确标注 `"name_confidence":"inferred"` 与 `"status":"partial"`，端到端冷查询耗时 **0.01 秒**，峰值 RSS **23,688 KiB（23.13 MiB）**。随后热库 `decompile main --text` 同样耗时 **0.01 秒**（RSS 26,980 KiB）。

---

## 4. 类型化 C 伪代码质量、溯源标注、重编译验证与容器支持

编写含 `struct PacketHeader`、循环校验 `calc_checksum`、`switch` 分支 `dispatch_cmd` 与多字符串调用 `validate_packet` 的 `demo_v1.c` 与变更版 `demo_v2.c`，以 `gcc -O2` 编译为带符号（`demo_v1`、`demo_v2`）与去除符号版（`demo_v1_stripped`），并打包为 `bundle.zip`。

### 4.1 伪代码与结构恢复实测

`zword decompile demo_v1 validate_packet --text` 实际输出：

```c
struct s_12d0_1 {
    uint32_t field_0;
    uint16_t field_4;
    uint16_t field_6;
    uint32_t field_8;
};
// assumes: sysv_amd64 at 4 calls with inferred arguments
uint64_t validate_packet(struct s_12d0_1 *rdi, uint64_t rsi) {
    uint32_t v1 = rdi->field_0;
    if (v1 != 0x5a575244) {
        __printf_chk(2, "bad magic: 0x%x\n" /* 0x2004 */, (uint64_t)v1);
        return 0xffffffff;
    }
    uint64_t v2 = rdi->field_6;
    uint32_t v3 = calc_checksum(rsi, v2, v1, rdi, v2) /* arguments inferred */;
    if (rdi->field_8 != v3) {
        puts("checksum mismatch" /* 0x2015 */);
        return 0xfffffffe;
    }
    return dispatch_cmd(rdi->field_4, v2, v3, rdi, v2) /* arguments inferred */; /* tail call */
}
```

- 自动准确恢复了 `PacketHeader` 结构体偏移（`uint32_t field_0`, `uint16_t field_4`, `uint16_t field_6`, `uint32_t field_8`）；
- 无 `goto` 与 `DAT_` 占位符，直接内联字符串常量与地址注释；
- 对缺少显式原型的被调函数（如 `calc_checksum`），调用点会保守推断出额外寄存器参数，但头部与行尾均显式标注 `/* arguments inferred */`；
- 去除符号的 `demo_v1_stripped` 通过 `find-string "checksum mismatch"` 精准定位到 `0x12d0`，反编译结构与变量语义完全一致。

### 4.2 证据溯源与重编译执行一致性测试

执行 `zword decompile --evidence --detail full ... calc_checksum`，返回的 JSON 包含逐行机器码字节溯源（例如 `"source":{"address":"0x1234","bytes":"4885f6","size":3}`）、指令覆盖率（`recorded_instructions: 17`, `rendered_exact: 17`, `unknown_count: 0`）以及 `"status":"complete"` / `"inferred":["pseudocode"]`。

将 Zword 反编译出的 `calc_checksum` 与 `dispatch_cmd` C 伪代码原封不动嵌入测试桩（仅重命名函数避免符号冲突，补充 `<stdint.h>`/`<stddef.h>`/`<stdbool.h>`），使用 `gcc -O2 -Wall -Wextra` 编译并运行对比原函数：

```text
RECOMP_CSUM=4/4 RECOMP_DISP=21/21
```
4 组不同长度缓冲区的校验和与 21 组 `switch` 输入组合全部 100% 一致通过，无编译警告。

### 4.3 压缩包容器支持检查

`zword inspect /tmp/eval/samples/bundle.zip` 在不解压到磁盘的情况下直接解析 ZIP 中央目录并返回成员列表（`demo_v1`，压缩后 2,788 字节，原始 16,176 字节）。注：`zword inspect` 命令自身不接受 `--store` 参数（初试带 `--store` 报错退出码 2，去掉后正常）。

---

## 5. `zword-mcp` 原生 MCP 服务验证（stdio 与 Streamable HTTP）

使用 Python 测试脚本分别测试 stdio 与本地回环 HTTP（`localhost:8765`）两种 MCP 传输：

1. **stdio 模式（`--tools compact`）**：
   - `initialize` 返回：`{"name": "zword-mcp", "version": "0.2.1 (commit 677004211c47, x86_64-unknown-linux-gnu)"}`
   - `tools/list` 返回 **22** 个核心工具（含 `find_function`、`decompile`、`callers`、`find_string`、`discover_tools`、`invoke_tool` 等）。
   - `find_function`、`decompile`、`callers`（含 `decompile_rows: 1`）、`find_string` 全部成功返回。
   - **差异对比发现**：`compact` 模式下直接调用 `diff_binaries` 返回 `"tool not found"`，通过 `discover_tools`（`query="diff"`）发现并通过 `invoke_tool` 调用 `diff_binaries` 对比 `demo_v1` 与 `demo_v2`，准确返回 `matched: 19, identical: 17, changed: 2`。
   - **路径隔离测试**：尝试请求 `--import-root` 之外的系统文件返回 `isError: true`，提示 `could not open a regular file within the MCP import root`。
2. **Streamable HTTP 模式（回环 `localhost:8765`，使用 `--http-token-file` 传入一次性随机令牌，日志中已脱敏）**：
   - 未携带 Bearer 令牌的请求被拒绝：`HTTP 401`。
   - 携带 Bearer 令牌调用 `initialize` 返回 `HTTP 200`，`notifications/initialized` 返回 `HTTP 202`，随后 `tools/call` 执行 `find_function`（查询 `tar` 中的 `main`）返回 `HTTP 200` 并给出 `0xbc00` 精确结果。

---

## 6. 远端清理

测试完成后立即停止并删除远端容器及临时目录，确认无任何残留容器或文件：

```text
xrl-lab-20261212-100741-190624038930-92596b
CONTAINER ID   IMAGE     COMMAND   CREATED   STATUS    PORTS     NAMES
```

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261212-100741-190624038930-92596b/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 基于 Rust 编写的高速低内存二进制逆向工程与全量反编译引擎，为安全研究者与 AI Agent 提供面向二进制/固件/压缩包的类型化 C 伪代码生成、调用链分析、版本对比与原生 MCP 服务。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在隔离的 Ubuntu 24.04 容器中从源码成功编译 zword 与 zword-mcp（Rust 1.98.1，耗时 3m26s），实测对 tar、bash、git、python3.12 共 21,063 个 stripped ELF x64 函数全量反编译仅用 7.80 秒且 0 失败；单核模式处理 12,252 函数的 python3.12 峰值内存为 59.29 MiB，默认 7 并发 worker 下耗时 3.33 秒（峰值 111.79 MiB）。输出明确区分 complete/partial 状态、inferred 推断标注与逐行机器码字节溯源，提取的 C 伪代码经 gcc -O2 无改写编译并 100% 通过输入一致性验证，stdio 与本地回环 Streamable HTTP 两种 MCP 传输及路径沙箱均工作正常。

### 实测亮点
- 全量反编译速度与零失败率兑现宣称：默认 7 worker 下对 tar/bash/git/python3.12 共 21,063 个 stripped 函数全量反编译合计 7.80s、0 失败，其中 python3.12（12,252 函数）仅耗时 3.33s；单函数冷查询（find-function）仅 0.01s、峰值 23.13 MiB。
- 内存占用与可验证伪代码质量优异：--workers 1 运行 python3.12 峰值 RSS 为 59.29 MiB（符合 <60MB 宣称）；能自动恢复结构体偏移（如 struct s_12d0_1）且无 DAT_ 占位符，关键函数反编译结果可直接经 gcc -O2 重编译并通过 4/4 校验和与 21/21 分支测试。
- 原生 MCP 与安全隔离设计完善：zword-mcp 同时支持 stdio 与本地回环 Streamable HTTP（强制 Bearer 鉴权与 --import-root 路径越权拦截），compact 模式通过 22 个核心工具加 discover_tools/invoke_tool 按需扩展（实测成功执行 diff_binaries 识别 2 个变更函数）。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| 全量反编译总速度（4 个 stripped ELF x64 样本，7 workers） | 18s 反编译 34,063 个函数（32 核环境，5 样本） | 7.80s 反编译 21,063 个函数，0 失败（8 核容器） | 含 tar (1,043 函数 / 0.35s)、bash (2,800 / 1.03s)、git (4,968 / 3.09s)、python3.12 (12,252 / 3.33s) |
| python3.12 (12,252 函数) 单样本反编译速度 | 6.71s（README 基准表，32 核） | 3.33s（7 workers）/ 19.89s（--workers 1） | 本地 Ubuntu 24.04 容器实测 stripped /usr/bin/python3.12，complete 11,113、partial 1,139、failed 0 |
| 峰值内存占用（Peak RSS） | < 60MB（单核基准）/ <= 76 MiB（0.2.1 单核） | 59.29 MiB（--workers 1 跑 python3.12）；61.55–111.79 MiB（7 workers 并发） | 多核并发以少量内存换取数倍加速；单核模式下实测严格控制在 60 MiB 以内 |
| 单次查询延迟（find-function / decompile） | 约 0.1s 返回首条答案 | 0.01s（tar 冷库 find-function 与热库 decompile --text） | 冷查询峰值 RSS 23.13 MiB，且自动从 __libc_start_main 推断出 stripped tar 的 main 函数 |
| 反编译伪代码重编译执行一致率 | 可重编译并与原二进制执行对照验证 | 25/25 全部通过（calc_checksum 4/4，dispatch_cmd 21/21） | 使用 gcc -O2 -Wall -Wextra 编译未修改逻辑体的反编译输出，0 警告 0 误差 |

### 自愈修复记录
- ubuntu:24.04 容器在 --cap-drop=ALL 下直接运行 apt-get 因 /var/cache/apt/archives/partial 权限不足报错: 在 /tmp/apt/partial 自建缓存目录并传入 -o APT::Sandbox::User=root -o Dir::Cache::archives=/tmp/apt -> 成功安装 build-essential、git、python3、time 等系统工具
- 宿主机挂载目录 /work 属主为 uid 1000，容器内 root 在 --cap-drop=ALL 下无 CAP_DAC_OVERRIDE 权限写入: 将克隆、构建与测试存储路径迁移至容器内部私有目录 /tmp/eval（store 目录均设置 chmod 700） -> 构建与隐私权限检查全部正常通过，未修改任何宿主机目录权限
- 首次 git clone --depth 1 遭遇 GnuTLS recv error (-110) 连接异常中断: 使用 git -c http.version=HTTP/1.1 clone --depth 1 重试克隆 -> 成功拉取仓库（commit 6770042）
- 初次 HTTP MCP 测试正则提取 stderr 随机 bearer token 失败导致 401: 改用 zword-mcp 官方文档支持的 --http-token-file 参数（权限 0600 临时文件，测后即删且日志脱敏） -> 成功验证未授权 401 拦截与授权后 HTTP 200 MCP 会话调用

### 上手提醒 / 踩坑点
- Cargo.toml 使用 Rust 2024 edition 并要求 rustc >= 1.98（rust-toolchain.toml 锁定 1.98.1），Ubuntu 24.04 默认 apt 中的 rustc 版本过低，必须通过 rustup 安装；完整 release 编译耗时约 3m26s 且峰值构建内存达 6.39 GiB。
- 默认并发 sweep-export 会自动启用多 worker（8 核容器下为 7 workers），内存峰值会升至 ~112 MiB；若需严格限制在 60 MiB 以内需显式传入 --workers 1。
- zword-mcp 在 --tools compact 模式下仅暴露 22 个核心工具，诸如 diff_binaries 等扩展工具需通过 discover_tools / invoke_tool 间接调用，或启动时指定 --tools all；此外 CLI 子命令 zword inspect 不支持 --store 参数。
- 当被调函数缺少显式原型时，反编译调用点可能保守推断出多余的寄存器参数（如 calc_checksum(rsi, v2, v1, rdi, v2)），但 Zword 会在输出中显式标注 /* arguments inferred */ 提示调用方。

### 拟引用推文草稿
> 给 AI 看二进制最怕又慢又吃内存，Zword 7.80s 反编译 2.1 万函数零失败，单核仅占 59.29 MiB。编译需 rustup 装 1.98+，限 60 MiB 内记得加 --workers 1。
> 
> 完整实测数据和踩坑记录放评论区。
