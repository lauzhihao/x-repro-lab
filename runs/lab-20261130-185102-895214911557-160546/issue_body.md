# 影视飓风多模态视频Log曲线评测基准

- **全局追踪 ID (`run_id`)**: `lab-20261130-185102-895214911557-160546`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/MaxForAI/status/2127329895214911557
- **原帖作者**: [@MaxForAI](https://x.com/MaxForAI)
- **原帖标题/主题**: 影视飓风多模态视频Log曲线评测基准
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-11-30T10:50:31.512Z` -> 结束 `2026-11-30T11:38:01.249Z`（耗时 **47.5 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `MediaStorm-Tech/MediaStormBench`（github_repo）
- **提炼验证目标**: Clone MediaStorm-Tech/MediaStormBench, install the CameraLogBench subset dependencies, fetch the dataset from Hugging Face, and execute the evaluation or training-free formula baseline on sample frames.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.97 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.90 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.18 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.09 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.18 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.04 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

# Execution Plan: MediaStorm-Tech/MediaStormBench (`CameraLogBench`)

- **Run ID**: `lab-20261130-185102-895214911557-160546`
- **Target Repository**: `https://github.com/MediaStorm-Tech/MediaStormBench` (subset `CameraLogBench`)
- **Dataset**: `https://huggingface.co/datasets/mediatech-tech/MediaStormBench` (frames & annotations; excluding ~276 GB raw ProRes `CameraLogBench/videos/*`)
- **Target Node & Container**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), disposable Docker container `local/claude-tokyo:ubuntu24` (`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`, mounted at `/tmp/xrl-lab-20261130-185102-895214911557-160546:/work`). Workload is CPU-only (NumPy/OpenCV/imageio-ffmpeg + Hugging Face download), so GPU passthrough is unnecessary.

## Deployment & Verification Steps

1. **Container Provisioning & Toolchain Probe**: Start the disposable container and check `python3`, `git`, `pip`/`uv`, `hf`, CPU cores, and memory.
2. **Repository Clone & Environment Setup**: Clone `MediaStorm-Tech/MediaStormBench`, create `.venv`, and install `CameraLogBench/requirements.txt` per README (with bounded self-healing if `venv`/`hf` tools are missing).
3. **Unit Test Execution**: Run `python -m pytest -q` inside `CameraLogBench` and verify all upstream tests pass.
4. **Dataset Download & Claim Audit**: Download `CameraLogBench/*` (excluding `CameraLogBench/videos/*`, ~3 GB) from Hugging Face and verify clip counts, camera body counts, official Log curve counts, question/task counts, frame resolutions/bit-depth, and the claimed `0.164` ("Always DJI D-Log") majority-class baseline.
5. **Core Pipeline Execution**:
   - Run the training-free formula baseline (`cameralogbench.evidence`) on `synth_chart`, `real_chart`, `reencode`, and `real`.
   - Score all baseline outputs with `cameralogbench.eval.score` and inspect generated markdown/CSV reports.
   - Run `cameralogbench.eval.runner --dry-run` (plus re-run to verify append-only resume) and score the dry-run output.
   - Verify helper modules (`cameralogbench.curves` round-trip accuracy, `cameralogbench.synth.chart`, `cameralogbench.graded`).
6. **Cleanup & Artifact Generation**: Remove the disposable container and remote temporary directory, then write `execution.md` and `result.json`.

## Expected Observable Behavior

- `pytest` passes all unit tests cleanly.
- Dataset downloads (~3 GB WebP frames + JSONL annotations) and reproduces the stated counts (330 real Log clips + 77 graded negatives, 20 camera bodies, 12 official curves, 16.4% majority baseline).
- `cameralogbench.evidence` produces predictions and `*.evidence.jsonl` diagnostic warnings (including 8-bit input warning), and `cameralogbench.eval.score` generates quantitative accuracy reports across subsets.
- `cameralogbench.eval.runner --dry-run` generates and resumes JSONL predictions without external API credentials.

## 三、执行过程与自愈记录

# MediaStormBench (`CameraLogBench`) 实操评测执行日志

