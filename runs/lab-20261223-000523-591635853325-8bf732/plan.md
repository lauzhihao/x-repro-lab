# Evaluation Plan: `jeffzyliu/dofile`

- **Run ID**: `lab-20261223-000523-591635853325-8bf732`
- **Repository**: `https://github.com/jeffzyliu/dofile` (MIT, alpha `0.1.0.dev1`, vendored OpenDTA Stata 14 engine)
- **Live Browser App**: `https://app.dofile.dev/` (Pyodide WebAssembly editor)

## Execution Environment
- **Compute Node**: `ubuntu_rtx5060` (SSH `ubuntu-rtx5060`)
- **Disposable Container**: `local/claude-tokyo:ubuntu24` launched with `--rm --name xrl-lab-20261223-000523-591635853325-8bf732 --label xrl.run_id=lab-20261223-000523-591635853325-8bf732 --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -v /tmp/xrl-lab-20261223-000523-591635853325-8bf732:/work -w /work`
- **Browser Sandbox**: `ego_web_sandbox` (`ego-browser nodejs`, blank `Profile 1`, TaskSpace `xrl-lab-20261223-000523-591635853325-8bf732`) for testing `app.dofile.dev`
- **Safety**: No host modifications outside `/tmp/xrl-lab-20261223-000523-591635853325-8bf732`, no credentials mounted, no `apt-get` inside `--cap-drop=ALL` container.

## Verification Steps
1. **Container Probe**: Check `python3`, `git`, `uv`, `pip`, `curl`, and CPU count inside the disposable container; bootstrap `uv` into `/work/.local/bin` if needed.
2. **Clone & Install**: Shallow-clone `jeffzyliu/dofile`, record commit SHA and vendored OpenDTA version, install source package with `[mcp]` and dev extras, and test PyPI installation with and without `--pre` in a separate venv.
3. **CLI Hands-On (`dofile run`)**:
   - Run the bundled `web/sample/analysis.do` and inspect exit code, log output, generated artifacts, and `--json` output.
   - Run a custom synthetic econometrics `.do` file (`regress`, `, robust`, `test`, `graph export`) and cross-check `e(b)`, `e(V)`, `e(r2)`, and `e(N)` against independent `numpy`/`scipy` calculations (`< 1e-6`).
   - Verify non-zero exit code (`1`) and JSON diagnostics on a failing `.do` file.
4. **Sandbox Confinement**: Verify blocked Stata commands (`shell`, `erase`, `cd`, `webuse`), write confinement to `--workdir`, read confinement without/with `--read-dir`, and `--unsafe` override.
5. **MCP Server (`dofile-mcp`)**:
   - stdio: inspect tools/resources (`dofile://commands`, `dofile://about`), `upload_file` overwrite guard, `run_do` JSON `e()`/`r()`, in-memory persistence, `describe_data`, `get_matrix`, `get_file`, `--timeout` Break recovery (`rc == 1`, data preserved), and `reset`.
   - HTTP: start `--http` server on localhost, call `start_session`, `run_do`, and `request_upload`, then stop cleanly.
6. **Test Suite & Lint**: Run `pytest -q -n auto tests`, `pytest -q -n auto tests_opendta/tests`, `pytest -q -m slow -n auto`, and `ruff format --check && ruff check`.
7. **Browser Editor**: Open `https://app.dofile.dev/` in `ego-browser` sandbox, measure Pyodide load time, verify `crossOriginIsolated`, run the bundled sample project, and save screenshots under `out/screenshots/`.
8. **Cleanup & Reporting**: Remove remote temp directory, confirm no leftover labeled containers, and finalize `execution.md` and `result.json`.

## Expected Observable Behavior
- Clean source and PyPI `--pre` installs (plain `pip install dofile` expected to fail because only pre-releases are published).
- Accurate Stata-syntax OLS and HC1 robust SE output matching `numpy`/`scipy` to `< 1e-6`.
- Sandbox blocks dangerous commands and out-of-scope file access while allowing `--read-dir` reads and `--unsafe` override.
- `dofile-mcp` exposes structured `e()`/`r()` JSON over stdio and HTTP with Break recovery preserving session data.
- Official test suite passes (with documented strict xfails for known OpenDTA gaps) and `app.dofile.dev` executes client-side via Pyodide with no account required.
