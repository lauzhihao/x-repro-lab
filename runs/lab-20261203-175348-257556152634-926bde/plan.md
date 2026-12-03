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