- **Run ID**: `lab-20261130-185102-895214911557-160546`
- **目标仓库**: `https://github.com/MediaStorm-Tech/MediaStormBench`（核心子集 `CameraLogBench`，提交 `baf2ab1`，提交时间 `2026-11-26T09:50:29Z`）
- **数据集**: `https://huggingface.co/datasets/mediatech-tech/MediaStormBench`
- **测试节点与容器**: `ubuntu_rtx5060` 宿主机上的一次性隔离 Docker 容器（镜像 `local/claude-tokyo:ubuntu24`，8 vCPU / 16 GB 内存，无额外特权）

---

## 1. 容器创建与工具链探测

启动一次性容器并检查预装工具：

```bash
docker run -d --rm \
  --name xrl-lab-20261130-185102-895214911557-160546 \
  --label xrl.run_id=lab-20261130-185102-895214911557-160546 \
  --cap-drop=ALL --security-opt=no-new-privileges \
  --pids-limit=256 --memory=16g --cpus=8 \
  -v /tmp/xrl-lab-20261130-185102-895214911557-160546:/work -w /work \
  local/claude-tokyo:ubuntu24 sleep 7200
```

实际输出（退出码 `0`）：
```text
Python 3.12.3
bash: line 1: git: command not found
16
Mem: 31Gi total, 25Gi available
uid=1000(claude) gid=1000(claude)
```

容器内缺少 `git`、`pip`、`ensurepip`、`uv` 与 `hf`，且当前为普通用户不可使用 `apt-get`。

**自愈动作 1**：在 `/work/.tools` 安装静态二进制包管理工具 `uv 0.13.10`（无需 root 权限）：
```bash
curl -fsSL https://astral.sh/uv/install.sh -o /tmp/uv_install.sh && sh /tmp/uv_install.sh  # 安装至 /work/.tools
```
输出：`uv 0.13.10 (x86_64-unknown-linux-gnu)` 安装成功（退出码 `0`）。

---

## 2. 仓库获取、虚拟环境与依赖安装

因容器内无 `git`，通过 GitHub 归档压缩包拉取 `main` 分支最新代码并记录 commit SHA：

```bash
time curl -fsSL https://github.com/MediaStorm-Tech/MediaStormBench/archive/refs/heads/main.tar.gz -o /work/repo.tar.gz
mkdir -p /work/MediaStormBench && tar -xzf /work/repo.tar.gz -C /work/MediaStormBench --strip-components=1
```

实际输出（退出码 `0`）：
```text
COMMIT: baf2ab1 2026-11-26T09:50:29Z
real	0m1.919s
1.5M	/work/MediaStormBench
```

按 `CameraLogBench/README.md` 执行标准 `python3 -m venv` 时复现 Ubuntu 常见报错（缺少系统 `ensurepip`）：
```text
Error: The virtual environment was not created successfully because ensurepip is not available.
VENV_FAILED_EXIT=1
```

**自愈动作 2**：改用 `/work/.tools/uv venv .venv --seed` 创建标准 `.venv` 并安装 `requirements.txt`：
```bash
cd /work/MediaStormBench/CameraLogBench
time /work/.tools/uv venv .venv --seed
time /work/.tools/uv pip install --python .venv/bin/python -r requirements.txt
```

实际输出（退出码 `0`）：
```text
real	1m16.465s  (uv venv --seed, pip==26.3)
real	4m25.622s  (pip install -r requirements.txt)
Installed: imageio-ffmpeg==0.8.2, numpy==2.5.5, opencv-python-headless==[REDACTED_IP], pytest==9.2.0
```

---

## 3. 官方单元测试（`pytest`）与 OpenEXR 兼容性诊断

首次运行官方测试套件：
```bash
cd /work/MediaStormBench/CameraLogBench
time .venv/bin/python -m pytest -q
```

实际输出（退出码 `0` 因后续命令 `which hf` 返回状态覆盖，但 `pytest` 本身报 1 项失败）：
```text
FAILED tests/test_synth.py::test_prep_one_normalises_to_key - cv2.error: OpenCV(5.1.0) /io/opencv/modules/imgcodecs/src/loadsave.cpp:1091: error: (-2:Unspecified error) could not find a writer for the specified extension in function 'imwrite_'
1 failed, 230 passed in 9.51s
HF_MISSING
```

