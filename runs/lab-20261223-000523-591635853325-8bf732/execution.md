# Hands-On Evaluation Log: `jeffzyliu/dofile`

- **Run ID**: `lab-20261223-000523-591635853325-8bf732`
- **Repository**: `https://github.com/jeffzyliu/dofile` (`main` commit `18bb37b96272f1bbc03c2301864ffe6e9303db1a`, `2026-11-24T00:25:33Z`)
- **Vendored Engine**: OpenDTA `29a3b2879dd432c7b854c7cd96dfdfa1d8473989` (vendored `2026-11-16`, `28` patch files applied, Stata 14 syntax)
- **Compute Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), disposable Docker container `local/claude-tokyo:ubuntu24` (`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`)
- **Browser Sandbox**: `ego-browser` (`Profile 1`, TaskSpace `xrl-lab-20261223-000523-591635853325-8bf732`) for `https://app.dofile.dev/`

---

## 1. Container Probe & Tooling Bootstrap

Probed the disposable `local/claude-tokyo:ubuntu24` container (`uid=1000`, `16` host logical CPUs reported by `nproc`, `31Gi` RAM):

```text
python3: /usr/bin/python3
Python 3.12.3
git: MISSING
uv: MISSING
pip: MISSING
pip3: MISSING
curl: /usr/bin/curl (8.5.0)
tar: /usr/bin/tar (1.35)
nproc: /usr/bin/nproc
```

**Self-healing #1**: `git`, `uv`, and `pip` are absent in `local/claude-tokyo:ubuntu24`, and `apt-get` is skipped under `--cap-drop=ALL`. Bootstrapped standalone `uv 0.14.0` into `/work/.local/bin` via the official installer script (`5.26s`), and downloaded the `main` source archive tarball via `curl` + `tar` (`3.40s`).

```text
uv 0.14.0 (x86_64-unknown-linux-gnu)
uv_bootstrap_s=5.26
tarball_fetch_s=3.40
.python-version: 3.14
```

---

## 2. Source & PyPI Installation

### Source install (`uv sync --extra mcp --python 3.12`)
Note: `.python-version` targets `3.14`, while `pyproject.toml` requires `>=3.12`. Using the container's system CPython `3.12.3` worked cleanly:

```text
Using CPython 3.12.3 interpreter at: /usr/bin/python3.12
Creating virtual environment at: .venv
Resolved 60 packages in 0.71ms
   Building dofile @ file:///work/dofile
Prepared 57 packages in 10m 43s
Installed 57 packages in 43ms
uv_sync_s=643.70
```

Verified `dofile --help` (`{run}`) and `dofile-mcp --help` (`--http`, `--host`, `--port`, `--workdir`, `--read-dir`, `--file-limit`, `--public-url`, `--timeout`, `--max-sessions`, `--unsafe`).

### PyPI install (with and without `--pre`)
In a separate venv `/work/.venv-pypi`:

```text
uv pip install --python /work/.venv-pypi/bin/python "dofile[mcp]"
# Resolved 43 packages in 4m 38s
# Prepared 17 packages in 3m 48s
# Installed 43 packages in 13ms
# dofile==0.1.0.dev1 (wheel download: 2.7 MiB), mcp==2.3.0
exit_without_pre=0

uv pip install --python /work/.venv-pypi/bin/python --pre "dofile[mcp]"
pypi_pre_install_s=0.01
pypi_dofile_version=0.1.0.dev1
pypi_mcp_version=2.3.0
```

Note: The README states that standard `pip` requires `--pre` because only pre-release `0.1.0.dev1` is published. Standard `pip` was not present in the container, while `uv pip install "dofile[mcp]"` automatically allowed the pre-release without `--pre`.

---

## 3. CLI Execution (`dofile run`) & Numerical Verification

### 3.1 Bundled Sample (`web/sample/analysis.do`)
Copied `web/sample/*` to `/work/cli_sample` and ran:

```bash
dofile run /work/cli_sample/analysis.do --workdir /work/cli_sample --json /work/cli_sample/results.json
```

```text
sample_exit=0
sample_run_s=1.631
. regress wage age educ female
      Source |       SS           df       MS      Number of obs   =       500
       Model |  4827.16746         3  1609.05582   Prob > F        =    0.0000
    Residual |  3956.52906       496   7.9768731   R-squared       =    0.5496
       Total |  8783.69651       499  17.6025982   Root MSE        =    2.8243
         age |   .1064929   .0104691    10.17   0.000     .0859235    .1270622
        educ |   .8702212   .0395402    22.01   0.000     .7925343    .9479081
      female |  -.9074708   .2534544    -3.58   0.000    -1.405447   -.4094941
       _cons |   3.814012   .7730822     4.93   0.000     2.295092    5.332932
```

