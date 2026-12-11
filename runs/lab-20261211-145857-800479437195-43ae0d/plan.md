# Evaluation Plan: SylphxAI/anymd

## Target
- **Repository**: `SylphxAI/anymd` (Rust-based local multi-format file-to-Markdown CLI and MCP server, MIT license, v8.5.19)
- **Execution Node & Container**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), running inside an isolated disposable Docker container (`local/claude-tokyo:ubuntu24`) with dropped capabilities, `no-new-privileges`, 8 CPUs, 16 GB RAM, and 256 PIDs limit, mounting only `/tmp/xrl-lab-20261211-145857-800479437195-43ae0d:/work`. No API keys or local AI agent credentials are mounted.

## Evaluation Phases & Expected Behavior

1. **Runtime Probe & Repository Clone**
   - Inspect available container toolchains (`git`, `node`, `npm`, `npx`, `python3`, `pip3`, `curl`, `tesseract`, `ffmpeg`, `ffprobe`).
   - Shallow-clone `https://github.com/SylphxAI/anymd.git` into `/work/anymd` to access official benchmark fixtures (`bench/files/`) and test fixtures (`test/fixtures/`).

2. **Installation & CLI Setup Verification**
   - Test `npx -y @sylphx/anymd --version`, `--help`, `doctor`, and `setup --dry-run` (verifying non-destructive MCP client detection).
   - Install `@sylphx/anymd` locally into `/work/npm-local` to inspect the prebuilt native Rust binary size and separate `npx` startup overhead from native binary speed.
   - If Python/`pip` is available, test `pip install anymd` inside an isolated virtual environment (`/work/venv`) and inspect the Python package/API.

3. **Multi-Format CLI Conversion & Throughput Benchmarks**
   - Convert representative fixtures across PDF (financial table `fed-h8.pdf`, borderless table `invoice-borderless.pdf`, academic paper `paper-ulam.pdf`, forms `form-w4.pdf`/`irs-w9.pdf`, figure PDF `figure-report.pdf`, scanned PDF `scanned-page.pdf`), Word (`.docx`), PowerPoint (`.pptx`), Excel (`.xlsx`), CSV, EPUB, HTML, and a synthetic PNG image.
   - Inspect generated Markdown for reading order, table reconstruction, page anchors, and front-matter headers.
   - Measure wall-clock time, output size/tokens, and peak RSS across all 14 `bench/files/` documents both sequentially and in a single batch invocation.
   - Test `--pages` + `--max-tokens` pagination, `anymd search` (literal + BM25 ranked fallback), stdin piping (`-`), and live URL extraction (`https://example.com`).

4. **Local MCP Server Protocol Verification (No API Key)**
   - Run a deterministic JSON-RPC 2.0 stdio test harness against `anymd mcp` (and verify bare `npx -y @sylphx/anymd` auto-starts MCP mode when stdin is piped).
   - Verify `initialize`, `notifications/initialized`, `tools/list` (`outline`, `read`, `search`, `inspect`), and `tools/call` across all four tools, including cursor pagination, `inspect` (`structure`), Pro gating boundary (`cite_check`), and directory confinement via `--allow-dir`.

5. **Cleanup & Artifact Generation**
   - Stop and remove the disposable remote container and clean `/tmp/xrl-lab-20261211-145857-800479437195-43ae0d` on `ubuntu-rtx5060`.
   - Write and validate `execution.md` and `result.json` locally under `/tmp/xrl-lab-20261211-145857-800479437195-43ae0d/out/`.
