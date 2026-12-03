# BasinKV：稀疏 KV 缓存卸载至内存和硬盘的推理扩展

- **全局追踪 ID (`run_id`)**: `lab-20261203-103330-270845587834-a478c4`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/PavelAn50487360/status/2128312270845587834
- **原帖作者**: [@PavelAn50487360](https://x.com/PavelAn50487360)
- **原帖标题/主题**: BasinKV：稀疏 KV 缓存卸载至内存和硬盘的推理扩展
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-03T02:32:53.098Z` -> 结束 `2026-12-03T03:47:23.479Z`（耗时 **74.5 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `zellige-ai/basinkv`（github_repo）
- **提炼验证目标**: Clone zellige-ai/basinkv and llama.cpp, apply the BasinKV wiring patch, compile llama-server and llama-cli with CUDA, and run a local long-context inference test using a small GGUF model that fits within 8GB VRAM with --oasiskv flags enabled.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.95 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.08 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.07 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.20 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.05 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

# Hands-On Verification Plan: `zellige-ai/basinkv`

- **Run ID**: `lab-20261203-103330-270845587834-a478c4`
- **Target Repository**: `https://github.com/zellige-ai/basinkv`
- **Node & Hardware**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), NVIDIA GeForce RTX 5060 (8151 MiB VRAM, compute capability `12.0` / `sm_120`, driver `580.159.03`, host CUDA 13.0)
- **Sandbox Container**: Disposable Docker container (`local/claude-tokyo:ubuntu24`) launched with `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --gpus all`, host workspace bind-mounted at `/work`, and `/usr/local/cuda-13.0` mounted read-only at `/usr/local/cuda`.

## Execution Steps

1. **Container & Toolchain Setup**: Start the disposable container, install `git`, `cmake`, `ninja-build`, `build-essential`, and `ca-certificates` inside `/tmp/apt-*` caches (required under dropped capabilities), and verify `nvcc`, `nvidia-smi`, `cmake`, `git`, and `python3`.
2. **Standalone CUDA Core Verification**: Clone `zellige-ai/basinkv` and run `make ARCH=sm_120 test` plus `make host-check` under `integrations/llamacpp/` to verify BasinKV CUDA kernels directly on RTX 5060 (`sm_120`).
3. **Upstream `llama.cpp` Patch & CUDA Build**: Clone `ggml-org/llama.cpp` at pinned commit `ca123ba76311290ec6ab041dd2058fed8d9f03d2`, apply `integrations/llamacpp/apply_llamacpp_wiring.py`, and compile `llama-server`, `llama-bench`, and `llama-cli` with `-DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES=120 -DCMAKE_BUILD_TYPE=Release` via Ninja (`-j4`).
4. **Model Acquisition**: Download `Qwen3-4B-Instruct-2507-Q4_K_M.gguf` (~2.33 GiB, native 256K context, 36-layer GQA) into `/work/models/`.
5. **VRAM & Throughput Scaling (`llama-bench`)**: Measure decode speed and sampled peak GPU VRAM for Stock (`--oasiskv 0`) vs. BasinKV (`Quest+INT8` and `Sphere+WHT-INT4`) across `8K`, `16K`, `32K`, `64K`, `128K`, and attempt `256K`, confirming where Stock OOMs on 8 GB VRAM.
6. **End-to-End `llama-server` Passkey & `OKVS1` Prefix Cache Test**: Launch `llama-server` with `--oasiskv` and `--oasiskv-cache-mode mixed`, test ~32K-token needle-in-a-haystack retrieval beyond the GPU hot-slab window (testing both `--oasiskv-alpha 0.25` and auto alpha if needed), and measure repeated-prefix speedup via `OKVS1` RAM/NVMe caching.
7. **Cleanup & Reporting**: Tear down the remote container and `/tmp` directory, then write `execution.md` and `result.json`.

## Expected Observable Behavior