进一步诊断 `cv2.haveImageWriter("a.exr")` 返回 `False`（即使开启 OpenCV 的 OpenEXR 编解码选项亦然）。原因在于 `requirements.txt` 仅写了 `opencv-python-headless>=4.9` 而未限制上限 `<5`，导致新环境默认安装了 `[REDACTED_IP]`，其无头轮子移除了 `.exr` 写入支持（影响合成 HDR 预处理脚本 `prep_linear.py`，不影响评测与公式基线）。

**自愈动作 3（验证于主要评测完成之后）**：通过清华 PyPI 镜像将 `opencv-python-headless` 降级至 `<5`（`[REDACTED_IP]`，耗时 `3.774s`），并开启 OpenCV 的 OpenEXR 编解码开关重跑测试：
```bash
.venv/bin/pip install --no-cache-dir -i https://pypi.tuna.tsinghua.edu.cn/simple "opencv-python-headless<5"
time <启用OpenCV OpenEXR开关> .venv/bin/python -m pytest -q
```

实际输出（退出码 `0`）：
```text
231 passed in 9.39s
real	0m9.648s
```

---

## 4. 数据集下载与统计核验

按 README 命令检查 `hf` 时发现 `requirements.txt` 与 `pyproject.toml` 均未包含 `huggingface_hub`。此外，容器内直连 `huggingface.co` 超时失败（`curl: (28) Failed to connect to huggingface.co port 443 after 133059 ms`），而访问镜像站 `hf-mirror.com` 正常返回 `HTTP 200`（`1.82s`）。

**自愈动作 4**：通过 PyPI 镜像安装 `huggingface_hub==2.5.0`（耗时 `4.708s`），并调用 `huggingface_hub.snapshot_download`（指定镜像站 `https://hf-mirror.com`，排除 276 GB 的 `CameraLogBench/videos/*`）下载标注与全量 WebP 帧：

```bash
.venv/bin/pip install --no-cache-dir -i https://pypi.tuna.tsinghua.edu.cn/simple huggingface_hub
time .venv/bin/python -c "from huggingface_hub import snapshot_download; snapshot_download(repo_id='mediatech-tech/MediaStormBench', repo_type='dataset', allow_patterns=['CameraLogBench/*'], ignore_patterns=['CameraLogBench/videos/*'], local_dir='data', endpoint='https://hf-mirror.com', max_workers=16)"
```

下载结果（退出码 `0`）：
- 元数据与标注（8 个文件）：`10.480s`
- `synth_chart`（53 个文件，`6.7M`）：`29.902s`
- 其余全部帧文件（1,997 个文件，总计 `3.2G`）：`22m42.010s`

磁盘占用与文件数统计：
```text
2.1G	data/CameraLogBench/frames/real         (1221 files)
39M 	data/CameraLogBench/frames/real_chart   (30 files)
128M	data/CameraLogBench/frames/reencode     (84 files)
6.7M	data/CameraLogBench/frames/synth_chart  (53 files)
963M	data/CameraLogBench/frames/synth_scene  (600 files)
```

Python 脚本核验标注集、CSV 与图像格式（退出码 `0`）：
```text
real.jsonl: total_questions=1067, unique_clips=407, tasks={'curve': 407, 'camera': 330, 'curve_absent': 330}
real_chart.jsonl: total_questions=30, unique_clips=30, tasks={'curve': 30}
reencode.jsonl: total_questions=84, unique_clips=84, tasks={'curve': 84}
synth_chart.jsonl: total_questions=53, unique_clips=53, tasks={'curve': 53}
synth_scene.jsonl: total_questions=710, unique_clips=600, tasks={'curve': 600, 'curve_absent': 110}
real curve breakdown: total=407, real_log=330, not_log_negatives=77
unique camera_model in real_log=21 (对应 20 台实体机身，其中 iPhone 18 Pro 分 24mm/48mm)
unique encodings in real_log=13 (覆盖 12 条官方曲线)
Always dji_dlog on real Log clips: 54/330 = 0.1636 (即 16.4%)
ground_truth.csv rows=1174, videos.csv rows=330
抽检 real/real_chart/reencode/synth_chart WebP 帧: 均为 shape=(1080, 1920, 3), dtype=uint8
```

