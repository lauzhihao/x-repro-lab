# Evaluation Plan: `SylphxAI/anymd`

## Target Repository & Claims
- **Repository**: `SylphxAI/anymd` (Rust local MCP server and CLI for multi-format file-to-Markdown conversion, no API key required).
- **Key Claims to Verify**:
  1. Zero-friction local setup via `npx -y @sylphx/anymd setup` (and `pip`/`uvx`/native binary distribution).
  2. Fast local multi-format conversion (PDF, Word `.docx`, PowerPoint `.pptx`, Excel `.xlsx`, CSV, EPUB, HTML/web URLs, images/OCR, audio/video metadata/subtitles) with clean reading order, Markdown tables, and `<!-- page N -->` page anchors.
  3. Token budget control (`max_tokens`) with cursor pagination and selective page ranges (`pages`).
  4. Cross-file/folder search (`search`) with literal matching and ranked fallback.
  5. Standard stdio MCP server exposing `outline`, `read`, `search`, and `inspect` tools (and verifying free vs Pro gating and directory allowlist enforcement).

## Execution Environment
- **Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), inside a disposable Docker container (`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`) mounting `/tmp/xrl-lab-20261211-144951-319719616891-b1a3af:/work`.
- **Container Image**: Primary `local/claude-tokyo:ubuntu24` (with `node:22-slim` / `python:3.12-slim` fallback if needed).

## Test Matrix & Expected Observables
1. **Environment & Install**: Probe available runtimes (`node`, `npm`, `npx`, `python3`, `git`, `curl`, `tesseract`, `ffmpeg`/`ffprobe`), measure `npx -y @sylphx/anymd --version` cold start, inspect `anymd doctor` and isolated `anymd setup --client cursor,claude-code,codex`, and check PyPI (`pip`/`uvx`) availability.
2. **Test Corpus**: Shallow-clone `SylphxAI/anymd` into `/work/anymd` to test official fixtures in `bench/files/`, `test/fixtures/`, and `bench/media/`.
3. **CLI Conversion & Timing**: Run timed conversions across academic multi-column PDF, borderless/financial table PDFs, `.docx`, `.pptx`, `.xlsx`, `.csv`, `.epub`, `.html`, live HTTPS URL, scanned PDF (OCR behavior), and audio/video fixture; measure per-file and batch timing, exit codes, byte/line counts, and inspect excerpts for reading order, tables, and page anchors.
4. **Budget & Search**: Test `--max-tokens` truncation + continuation cursor, `--pages` range selection, and `anymd search` (both exact literal and natural-language ranked fallback).
5. **MCP Server (stdio JSON-RPC)**: Test `initialize`, `tools/list`, `outline`, `read` with `max_tokens` + `cursor`, `read` on a directory, `search`, `inspect` (free vs Pro behavior), and `--allow-dir` path confinement.
6. **Cleanup**: Confirm container removal and delete remote `/tmp/xrl-lab-20261211-144951-319719616891-b1a3af`.
