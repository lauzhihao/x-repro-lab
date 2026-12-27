# Hands-On Evaluation Plan: Panniantong/Agent-Reach

Run ID: `lab-20261228-005930-988572197079-a76964`  
Target repository: `https://github.com/Panniantong/Agent-Reach` (`main`, `v1.6.3`, MIT License)

## Environment & Isolation
- **Node**: `ubuntu_rtx5060` remote host (`ubuntu-rtx5060`), running all repository code inside a disposable Docker container.
- **Image**: `local/claude-tokyo:ubuntu24` (overriding default command with `sleep infinity` for interactive CLI testing).
- **Container Constraints**: `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`, mounted scratch directory at `/work`, working directory `/work`, isolated user-space home directory under `/work/home`.
- **Safety Boundaries**: No host OS changes outside the scratch directory, no mounted credentials or personal sessions, no automated login or CAPTCHA bypass attempts. Read-only unauthenticated smoke tests only.

## Deployment & Verification Steps
1. **Baseline Tool Probe**: Verify availability and versions of `python3`, `pip3`, `uv`, `git`, `curl`, `node`, `npm`, `gh`, and `ffmpeg` inside the container. Install user-space `uv` under `/work[REDACTED_PATH]/bin` if missing, and fall back to source tarball download if `git` is missing.
2. **Clone & Install**: Clone `Panniantong/Agent-Reach` into `/work/Agent-Reach`, create an isolated Python virtualenv at `/work/venv`, and perform an editable install with `[dev]` dependencies (avoiding the unrelated PyPI package named `agent-reach`).
3. **CLI Setup & Diagnostics**: Run `agent-reach version`, `agent-reach setup`, `agent-reach skill`, `agent-reach channels`, and `agent-reach doctor --text`. Record JSON outputs, default channel activation, and timing.
4. **Unit Test Suite**: Execute `pytest -q` in `/work/Agent-Reach` and record pass/fail/skip counts and runtime.
5. **Unauthenticated Live Smoke Tests**: Time each call and record `ok`, `backend`, item counts, error codes, and trimmed payload previews:
   - **GitHub (default)**: repository search, repository read, and unified URL auto-routing (`agent-reach read`).
   - **V2EX (default)**: hot topics listing and full topic+replies read.
   - **YouTube (default)**: video search, metadata lookup, and subtitle extraction on public captioned video(s).
   - **Bilibili (default)**: unauthenticated search/info and unauthenticated subtitle request (verifying graceful `NEED_LOGIN` handling).
   - **Web (default)**: web search and page read.
   - **Reddit (optional)**: anonymous `public-web` fallback for search/read without enabling browser tools, plus a site-only action (`subreddit`) to confirm error handling.
   - **Xueqiu / Twitter / XiaoHongShu (optional/experimental)**: unauthenticated read/search checks to inspect whether public fallback or graceful setup/login errors occur.
6. **Cleanup**: Remove the disposable container and temporary remote scratch directory, then confirm zero leftover containers with the run label.

## Expected Observable Behavior
- Every CLI command outputs a single JSON object with `schema_version`, `ok`, and structured `items` or `error` (`code`, `message`, `hint`).
- Default public channels (`github`, `youtube`, `v2ex`, `web`, and non-subtitle `bilibili` queries) succeed without API keys or platform logins.
- Login-gated actions fail cleanly with `NEED_LOGIN` or `NEED_SETUP` and actionable hints rather than crashing or attempting bypasses.