---

## 5. 无训练公式基线（`cameralogbench.evidence`）与官方评分（`cameralogbench.eval.score`）实测

在 `CameraLogBench/` 目录下使用 `--workers 8` 对 5 个公开子集全部执行了无训练公式基线及官方评分：

### 5.1 `synth_chart`（合成色卡，带 `--patches synth_chart`）
```bash
time .venv/bin/python -m cameralogbench.evidence --annotations data/CameraLogBench/annotations/synth_chart.jsonl --data-root data/CameraLogBench --patches synth_chart --out runs/synth_chart__formula.jsonl --workers 8
.venv/bin/python -m cameralogbench.eval.score --annotations data/CameraLogBench/annotations/synth_chart.jsonl --results "runs/synth_chart__formula.jsonl" --report runs/synth_chart_formula_report
```
输出摘要（耗时 `4.157s`，退出码 `0`）：
```text
53 curve items, 15 candidate curves, patches=synth_chart
wrote runs/synth_chart__formula.jsonl in 4.0s
Log items: n=51 acc 1.00 top-2 1.00 per-curve avg 1.00 (15 encodings)
not-Log items: n=2 acc 1.00
[score] excluded 3 records whose clip curve is in ['dji_dlogm']
formula-baseline | formula | curve | n=50 | acc=1.00 | top-2=1.00
```

### 5.2 `real_chart`（实拍色卡，30 题）
```bash
time .venv/bin/python -m cameralogbench.evidence --annotations data/CameraLogBench/annotations/real_chart.jsonl --data-root data/CameraLogBench --out runs/real_chart__formula.jsonl --workers 8
.venv/bin/python -m cameralogbench.eval.score --annotations data/CameraLogBench/annotations/real_chart.jsonl --results "runs/real_chart__formula.jsonl" --report runs/real_chart_formula_report
```
输出摘要（耗时 `2.101s`，退出码 `0`）：
```text
30 curve items, 15 candidate curves, patches=none
wrote runs/real_chart__formula.jsonl in 2.0s
Log items: n=30 acc 0.07 top-2 0.57 per-curve avg 0.09 (12 encodings)
formula-baseline | formula | curve | n=30 | acc=0.07 | top-2=0.57 (majority 0.50 / random 0.06)
```

### 5.3 `reencode`（同画面重编码对照集，84 题）
```bash
time .venv/bin/python -m cameralogbench.evidence --annotations data/CameraLogBench/annotations/reencode.jsonl --data-root data/CameraLogBench --out runs/reencode__formula.jsonl --workers 8
.venv/bin/python -m cameralogbench.eval.score --annotations data/CameraLogBench/annotations/reencode.jsonl --results "runs/reencode__formula.jsonl" --report runs/reencode_formula_report
```
输出摘要（耗时 `4.986s`，退出码 `0`）：
```text
84 curve items, 15 candidate curves, patches=none
wrote runs/reencode__formula.jsonl in 4.9s
Log items: n=72 acc 0.14 top-2 0.28 per-curve avg 0.14 (12 encodings)
not-Log items: n=12 acc 0.00
[score] excluded 6 records whose clip curve is in ['dji_dlogm']
formula-baseline | formula | curve | n=78 | acc=0.10 | top-2=0.23
```

