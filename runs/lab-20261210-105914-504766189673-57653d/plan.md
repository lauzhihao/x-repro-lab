# Hands-On Review Plan: Open-LLM-VTuber/Open-LLM-VTuber

- **Run ID**: `lab-20261210-105914-504766189673-57653d`
- **Target Repository**: `https://github.com/Open-LLM-VTuber/Open-LLM-VTuber`
- **Execution Node**: `ubuntu_rtx5060` (disposable Docker container based on `local/claude-tokyo:ubuntu24` with `--gpus all`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, bound only to loopback port 12393)
- **Visual Verification**: Local `ego-browser` sandbox (`Profile 1`) connected to `http://localhost:12393` over an SSH local port forward

## Deployment & Verification Steps

1. **Container & Toolchain Setup**:
   - Launch a disposable `local/claude-tokyo:ubuntu24` container with `/tmp/xrl-lab-20261210-105914-504766189673-57653d` mounted at `/work`.
   - Install user-space `uv`, `micromamba` (`git`, `ffmpeg`, `zstd`), and Linux `ollama` binary into `/work/tools`.
2. **Clone & Dependency Installation**:
   - Clone `Open-LLM-VTuber/Open-LLM-VTuber` recursively (`--recursive --depth 1`) to verify the `frontend` submodule and `live2d-models` assets are populated.
   - Install Python dependencies via `uv sync --frozen --no-dev` following the repository's `dockerfile` workflow, then clean temporary wheel cache and measure `.venv` disk usage.
3. **Local LLM Backend (Container-Isolated Ollama)**:
   - Start a self-contained Ollama server inside the container on `localhost:11434`, pull `qwen2.5:1.5b` (falling back to `qwen2.5:0.5b` or CPU inference if shared GPU free VRAM is insufficient), and measure generation throughput (`tokens/s`) and VRAM footprint.
4. **Open-LLM-VTuber Configuration & Launch**:
   - Inspect first-run config behavior (`conf.yaml`), configure `ollama_llm` with the pulled local model, keep default `sherpa_onnx_asr` (SenseVoice offline ASR) and `edge_tts` (noting online vs. offline TTS behavior), and start `uv run run_server.py`.
   - Measure cold startup time (including SenseVoice ONNX download), RAM usage, and inspect startup logs (including MCP tool server initialization).
5. **End-to-End Pipeline Testing**:
   - Verify HTTP endpoints (`/`, `/live2d-models/mao_pro/runtime/mao_pro.model3.json`, `/live2d-models/info`).
   - Run a TTS -> WAV -> `/asr` closed-loop test via `/tts-ws` and `ffmpeg` + `/asr` to verify speech synthesis and offline SenseVoice transcription.
   - Run WebSocket `/client-ws` interactive turns in Chinese and Japanese, recording TTFT/first-audio latency, total response latency, Live2D expression actions, and audio payload size.
   - Check offline TTS readiness (`pyttsx3_tts` / `sherpa_onnx_tts` / `piper_tts`) to document exact offline vs. online defaults.
6. **Live Web UI & Live2D Canvas Visual Check**:
   - Open `http://localhost:12393` in `ego-browser` (`Profile 1`), verify Live2D canvas rendering and console health, submit a Chinese chat message, and save screenshots to `/tmp/xrl-lab-20261210-105914-504766189673-57653d/out/screenshots/`.
7. **Cleanup & Reporting**:
   - Remove the disposable container, remote work directory, and SSH tunnel, then write `execution.md` and `result.json`.

## Expected Observable Behavior

- Server starts and listens on `localhost:12393` with Live2D `mao_pro` assets served cleanly.
- Local Ollama responds in Chinese and Japanese; `/client-ws` streams text, Live2D expression metadata, and audio chunks.
- `sherpa_onnx_asr` transcribes synthesized speech offline; Web UI renders the Live2D avatar and displays conversational replies.
