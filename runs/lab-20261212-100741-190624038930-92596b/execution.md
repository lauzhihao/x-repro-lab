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