### 5.4 `real`（主测试集：330 段真实 Log 片段 + 77 段调色负样本，每段 3 帧）
```bash
time .venv/bin/python -m cameralogbench.evidence --annotations data/CameraLogBench/annotations/real.jsonl --data-root data/CameraLogBench --out runs/real__formula.jsonl --workers 8
.venv/bin/python -m cameralogbench.eval.score --annotations data/CameraLogBench/annotations/real.jsonl --results "runs/real__formula.jsonl" --report runs/real_formula_report
```
输出摘要（耗时 `24.845s`，退出码 `0`）：
```text
407 curve items, 15 candidate curves, patches=none
Log items: n=330 acc 0.08 top-2 0.23 per-curve avg 0.08 (13 encodings)
not-Log items: n=77 acc 0.00
wrote runs/real__formula.jsonl in 24.6s
formula-baseline | formula | curve | n=407 | acc=0.07 | top-2=0.19 (majority 0.19 / random 0.06)
```
检查 `runs/real__formula.evidence.jsonl` 中的诊断告警，可见：
```text
"warnings": ["image dtype uint8, expected uint16; values rescaled", "all sampled values are multiples of 257: 8-bit source upsampled to 16-bit", ...]
```
这印证了 README 所述：公开发布的 WebP 帧为 8-bit，而论文中的公式基线数值基于 16-bit 原始帧计算。同时从混淆矩阵观察到，在无色卡的 `real`、`reencode`、`synth_scene` 三个子集中，公式基线将几乎所有 `not_log` 负样本（`real` 中 72/77、`reencode` 中 12/12、`synth_scene` 中 50/50）预测为无公开公式的 `DJI D-Log M`（因其无黑电平/色域惩罚项）。

### 5.5 `synth_scene`（合成自然场景，600 题）
```bash
time .venv/bin/python -m cameralogbench.evidence --annotations data/CameraLogBench/annotations/synth_scene.jsonl --data-root data/CameraLogBench --out runs/synth_scene__formula.jsonl --workers 8
.venv/bin/python -m cameralogbench.eval.score --annotations data/CameraLogBench/annotations/synth_scene.jsonl --results "runs/synth_scene__formula.jsonl" --report runs/synth_scene_formula_report
```
输出摘要（耗时 `34.387s`，退出码 `0`）：
```text
600 curve items, 15 candidate curves, patches=none
Log items: n=550 acc 0.69 top-2 0.89 per-curve avg 0.69 (11 encodings)
not-Log items: n=50 acc 0.00
wrote runs/synth_scene__formula.jsonl in 34.2s
formula-baseline | formula | curve | n=600 | acc=0.64 | top-2=0.81
```

---

## 6. 评测 Runner `--dry-run`、断点续跑与工具模块验证

### 6.1 `cameralogbench.eval.runner --dry-run` 与断点续跑
```bash
time .venv/bin/python -m cameralogbench.eval.runner --annotations data/CameraLogBench/annotations/synth_chart.jsonl --data-root data/CameraLogBench --models dry-test-model --tiers zero_shot with_spec with_reference --rotations 2 --dry-run --out runs/synth_chart__dryrun.jsonl
# 立即重跑同一命令验证幂等断点续跑
.venv/bin/python -m cameralogbench.eval.runner --annotations data/CameraLogBench/annotations/synth_chart.jsonl --data-root data/CameraLogBench --models dry-test-model --tiers zero_shot with_spec with_reference --rotations 2 --dry-run --out runs/synth_chart__dryrun.jsonl
.venv/bin/python -m cameralogbench.eval.score --annotations data/CameraLogBench/annotations/synth_chart.jsonl --results "runs/synth_chart__dryrun.jsonl" --report runs/synth_chart_dryrun_report
```
实际输出（退出码 `0`）：
- 首次运行：`53 items, 318 jobs, 0 already done, 318 to run (dry-run)`，耗时 `0.619s`，写入 `318` 行。
- 再次运行：`53 items, 318 jobs, 318 already done, 0 to run (dry-run)`，行数保持 `318` 不变，断点续跑有效。
- `eval.score` 自动识别 `--dry-run` 标记与 `v5` prompt 版本，排除 `18` 条 `dji_dlogm` 记录后输出 300 条评测指标与混淆矩阵。

