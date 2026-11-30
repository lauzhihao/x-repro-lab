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