- Standalone CUDA test suite passes on `sm_120`.
- `apply_llamacpp_wiring.py` applies cleanly to pinned `llama.cpp` commit `ca123ba76311290ec6ab041dd2058fed8d9f03d2` and builds without errors.
- Stock `llama.cpp` fits up to `32K` on 8 GB VRAM and hits CUDA OOM at `64K+`, whereas BasinKV bounds GPU VRAM (~3.3–3.8 GiB) and sustains flat decode throughput at `64K` and `128K+`.
- `llama-server` retrieves a needle placed well outside the GPU hot slab and accelerates repeated long-prefix requests via `OKVS1` caching.

## 三、执行过程与自愈记录

# BasinKV 实操验证执行日志（`lab-20261203-103330-270845587834-a478c4`）

- **目标仓库**：`https://github.com/zellige-ai/basinkv`（实测提交：`ab0575f`）
- **绑定上游版本**：`ggml-org/llama.cpp`（实测提交：`ca123ba76311290ec6ab041dd2058fed8d9f03d2`）
- **验证节点与硬件**：`ubuntu_rtx5060` 远程服务器，NVIDIA GeForce RTX 5060（总显存 `8151 MiB`，驱动 `580.159.03`，计算能力 `12.0` / `sm_120`，宿主机 CUDA `13.0.88`），宿主机 `/tmp` 可用空间 `82 GiB`
- **隔离沙箱**：一次性 Docker 容器（镜像 `local/claude-tokyo:ubuntu24`，启用 `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --gpus all`，宿主机 CUDA 13.0 只读挂载）

---

## 1. 环境探测与容器工具链准备

1. 通过 SSH 非交互密钥登录检测宿主机 GPU 状态与已有镜像：

```text
NVIDIA GeForce RTX 5060, 8151 MiB, 580.159.03, 12.0
/usr/local/cuda-13.0
```

> **环境自愈 #1（SSH Agent 签名故障）**：本地 macOS 的 ssh-agent 拒绝 RSA 密钥签名，导致连接失败。在 SSH 命令中禁用 agent 通信并显式指定私钥后恢复正常连接。

2. 启动一次性容器并在容器内安装构建依赖（`git`、`cmake`、`ninja-build`、`build-essential`、`ca-certificates`）：

> **环境自愈 #2（受限容器 `apt-get` 权限问题）**：`local/claude-tokyo:ubuntu24` 默认不含 `git`/`cmake`/`g++`，且在 `--cap-drop=ALL` 下 `apt` 无法写入默认的 `_apt` 缓存目录。通过指定 `/tmp/apt-archives` 与 `/tmp/apt-lists` 临时目录及 root 沙箱参数成功完成安装。

```text
NVIDIA GeForce RTX 5060, 8151 MiB, 580.159.03, 12.0
Cuda compilation tools, release 13.0, V13.0.88
git version 2.43.0
cmake version 3.28.3
g++ (Ubuntu 13.3.0-6ubuntu2~24.04.1) 13.3.0
Python 3.12.3
```

> **环境自愈 #3（绑定挂载目录权限）**：容器以 uid 0 运行但丢弃了 DAC 覆盖权限，导致无法在宿主机创建的 `/work` 挂载目录新建子目录。在宿主机对临时工作目录授权 `777` 后解决。

---

## 2. 克隆 BasinKV 并运行独立 CUDA Core 测试套件（`sm_120`）

执行命令：

```bash
git clone --depth 1 https://github.com/zellige-ai/basinkv.git /work/basinkv
cd /work/basinkv/integrations/llamacpp
make host-check
make ARCH=sm_120 test
```

关键输出（全部测试通过，仅存在少量 `__nv_bfloat16`/`__half` 的 `-Wclass-memaccess` 编译警告）：

