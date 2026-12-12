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