Also executed the `foreach` loop (`wage and age: correlation 0.305`, `wage and educ: correlation 0.665`), nested `do helpers.do`, custom `wagegap female` program (`difference: -1.17`), and `scatter wage educ`. JSON results captured `e(N)=500`, `e(r2)=0.5495599091635103`, `e(b)`, `e(V)`, and `r()` summary statistics.

### 3.2 Custom Econometrics Cross-Check vs `numpy`
Executed `/work/cli_custom/check_ols.do` (`set obs 200`, `set seed 42`, `gen x1 = rnormal()`, `gen x2 = runiform()`, `gen y = 3.5 + 2.0*x1 - 1.5*x2 + 0.5*rnormal()`, `save synth.dta, replace`, `regress y x1 x2`, `regress y x1 x2, robust`, `test x1 = 2`, `scatter y x1`, `graph export plot.png, replace`).

- Exit code: `0`, runtime: `< 2s`, PNG valid magic header (`23,953` bytes).
- Note: Because `test x1 = 2` ran after `regress`, `r(table)` was replaced by `test`'s `r()` scalars (`F=0.052697699378041384`, `p=0.8186720188707445`, `df=1`, `df_r=197`).

Independent double-precision `numpy` comparison against `synth.dta` (`float32` columns):

| Quantity | Max Absolute Diff vs `numpy` |
| --- | --- |
| `e(b)` coefficients (`x1, x2, _cons`) | `6.439e-15` |
| `e(V)` HC1 robust covariance matrix | `7.112e-17` |
| HC1 robust standard errors | `3.331e-16` |
| `e(r2)` | `1.110e-16` |
| `e(r2_a)` | `1.110e-16` |
| `e(N)` | exact (`200`) |

### 3.3 Error Exit Code & JSON Diagnostics
Ran `regress nonexistent_var x1`:

```json
{
  "rc": 111,
  "error": "variable nonexistent_var not found",
  "error_command": "regress nonexistent_var x1"
}
```
Process exited with code `1`.

---

## 4. Sandbox Confinement Checks

| Test Case | Exit Code | Stata `rc` | Outcome |
| --- | --- | --- | --- |
| `shell echo escaped` | `1` | `199` | Blocked (`command shell is disabled in the dofile sandbox`) |
| `erase dummy.dta` | `1` | `199` | Blocked (`dummy.dta` preserved) |
| `cd /tmp` | `1` | `199` | Blocked |
| `webuse auto` | `1` | `199` | Blocked |
| `save "/work/forbidden_escape.dta", replace` | `1` | `603` | Blocked (file not created) |
| `import delimited "/work/secret_dir/secret.csv", clear` (no `--read-dir`) | `1` | `603` | Blocked |
| Same read with `--read-dir /work/secret_dir` | `0` | `0` | Allowed |
| Write back to `/work/secret_dir/out.dta` with `--read-dir` | `1` | `603` | Blocked (`out.dta` not created) |
| `cd /tmp` with `--unsafe` | `0` | `0` | Allowed |
| `shell echo escaped` with `--unsafe` | `0` | `0` | Allowed (printed `escaped`) |

---

## 5. MCP Server Verification (`dofile-mcp`, `mcp==2.3.0`)

### 5.1 stdio Transport (`--timeout 3`, `--read-dir /work/dofile/web/sample`)
```text
stdio_connect_s: 0.557
tools: ['describe_data', 'get_file', 'get_matrix', 'reset', 'run_do', 'upload_file']
resources: ['dofile://about', 'dofile://commands']
commands_resource_len_chars: 3779 commands_count_est: 511
upload_file_1: {'name': 'notes.csv', 'bytes': 14}
upload_file_overwrite_blocked_is_error: True
run_do_1_rc: 0 e_N: 500 e_r2: 0.5495599091635103
run_do_1_r_table_present: True
run_do_1_files: [{'name': 'mcp_plot.png', 'status': 'created', 'bytes': 38149}]
run_do_2_persist_rc: 0 r_N: 500 r_mean: 20.90506
describe_data_keys: ['nobs', 'nvars', 'matched', 'offset', 'variables', 'more', 'filename'] vars_count: 6
get_matrix_eb: {'rows': ['y1'], 'cols': ['age', 'educ', 'female', '_cons'], 'data': [[0.10649285970960051, 0.8702212036272577, -0.9074707973910071, 3.814011960867589]]}
get_file_content_types: ['image'] is_error: False
break_rc: 1 break_elapsed_s: 3.01 break_err: --Break-- (the command did not finish within 3 seconds; the session keeps its data)
after_break_persist_rc: 0 r_N: 500
reset_result: {'status': 'reset'}
post_reset_describe: {'nobs': 0, 'nvars': 0, 'matched': 0, 'offset': 0, 'variables': [], 'more': 0, 'filename': None}
```