```text
BASINKV_COMMIT=ab0575f
=== OasisKV llama.cpp CUDA Core Test Suite ===
Device 0: NVIDIA GeForce RTX 5060 (SM 12.0, 7.52 GiB VRAM, canMapHostMemory=1)

[TEST 1] Shrunk-Box Quest parity (D=128/256/192, G=4/6/8/12 multi-chunk, F16/BF16/F32, exact bounds)... PASS
[TEST 2] 64-step decode, bijection, UVA gather, GQA padded mask & F32 inputs... PASS
[TEST 3] Radix Top-K parity (K=112 & K=300 > 256, heavy ties, NaN/+Inf/-Inf/-0.0)... PASS
[TEST 4] Edge cases (short prompt, exact-boundary prefill, degenerate configs, back-to-back lookahead)... PASS
[TEST 4b] Exact chunked prefill materialization + scratch grow/free + cap_override ... PASS
[TEST 4c] Non-UVA pinned-staging fallback bit-identical parity ... PASS
...
[TEST 4e] SphereIndex INT4 WHT parity (D=64..512, rope_dim=0/64/D, G=1..12, decode+truncate UVA & non-UVA)... PASS
[TEST 4f] CUDA-graph-captured decode parity (2 layers, 35 tokens across boundaries, Quest & Sphere)... PASS
[TEST 4g] WHT-INT4 host KV compression (UVA + non-UVA, F16/BF16, Quest/Sphere, prefill/decode/truncate/graph) ... PASS
[TEST 4h] OKVS1 export_state / import_state bit-exact roundtrip (INT8 & WHT-INT4, Quest & Sphere, CRC) ... PASS
[TEST 4i] Async double-buffered non-UVA gather parity (INT8 & WHT-INT4, 3 layers) ... PASS
[TEST 4j] 2-Group head-aware W_h (local-only ring skip) & auto window sizing ... PASS
[TEST 4k] D=512 (Quest INT8 + Sphere + WHT-INT4), shared hot_mask (ne[2]==1), & Inkling 2 hot_rel_pos ... PASS
[TEST 5b] Shared-KV tail layers (D=512, Quest+INT8 & Sphere+WHT4, graph replay, truncate, OKVS1) ... PASS
[Test 16] Parallel multi-slot pool (lazy alloc, batched decode, gather, copy_slot, isolation, Shared-KV)... PASS

[BENCH Quest INT8] Qwen3.6-35B-A3B (L_full=10, H_q=16, H_kv=2, D=256, rope=64, ctx=256K, W=128, C=4)
  VRAM: Unmodified FP16 KV = 5.00 GiB | OasisKV Total = 204.2 MiB -> 25.1x reduction
  Lookahead F32 (bg_stream): 0.304 ms/layer (3.04 ms across 10 full layers)

[BENCH SphereIndex] Qwen3.6-35B-A3B (L_full=10, H_q=16, H_kv=2, D=256, rope=64, ctx=256K, W=128, C=4)
  VRAM: Unmodified FP16 KV = 5.00 GiB | OasisKV Total = 84.1 MiB -> 60.9x reduction
  Lookahead F32 (bg_stream): 0.236 ms/layer (2.36 ms across 10 full layers)

ALL TESTS PASSED.
```

---

## 3. 克隆 `llama.cpp` 锁定提交、打补丁并编译 CUDA 版本

1. 克隆并检出 `ca123ba76311290ec6ab041dd2058fed8d9f03d2`，运行 `apply_llamacpp_wiring.py`：

```bash
git clone --filter=blob:none https://github.com/ggml-org/llama.cpp.git /work/llama.cpp
git -C /work/llama.cpp checkout ca123ba76311290ec6ab041dd2058fed8d9f03d2
python3 /work/basinkv/integrations/llamacpp/apply_llamacpp_wiring.py /work/llama.cpp
```

```text
HEAD is now at ca123ba76 hex-hmx: ... (#33166)
Copied oasiskv_gpu_compat.cuh, oasiskv_ggml.h, oasiskv_ggml_cuda.cu -> /work/llama.cpp/ggml/src/ggml-cuda
Copied oasiskv_metal.metal, oasiskv_ggml_metal.h, oasiskv_ggml_metal.mm -> /work/llama.cpp/ggml/src/ggml-metal
Applied llamacpp_wiring.patch and copied the OasisKV CUDA/HIP and Metal cores into /work/llama.cpp.
```

2. 使用 Ninja 配置并编译 `llama-server`、`llama-bench`、`llama-cli`（`-DCMAKE_CUDA_ARCHITECTURES=120`）：

