# Hands-On Evaluation Plan: `cline/cline`

## Run Metadata
- **Run ID**: `lab-20261203-123557-150876708942-e484ff`
- **Target Repository**: `https://github.com/cline/cline`
- **Target Node**: `ubuntu_rtx5060` (NVIDIA GeForce RTX 5060, 8151 MiB VRAM, Driver `580.159.03`)
- **Final Container Image**: `local/claude-tokyo:ubuntu24` (switched from `node:22-slim` due to GitHub outbound timeouts; isolated with `--gpus all`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, ephemeral `--rm`)
- **Runtime Toolchain**: Node.js `v22.21.1` / npm `10.9.4` installed inside `/work/node22`, Ollama `0.40.19` with `qwen2.5:7b` (`q8_0` KV cache, flash attention) on `localhost:11434`, Cline CLI `3.0.76`, and `@cline/sdk` `0.2.2`.
- **Inference Isolation**: 100% self-contained local open-weights LLM inference inside the disposable container; zero personal API keys or AI login sessions mounted or passed.

## Executed Verification Steps
1. **Disposable Sandbox & Node 22 Setup**: Boot the isolated `local/claude-tokyo:ubuntu24` GPU container and install Node.js `v22.21.1` into `/work/node22`.
2. **Repository Verification**: Fetch `cline/cline` main archive, inspect `LICENSE` (Apache-2.0), verify multi-surface layout (`apps/cli`, `apps/vscode`, `apps/examples/desktop-app`, `sdk`, `docs`), check package metadata (`@cline/cli@3.0.76`, `claude-dev@4.1.28`, `@cline/sdk@0.2.2`), verify live GitHub API stats, and probe `cline.bot` connectivity.
3. **Cline CLI Installation & Unauthenticated Guard Check**: Run `npm i -g cline`, inspect `--help`, `auth --help`, `doctor`, and footprint, and verify unconfigured one-shot execution fails cleanly without hidden free model quota.
4. **Local Ollama Deployment on RTX 5060**: Download Ollama `0.40.19`, decompress `.tar.zst` using Node 22's built-in `zlib.createZstdDecompress()`, start local server on `localhost:11434`, pull and probe open-weights tool-calling models (`qwen3:4b`, `qwen2.5-coder:3b`, `qwen3-nothink`, and final `qwen2.5:7b` with `q8_0` KV cache).
5. **Headless CLI Verification**:
   - Check `cline auth --provider ollama ...` setup behavior vs direct `--provider ollama --model qwen2.5:7b` flags.
   - Test A (`--yolo -v`): Run Cline CLI headless against `/work/sample-project` (`calculator.js` + failing `test.js`) to test real file editing and bash command execution.
   - Test B (`--json --yolo`): Verify NDJSON structured event streaming and schema validity.
   - Test C (`history`): Inspect isolated `--data-dir` session storage and `cline history` behavior.
6. **`@cline/sdk` Programmatic Verification**: Install `@cline/sdk` in `/work/sdk-test`, inspect TypeScript declarations, and execute `verify-sdk.mjs` using `Agent`, `createTool`, and `agent.subscribe()` against local Ollama.
7. **Cleanup & Reporting**: Remove remote container and temporary directory, verify clean removal, and generate `execution.md` and `result.json` passing JSON and privacy checks.
