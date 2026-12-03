# 单卡8GB显存从零训练3.26亿参数语言模型及终端聊天

- **全局追踪 ID (`run_id`)**: `lab-20261203-175348-257556152634-926bde`
- **当前终态**: `failed`（实测结论: `failed`）
- **原帖链接**: https://x.com/dapeng667/status/2128425257556152634
- **原帖作者**: [@dapeng667](https://x.com/dapeng667)
- **原帖标题/主题**: 单卡8GB显存从零训练3.26亿参数语言模型及终端聊天
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-03T09:53:13.254Z` -> 结束 `2026-12-03T10:21:36.818Z`（耗时 **28.4 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `luka0x12/Lyra`（github_repo）
- **提炼验证目标**: Clone the repository and Lyra-326M-Instruct weights, install torch, sentencepiece, safetensors, and numpy, and run chat.py, generate.py, and pretrain_test.py locally on an 8GB VRAM NVIDIA GPU to verify model loading and terminal inference.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.91 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.08 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.06 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.19 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.04 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.03 | PASS (NO) |

## 二、执行计划

# Verification Plan: luka0x12/Lyra (Lyra-326M)

## Target Environment
- **Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`, NVIDIA GeForce RTX 5060 8GB VRAM)
- **Container**: Disposable Docker container (`local/claude-tokyo:ubuntu24`) with `--gpus all`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, mounted at `/tmp/xrl-lab-20261203-175348-257556152634-926bde:/work`.

## Deployment & Test Steps
1. **Container & Tooling Setup**: Start the disposable container, verify GPU access (`nvidia-smi`), Python, `git`, and `git-lfs` (installing missing CLI tools/Python packages inside the ephemeral container if needed).
2. **Clone Repositories & Weights**:
   - Clone `https://github.com/luka0x12/Lyra` to inspect full pipeline scripts (`chat.py`, `generate.py`, `pretrain_test.py`, `model.py`, `train.py`, `docs/architecture.md`) and verify the documented failure ledger & dataset files.
   - Clone `https://huggingface.co/luka0x12/Lyra-326M-Instruct` (with `git lfs`) and `https://huggingface.co/luka0x12/Lyra-326M-base` (if needed for `generate.py` / `pretrain_test.py`) to verify the README's exact "Running Locally" steps.
3. **Install Dependencies**: Install `torch`, `sentencepiece`, `safetensors`, `numpy` in a virtual environment inside `/work`.
4. **Functional & Performance Tests**:
   - Run `chat.py` (automated via PTY/expect or piped interactive session) with `Lyra-326M-Instruct` on RTX 5060 (8GB), verifying model loading, VRAM footprint, tokens/sec generation speed, context gauge UI, and multi-turn / identity responses.
   - Run `generate.py` and `pretrain_test.py` (testing base model or checking compatibility with instruct/base weights) to verify all claimed scripts.
   - Run a quick sanity check on `model.py` (parameter count verification ~326M) and optionally a short micro-benchmark/dry-run of training forward/backward memory footprint on 8GB VRAM if feasible without downloading multi-GB pretraining datasets.
5. **Cleanup**: Stop and remove the ephemeral container and temporary remote directory `/tmp/xrl-lab-20261203-175348-257556152634-926bde`.

## Expected Observable Behavior
- Both GitHub repo and Hugging Face weight repos clone cleanly.
- `chat.py` loads `Lyra-326M-Instruct` onto the 8GB RTX 5060 GPU well within 8GB VRAM, renders the terminal chat interface, and generates coherent responses with measurable tok/s throughput.
- Parameter count matches ~326M and `docs/architecture.md` documents the 9 failure-ledger bugs.

## 三、执行过程与自愈记录

（任务在产出完整执行记录前中止，请查看运行回放日志）

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261203-175348-257556152634-926bde/events.jsonl)

## 四、执行结果与实测数据

- 任务以 `failed` 结束（原因: `orchestrator_exit_0`），已执行无残留清理。