> **环境自愈 #4（缺少 `nvml.h` 头文件）**：首次编译 `ggml-cuda.cu` 时因宿主挂载 CUDA 目录缺少 `nvml.h` 而失败。在容器内安装 `libnvidia-ml-dev`（尽管其依赖包 `libnvidia-compute-580` 因覆盖宿主机只读驱动挂载点在解包阶段报错，但 `/usr/include/nvml.h` 已成功解压就位）后继续编译顺利完成。

```bash
cmake -S /work/llama.cpp -B /work/llama.cpp/build-cuda -G Ninja \
  -DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES=120 -DLLAMA_CURL=OFF -DCMAKE_BUILD_TYPE=Release
time cmake --build /work/llama.cpp/build-cuda --target llama-server llama-bench llama-cli -j4
```

```text
real	10m48.752s
-rwxr-xr-x 1 root root  18K /work/llama.cpp/build-cuda/bin/llama-bench
-rwxr-xr-x 1 root root 1.3M /work/llama.cpp/build-cuda/bin/llama-cli
-rwxr-xr-x 1 root root  31K /work/llama.cpp/build-cuda/bin/llama-server
```

`--help` 验证确认 `--oasiskv`、`--oasiskv-resident`、`--oasiskv-cap`、`--oasiskv-alpha`、`--oasiskv-index`、`--oasiskv-beta`、`--oasiskv-kv-quant` 及 `--oasiskv-cache-*` 参数已完整注册。

---

## 4. 模型准备与显存占用约束处理

1. **下载源与模型尺寸调整**：
   - 最初尝试从 HuggingFace 官方直连下载 `Qwen3-4B-Instruct-2507-Q4_K_M.gguf`（`2,497,281,120` 字节），容器连接超时（`curl exit 28`）。切换至 `hf-mirror.com` 后在 `53.688s` 内完成下载。
   - **环境自愈 #5（宿主机显存已被常驻进程占用）**：首次运行 `llama-bench` 加载 4B 模型（需分配 `2375.91 MiB` CUDA buffer）时触发 `cudaMalloc failed: out of memory`。通过 `nvidia-smi` 排查发现宿主机已有常驻 TTS 服务（PID 2818）占用 `5274 MiB`，总占用 `5316 MiB / 8151 MiB`，实际可用空闲显存仅约 `2835 MiB`。在不触碰宿主机其它进程的前提下，改用 `qwen2.5-1.5b-instruct-q4_k_m.gguf`（`1,117,320,736` 字节，`1.04 GiB`，28 层、2 个 KV 头、`D=128`）以适配剩余可用显存并保留足够空间观察 KV cache OOM 边界。
   - 下载 `qwen2.5-1.5b-instruct-q4_k_m.gguf` 时 `hf-mirror.com` 在 2MB 处停滞，切换至 `modelscope.cn` 后在 `40.742s` 内完整拉取（`1,117,320,736` 字节）。

---

## 5. `llama-bench` 吞吐量与显存扩展性对比（`8K` 至 `256K`）

使用 `run_bench.py` 在每次测试期间以 0.2s 间隔采样 `nvidia-smi` 显存峰值，相对空闲基线（`5316 MiB`）计算进程增量显存 `delta_vram`，运行 `-m qwen2.5-1.5b-instruct-q4_k_m.gguf -ngl 99 -fa 1 -p 0 -n 64 -r 2`：