### 5.2 HTTP Transport (`--http --port 18765`)
```text
http_server_ready: True
http_tools: ['describe_data', 'get_file', 'get_matrix', 'request_download', 'request_upload', 'reset', 'run_do', 'start_session', 'upload_file']
start_session_token_len: 22 keys: ['session']
http_run_do_rc: 0 e_N: 50 e_r2: 0.917729 e_b: 1x2
request_upload_keys: ['url', 'method', 'max_bytes', 'expires_in_seconds', 'example'] has_http_url: True has_upload_path: True
http_server_stopped_rc: -15
```
Note: `run_do` summarizes matrices inline as dimensions (e.g., `"1x2"`) to keep agent context compact; full precision arrays are retrieved via `get_matrix`.

---

## 6. Official Test Suite & Lint

### Initial run (`pytest -n auto`) — Self-healing #2
With 16 host logical CPUs, `pytest -n auto` launched 16 workers whose default OpenBLAS thread pools exceeded the container's `--pids-limit=256`, causing `pthread_create failed: Resource temporarily unavailable` (`tests=1`, `opendta=3`, `slow=130`). `ruff` passed immediately on the same run.

**Fix**: Capped OpenBLAS/OMP/MKL/NumExpr thread pools to `1` thread per worker and ran pytest with `-n 4`.

### Final passing results
```text
pytest -q -n 4 tests                  -> 347 passed, 3 xfailed in 24.91s (exit 0, wall 25.15s)
pytest -q -n 4 tests_opendta/tests    -> 1097 passed, 13 skipped, 2 warnings in 41.75s (exit 0, wall 42.00s)
pytest -q -m slow -n 4                -> 107 passed, 3 warnings in 151.44s (exit 0, wall 151.66s)
ruff format --check                   -> 94 files already formatted (exit 0)
ruff check                            -> All checks passed! (exit 0)
```
Total across all three suites: **`1,551` passed, `3` xfailed, `13` skipped, `0` failed**.

---

## 7. Live Browser Editor (`https://app.dofile.dev/`)

Tested in `ego-browser` sandbox (`Profile 1`, TaskSpace `xrl-lab-20261223-000523-591635853325-8bf732`, closed via `task.finish({ keep: [] })`).

- **Cross-origin isolation**: `crossOriginIsolated: true`, `hasSharedArrayBuffer: true` (required for Pyodide Break interrupt buffer).
- **First-visit UX**: Displays a consent modal before downloading Pyodide (`"Download the engine? ... about 42 MB"` — observed `34 MB` core + `+ 7.7 MB of graphics after the start`). Zero login or account required.
- **Cold-start time**: `~40.3s` from clicking `"Download 42 MB"` to `"Ready"` (`Engine memory 136 MB`).
- **Execution time**: Clicking `Run` executed the full bundled `analysis.do` (500-row `.dta`, `describe`, `summarize`, `tabulate`, `tabstat`, `regress`, `foreach`, `do helpers.do`, `wagegap female`, `scatter wage educ`) in **`1.07s`**, producing regression coefficients identical to CLI (`N=500`, `R-squared=0.5496`, `age=.1064929`, `educ=.8702212`, `female=-.9074708`, `_cons=3.814012`) and rendering a `550x400` PNG scatter plot (`21,894` bytes).
- **Artifacts saved**:
  - `out/screenshots/app_dofile_loaded.png` (captured before Pyodide download dialog confirmation)
  - `out/screenshots/app_dofile_graph.png` (extracted rendered PNG scatter plot `data:` URL after `captureScreenshot` timed out twice post-Pyodide start)

---

## 8. Cleanup

Removed `/tmp/xrl-lab-20261223-000523-591635853325-8bf732` on `ubuntu-rtx5060` and confirmed no leftover containers with label `xrl.run_id=lab-20261223-000523-591635853325-8bf732`.