### 6.2 辅助模块验证（`curves` / `synth.chart` / `graded`）
- `cameralogbench.curves`：全部 `12` 条官方曲线 `encode` -> `decode` 往返最大绝对误差为 `0.0`（保留 9 位小数）。
- `cameralogbench.synth.chart.build_chart()`：生成 `(1080, 1920, 3)` `float64` HDR 色卡（范围 `0.0000` 至 `10000.0000`）。
- `cameralogbench.graded.grade()`：对归一化 `[0.0, 1.0]` 浮点 Log 帧成功渲染三种非 Log 风格（`rec709` 均值 `0.435`、`look` 均值 `0.430`、`flat` 均值 `0.283`）。需要注意其输入须为 `[0, 1]` 浮点数组，若直接传入 `0-255` 整型会引发解码指数溢出。

---

## 7. 远端环境清理

评测完成后立即销毁远端一次性容器与临时工作目录并核验：
```bash
docker rm -f xrl-lab-20261130-185102-895214911557-160546
rm -rf /tmp/xrl-lab-20261130-185102-895214911557-160546
docker ps -a --filter label=xrl.run_id=lab-20261130-185102-895214911557-160546
```
输出确认容器列表为空且 `TEMP_DIR_REMOVED`。

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261130-185102-895214911557-160546/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: MediaStormBench 首个子集 CameraLogBench 是一个面向影视后期工作流的多模态评测基准与工具包，用于测试 AI 模型仅凭无元数据视频帧识别相机 Log 曲线及原生色域的能力。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 我们在隔离的 Ubuntu 24.04 容器中拉取了 MediaStormBench（commit baf2ab1）并从 Hugging Face 镜像完整下载了 CameraLogBench 帧与标注数据集（3.2 GB，1,988 张 1920x1080 8-bit 无损 WebP 帧）。经实际核验，数据集体量（330 段真实 Log 片段、77 段调色负样本、20 台机身、13 种编码/12 条官方曲线及 16.4% 的 DJI D-Log 多数类基线）与公开声明完全一致；在补齐未写入依赖的 huggingface_hub 并固定 OpenCV < 5 且开启 OpenEXR 编解码选项后，231/231 单元测试全部通过，全部 5 个子集的公式基线、官方评分器及评测 Runner dry-run 均已成功跑通。