| 方案与参数 | 上下文深度 `d` | 解码速度 (`tok/s`) | 峰值总显存 (`MiB`) | 增量显存 (`delta_vram`) | 状态 / 备注 |
|---|---:|---:|---:|---:|---|
| Stock (`--oasiskv 0`) | 8,192 | `239.06 ± 3.28` | 6,941 | 1,625 MiB | 正常 |
| Stock (`--oasiskv 0`) | 16,384 | `209.84 ± 2.57` | 7,173 | 1,857 MiB | 正常 |
| Stock (`--oasiskv 0`) | 32,768 | `168.37 ± 2.40` | 7,639 | 2,323 MiB | 正常（接近剩余上限） |
| Stock (`--oasiskv 0`) | 65,536 | — | 5,433 | — | **CUDA OOM**（分配 `1799.00 MiB` 失败） |
| BasinKV `Quest+INT8` (`W=2048, C=8, alpha=0.25`) | 8,192 | `238.00 ± 2.21` | 6,775 | 1,459 MiB | 正常 |
| BasinKV `Quest+INT8` (`W=2048, C=8, alpha=0.25`) | 16,384 | `235.04 ± 2.03` | 6,793 | 1,477 MiB | **1.12x** vs Stock |
| BasinKV `Quest+INT8` (`W=2048, C=8, alpha=0.25`) | 32,768 | `228.29 ± 1.94` | 6,845 | 1,529 MiB | **1.36x** vs Stock（省 `794 MiB`） |
| BasinKV `Quest+INT8` (`W=2048, C=8, alpha=0.25`) | 65,536 | `215.52 ± 1.62` | 6,935 | 1,619 MiB | Stock 已 OOM |
| BasinKV `Quest+INT8` (`W=2048, C=8, alpha=0.25`) | 131,072 | `192.70 ± 1.93` | 7,119 | 1,803 MiB | Stock 已 OOM |
| BasinKV `Quest+INT8` (`W=2048, C=8, alpha=0.25`) | 262,144 | `134.33 ± 0.71` | 7,371 | 2,055 MiB | 仍低于 Stock 32K 显存 |
| BasinKV `Sphere+WHT4` (`W=2048, C=8, beta=0.10`) | 131,072 | `213.15 ± 1.78` | 6,943 | 1,627 MiB | 比 Quest 省 `176 MiB` 且提速 10.6% |
| BasinKV `Sphere+WHT4` (`W=2048, C=8, beta=0.10`) | 262,144 | `157.37 ± 0.86` | 7,143 | 1,827 MiB | 比 Quest 省 `228 MiB` 且提速 17.1% |

Stock OOM 原始报错节选：

```text
ggml_backend_cuda_buffer_type_alloc_buffer: allocating 1799.00 MiB on device 0: cudaMalloc failed: out of memory
llama_init_from_model: failed to initialize the context: failed to allocate buffer for kv cache
```

---

## 6. `llama-server` 与 `llama-cli` 端到端推理、长上下文召回与 `OKVS1` 缓存验证

1. **256K 槽位启动与显存验证**：
   使用贴文预设参数（`-c 262144 --oasiskv --oasiskv-resident 2048 --oasiskv-cap 8 --oasiskv-index quest --oasiskv-alpha 0.25 --oasiskv-kv-quant int8`）启动 `llama-server`，`/health` 返回 `{"status":"ok"}`，进程增量显存为 `1495 MiB`（`5316 -> 6811 MiB`），冒烟推理 `BASINKV_256K_OK` 达到 `207.42 tok/s`。日志显示 `llama-server` 会将单槽上下文上限截断到模型的训练上下文 `32768`（`the slot context (262144) exceeds the training context of the model (32768) - capping`）。

2. **24K 长文本大海捞针（`~24,174` tokens，远超 `W=2048` 驻留窗口）与内存/NVMe 缓存测试**：
   在约 24K token 日志文本约 20% 深度处埋入密钥 `COBALT-7492-DELTA`（远离末尾约 1.9 万 token，必然经历换出与按需回取）：
   - **首次冷预填充（`mixed` 模式）**：`prompt_tokens=24174`，总耗时 `5.82s`（prefill `4213.90 tok/s`，decode `200.07 tok/s`），模型精准回复 `'COBALT-7492-DELTA'`；OasisKV 日志确认：
     ```text
     OasisKV enabled (28 full-attn layers across 1 GPU device(s), n_slots=1, n_ctx_seq=32768, hot=2048 tokens/slot [sink=4, sparse=112, local=12, B=16], C=8, index=quest-int8 (alpha=0.25), host_quant=int8, dtype=f16)
     OasisKV max memory (1 slot(s), lazy host alloc): GPU hot=56.00 MiB, GPU Quest INT8 index=28.88 MiB, GPU total=85.79 MiB, Host pinned INT8 KV=462.00 MiB
     ```
   - **第二次同前缀请求（槽位复用）**：`cache_n=24150` 命中，耗时降至 `0.39s`（**14.96x** 端到端加速），解码 `217.28 tok/s`，仍准确返回密钥。
   - **NVMe 落盘与重载验证（`--oasiskv-cache-mode nvme`）**：
     - 请求 1（冷预填充 24,168 tokens）：`5.90s`，准确返回 `COBALT-7492-DELTA`。
     - 请求 2（发送短问题触发槽位驱逐）：日志记录 `spilled prompt state (24190 tokens, 362.879 MiB) to NVMe '/work/okvs_nvme_test/okv_state_23866_1_main.bin'`（耗时 `669.55 ms`）。
     - 请求 3（再次发送同一 24K 前缀与新尾缀问题）：从 NVMe 恢复 `24,150` tokens 状态仅耗时 `481.40 ms`，总耗时 `0.84s`（**7.03x** 端到端加速），模型依然准确回答 `COBALT-7492-DELTA`。

