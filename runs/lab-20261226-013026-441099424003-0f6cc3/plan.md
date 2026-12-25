# Execution Plan: `mvanhorn/last30days-skill`

- **Run ID**: `lab-20261226-013026-441099424003-0f6cc3`
- **Target Repo**: `https://github.com/mvanhorn/last30days-skill`
- **Execution Route**: `prompt_cli` on local headless macOS CLI (no remote Docker container or GPU needed; the repository is pure Python >=3.12 with zero third-party runtime dependencies, plus optional Rust/Go components).

## Isolation & Privacy Controls
- All cloning, package installation tests, isolated config/home directories, and run outputs stay strictly inside `/tmp/xrl-lab-20261226-013026-441099424003-0f6cc3/work`.
- Never install globally, never read real user home configuration, never read browser cookies (always pass `--no-browser-cookies`), and disable macOS Keychain lookup so every run truly tests zero-config behavior.
- Clear optional paid-provider keys in the invocation subshell without inspecting the ambient environment.
- No GUI windows, no publishing flags, and no CAPTCHA/paywall/rate-limit bypasses. If any public source returns 403/429/bot challenge, record its graceful degradation honestly.

## Steps
1. **Clone & Inspect Metadata**: Shallow-clone `mvanhorn/last30days-skill`, record commit SHA, package version, declared runtime dependencies, and verify `skills/last30days/SKILL.md` and `skills/last30days/scripts/last30days.py`.
2. **Verify Claimed Install Path**: Test project-scoped `npx skills add mvanhorn/last30days-skill` (without global install flag) inside an isolated directory, verify installed tree layout, and confirm the installed script runs `--help` and passes the `run-python.sh` wrapper check.
3. **Zero-Config Diagnostics & Mock Smoke Test**: Run `--diagnose --include-research-backend`, `doctor --probe --json`, and a `--mock --emit=compact` smoke test using isolated home/config dirs and Keychain disabled. Test system Python first; fall back to Python 3.12 via `uv` if needed.
4. **Live Zero-Config Multi-Source Queries**:
   - Canonical README person query: `"Peter Steinberger"` (`--emit=json`, `--emit=compact`).
   - Company/broad tech query: `"OpenAI"` comparing `--quick` vs default profile (`--emit=json`).
   - Local output formats check: `--emit=html` (local file only, never published), `--emit=md`, `--emit=brief`.
   - Measure wall-clock times, total items, per-source item counts (Reddit, Hacker News, Polymarket, GitHub, and any active keyless extras), item date ranges, and per-source errors/degradations.
5. **Automated Eval Harness & Test Suite**:
   - Run `uv run --python 3.12 pytest tests/eval -x -s` (offline search-quality eval harness).
   - Run `uv run --python 3.12 pytest -n auto --dist worksteal` (full unit/contract test suite).
   - Optionally check `cargo test` inside `rust/` if time allows.
6. **Final Artifacts & Privacy Audit**: Write `execution.md` and `result.json`, validate JSON syntax, confirm no IP addresses, proxy URLs, API keys, tokens, or environment variable names appear in outputs, and ensure clean workspace state.

## Expected Observable Behavior
- Project-scoped skill install downloads `skills/last30days` without requiring global installation or API keys.
- Diagnostics report local backend and zero-config keyless sources (Reddit, Hacker News, Polymarket, GitHub, and optional extras).
- Live queries return recent (last ~30 days) scored items across multiple sources and render structured outputs (JSON, compact text, Markdown, HTML brief) ready for host-agent synthesis.
- Offline eval harness and test suite execute and report exact pass/fail counts.