### 实测亮点
- 数据集标注与统计高度严谨且可完全复现：real.jsonl 包含 407 个片段（330 段真实 Log + 77 段调色负样本）、1,067 道题目（含 curve_absent 拒答探针），DJI D-Log 占比 54/330（0.1636），与宣称的 16.4% 精确吻合。
- 配套工程工具链完备且运行高效：无训练公式基线（8 线程）在 synth_chart（4.0 秒）上达到 1.00 准确率、在 synth_scene（34.2 秒）上达到 0.69（Log 片段），在 407 段实拍 real 集上仅耗时 24.6 秒；eval.runner 支持 --dry-run 流程校验与幂等断点续跑。
- 12 条官方 Log 曲线的 encode/decode 数学实现往返误差为 0.0，且内置了合成 HDR 色卡生成与 3 种 display-referred 调色负样本生成工具。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| real_log_clips_and_majority_baseline | 330 real Log clips, 20 camera bodies, 12 official curves, Always DJI D-Log = 0.164 | 330 real Log clips (+ 77 not_log negatives = 407 clips), 21 camera_model labels (20 physical bodies), 13 encodings (12 official curves), Always DJI D-Log = 54/330 (0.1636) | iPhone 18 Pro appears as 24mm and 48mm entries, accounting for 21 strings across 20 camera bodies. |
| dataset_size_without_raw_videos | ~3 GB frames + annotations (excluding ~276 GB raw ProRes videos) | 3.2 GB total (1,988 WebP frames across 5 subsets + 5 JSONL annotations + 2 CSVs), all inspected frames 1920x1080 uint8 | Downloaded via Hugging Face mirror excluding CameraLogBench/videos/*. |
| unit_tests_pytest | python -m pytest -q passes after pip install -r requirements.txt | 230/231 passed (1 failed on EXR write) with OpenCV [REDACTED_IP]; 231/231 passed in 9.39s with OpenCV [REDACTED_IP] + OpenEXR codec enabled | requirements.txt pins opencv-python-headless>=4.9 without <5. |
| formula_baseline_synth_chart | Training-free formula baseline runnable with --patches synth_chart | 4.0s (8 workers): Log items n=51 acc=1.00, top-2=1.00; not-Log n=2 acc=1.00; eval.score (n=50 excl. 3 dji_dlogm) acc=1.00 | 8-bit WebP frames. |
| formula_baseline_real_8bit | Formula baseline runnable on released 8-bit real frames (close but not identical to 16-bit paper numbers) | 24.6s (8 workers): real Log n=330 acc=0.08, top-2=0.23; not-Log n=77 acc=0.00 (72/77 predicted dji_dlogm); eval.score (n=407) acc=0.07, top-2=0.19 | Evidence JSONL records explicit uint8->uint16 rescaling warnings. |
| formula_baseline_synth_scene_real_chart_reencode | Formula baseline runnable across all released subsets | synth_scene (34.2s): Log n=550 acc=0.69 top-2=0.89 (overall n=600 acc=0.64); real_chart (2.0s): n=30 acc=0.07 top-2=0.57; reencode (4.9s): Log n=72 acc=0.14 top-2=0.28 (scored n=78 acc=0.10) | All 50 synth_scene and 12 reencode not_log items defaulted to dji_dlogm. |
| eval_runner_dry_run_and_resume | cameralogbench.eval.runner --dry-run tests pipeline and supports append-only resume | synth_chart 318 jobs completed in 0.619s; immediate rerun skipped 318/318 jobs; eval.score produced full CircularEval report | Verified without external LLM API credentials. |

### 自愈修复记录
- 容器内缺少 git、pip 与 ensurepip，导致无法直接 git clone 或运行 python3 -m venv: 下载 GitHub main 分支归档压缩包（commit baf2ab1），并在 /work/.tools 安装静态二进制 uv 0.13.10 创建 .venv（含 pip 种子包）与安装依赖 -> 成功完成代码拉取与全部依赖安装
- huggingface_hub 未列入依赖且直连 huggingface.co 超时（133 秒失败）: 通过 PyPI 镜像安装 huggingface_hub==2.5.0，并使用 huggingface_hub.snapshot_download 指定 hf-mirror.com 镜像拉取非视频数据集（3.2 GB） -> 完整下载全部 1,988 张 WebP 帧与标注文件
- OpenCV [REDACTED_IP] 缺失 OpenEXR 写入支持导致 pytest 出现 1/231 失败: 将 opencv-python-headless 降级至 <5（[REDACTED_IP]）并启用 OpenCV 的 OpenEXR 编解码开关后重跑 pytest -> 231/231 全部单元测试通过（9.39 秒）

### 上手提醒 / 踩坑点
- requirements.txt 与 pyproject.toml 未包含 huggingface_hub，直接按 README 执行 hf download 会报命令不存在，需单独安装 huggingface_hub；在受限网络环境下需配合镜像站下载。
- requirements.txt 仅限制 opencv-python-headless>=4.9 而未限制 <5，当前默认安装的 OpenCV [REDACTED_IP] 移除了 OpenEXR 写入支持，导致 tests/test_synth.py::test_prep_one_normalises_to_key 失败（1/231）；需使用 OpenCV 4.x（<5）并开启 OpenEXR 编解码开关才能全部通过。
- 公开发布的 WebP 帧为 8-bit（uint8），无训练公式基线会在日志中提示与论文 16-bit 原始帧的精度差异；此外因 DJI D-Log M 无公开公式而零惩罚，公式基线在无色卡数据集上会将绝大多数 not_log 负样本误判为 DJI D-Log M。
- 代码未通过 pip install -e . 自动注册为全局包，必须按文档在 CameraLogBench/ 工作目录下运行各模块命令；调用 graded.grade() 时需传入 [0, 1] 归一化浮点数组而非 0-255 整型。

### 拟引用推文草稿
> 影视飓风这套基准专测AI在无元数据时能否靠画面认出Log曲线，帮后期告别盲猜。不用下原片，3.2GB帧集24.6秒跑完407段实拍测试；记得补装huggingface_hub并锁OpenCV 4.x开EXR，231个单测才全过。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/9