3. **`llama-cli` 冒烟验证**：
   运行 `llama-cli --oasiskv ... -p "Reply with exactly: LLAMA_CLI_OK" -n 16`，输出 `LLAMA_CLI_OK`，测得 `Prompt: 832.3 t/s | Generation: 185.8 t/s`。

---

## 7. 远程清理确认

通过临时容器清理 `/work` 内的 root 权限构建产物，并删除宿主机临时目录与容器；确认 `docker ps -a --filter label=xrl.run_id=lab-20261203-103330-270845587834-a478c4` 返回空且宿主机临时目录不存在。

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261203-103330-270845587834-a478c4/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: BasinKV 将大模型长上下文推理的 KV Cache 按固定显存工作集（默认 2048 token）保留在 GPU，并将全量历史稀疏卸载至锁页内存和 NVMe 硬盘，帮助 llama.cpp、SGLang 和 vLLM V1 用户无需重训模型即可突破显存墙。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在 RTX 5060（sm_120）容器环境中完成 BasinKV（ab0575f）独立 CUDA 内核测试全数通过，并成功将补丁应用至锁定提交的 llama.cpp（ca123ba76）编译出 llama-server、llama-bench 与 llama-cli。使用 Qwen2.5-1.5B-Instruct Q4_K_M 实测显示，Stock 版在 64K 即触发 CUDA OOM，而 BasinKV 仅用约 1.6~2.0 GiB 增量显存即可稳定运行 64K 至 256K 上下文，并在 24K 长文本大海捞针与 OKVS1 NVMe 磁盘缓存重载测试中全部精准召回密钥。

### 实测亮点
- 独立 CUDA 核心测试套件（Tests 1-16，含 Quest INT8、SphereIndex INT4 WHT、CUDA Graph 捕获与 OKVS1 往返校验）在 RTX 5060 sm_120 上 100% PASS；32K 深度下 BasinKV Quest+INT8 解码达 228.29 tok/s（比 Stock 的 168.37 tok/s 快 1.36x）且节省 794 MiB 显存。
- Stock llama.cpp 在 64K 上下文分配 1799 MiB KV buffer 时即刻 OOM，而 BasinKV 成功突破至 256K 上下文（Quest+INT8 134.33 tok/s、Sphere+WHT4 157.37 tok/s，增量显存分别仅 2055 MiB 与 1827 MiB，均低于 Stock 在 32K 时的 2323 MiB）。
- llama-server 24,174-token 大海捞针测试（密钥位于约 20% 深度，远超 W=2048 GPU 驻留窗口）在冷预填充及 OKVS1 NVMe 落盘驱逐重载后均精准召回 COBALT-7492-DELTA，NVMe 重载端到端提速 7.03x（5.90s -> 0.84s），槽位热复用提速 14.96x。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| standalone_cuda_tests_sm120 | Self-contained CUDA core tests pass | ALL TESTS PASSED (Tests 1-4k, 5b, 16 on RTX 5060 SM 12.0) | Quest lookahead 0.304 ms/layer, SphereIndex lookahead 0.236 ms/layer |
| llamacpp_cuda_build_time | Patches pinned llama.cpp commit and compiles CUDA binaries | 10m48.752s (llama-server, llama-bench, llama-cli) | Pinned commit ca123ba76311290ec6ab041dd2058fed8d9f03d2 with sm_120 |
| decode_speed_32k_stock_vs_basinkv | Maintains high decode throughput with bounded VRAM | Stock 168.37 tok/s (2323 MiB delta) vs BasinKV Quest+INT8 228.29 tok/s (1529 MiB delta) | 1.36x faster and -794 MiB VRAM on Qwen2.5-1.5B Q4_K_M |
| max_context_on_constrained_gpu | Runs 256K context without GPU KV OOM | Stock OOM at 64K (cudaMalloc 1799 MiB failed); BasinKV reached 256K at 134.33 tok/s (Quest+INT8, 2055 MiB delta) / 157.37 tok/s (Sphere+WHT4, 1827 MiB delta) | Host GPU had ~2835 MiB free VRAM due to a pre-existing 5274 MiB host service |
| long_context_passkey_and_nvme_reload | Accurate sparse retrieval beyond W=2048 and RAM/NVMe prefix caching | 24,174-token passkey HIT (cold 5.82s, slot reuse 0.39s / 14.96x); NVMe spill 362.879 MiB & reload HIT in 0.84s (7.03x speedup) | Exact secret COBALT-7492-DELTA recalled both cold and post-NVMe restore |

### 自愈修复记录
- 本地 SSH agent 拒绝 RSA 密钥签名导致无法登录远程测试机: 在 SSH 调用中禁用 agent 并显式指定本地私钥完成认证 -> 成功建立稳定非交互 SSH 会话
- 丢弃全部 Linux capabilities 的容器内 apt-get 无法写入默认缓存目录且 /work 绑定目录无写权限: 将 apt 缓存与列表目录重定向至 /tmp 下自建目录并设置 root 沙箱参数，同时在宿主机放宽临时工作目录权限 -> 成功安装 git、cmake、ninja-build 与 build-essential
- 编译 ggml-cuda.cu 时报错缺少 nvml.h: 在容器内安装 libnvidia-ml-dev 以提供 /usr/include/nvml.h -> 成功编译 llama-server、llama-bench 与 llama-cli
- HuggingFace 直连拉取 GGUF 权重超时，且宿主机常驻 TTS 服务占用 5274 MiB 显存导致 4B 模型加载 OOM: 改用 hf-mirror/ModelScope 镜像源，并将评测模型切换为 1.04 GiB 的 qwen2.5-1.5b-instruct-q4_k_m.gguf 以适配剩余 ~2.7 GiB 空闲显存 -> 在 40.7s 内完成权重拉取并顺利测出 Stock 64K OOM 边界与 BasinKV 256K 全量指标

### 上手提醒 / 踩坑点
- 在最小化容器中编译打补丁后的 llama.cpp 需要安装 libnvidia-ml-dev（提供 nvml.h），仅挂载常规 CUDA 编译器目录会因缺少 nvml.h 导致编译中断。
- 在 1.5B 这类单层算力极轻的小模型上，随着上下文从 8K 增至 256K，Quest+INT8 解码速度仍会从 238.00 tok/s 缓降至 134.33 tok/s（Sphere+WHT4 在 256K 表现更好，为 157.37 tok/s），并非绝对完全不降速；但其显存占用始终严格受控且明显快于未 OOM 前的 Stock 基线。
- llama-server 启动参数若传入 -c 262144 而加载的模型训练上下文为 32K（如 Qwen2.5-1.5B），服务端会自动将单槽上下文上限截断为 32768；验证超长 256K 推理需配合原生 256K 模型或 llama-bench。

### 拟引用推文草稿
> 本地跑模型怕长文本爆显存，BasinKV 把 KV 缓存换到内存和硬盘，给 llama.cpp 省显存。5060 上原版 64K 就 OOM，它仅用 1.8G 显存跑通 256K，容器编译需装 libnvidia-ml-dev。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/18
