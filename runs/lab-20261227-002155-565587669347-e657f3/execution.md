# Execution Log: `fastapi/typer` (Typer 0.30.0 `Literal` in `list` and `tuple`)

## Run Context
- Run ID: `lab-20261227-002155-565587669347-e657f3`
- Host / Route: `ubuntu_rtx5060` (`ubuntu-rtx5060`), disposable Docker container (`--rm --label xrl.run_id=lab-20261227-002155-565587669347-e657f3 --name xrl-lab-20261227-002155-565587669347-e657f3 --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`)
- Container Image: `local/claude-tokyo:ubuntu24` (`User=1000:1000`, overridden entrypoint with `bash -c`)
- Runtime: Python `3.12.3`, `uv 0.14.0`

## 1. Remote Workspace & Tooling Probe
Created `/tmp/xrl-lab-20261227-002155-565587669347-e657f3` (`chmod 777`) and checked pre-installed tools inside the disposable container:
```text
python3: /usr/bin/python3
git: MISSING
uv: MISSING
curl: /usr/bin/curl
Python 3.12.3
/usr/bin/python3: No module named pip
venv: OK
curl 8.5.0 (x86_64-pc-linux-gnu)
```
- **Self-healing #1**: `uv`, `pip`, and `git` were absent in `local/claude-tokyo:ubuntu24`, so we installed `uv 0.14.0` into `/work/.local/bin` via `https://astral.sh/uv/install.sh` and used GitHub API + tag tarballs via `curl` for source inspection.

## 2. Isolated Installation of Typer 0.30.0
Initialized `/work/demo-app` with `uv init --no-readme --name typer-demo` and ran `uv add "typer==0.30.0"`.

- **Self-healing #2**: The initial `uv add "typer==0.30.0"` stalled after 120s while downloading `pydantic-core==2.50.5` and `pygments==2.21.1` from `files.pythonhosted.org` (12 of 14 packages cached; `pypi.org/pypi/typer/json` timed out after 15s at 69,616 / 172,201 bytes, `pypi.org/simple/typer/` timed out at 0 bytes, while `api.github.com` returned HTTP 200 in `0.616s`). Terminated the stuck container, probed public PyPI mirrors:
```text
tsinghua: 200 0.100821s
aliyun: 200 0.104956s
```
Re-ran `uv sync --default-index https://pypi.tuna.tsinghua.edu.cn/simple`, which completed cleanly:
```text
Resolved 14 packages in 1.00s
Downloading pydantic-core (2.2MiB)
Downloading pygments (1.2MiB)
Prepared 12 packages in 216ms
Installed 13 packages in 6ms
uv_sync_real_s=1.253
```
Verified versions and runtime dependencies (notably no `click` dependency in Typer 0.30.0; backed by `pydantic>=2.5.3`):
```text
typer: 0.30.0
deps: ['pydantic>=2.5.3', 'shellingham>=1.3.0', 'rich>=13.8.0', 'annotated-doc>=0.0.2', 'colorama; platform_system == "Windows"']
Typer version: 0.30.0
```
Recent GitHub releases observed:
```text
0.30.1 2026-12-26T13:11:05Z
0.30.0 2026-12-26T11:52:45Z
0.29.5 2026-12-18T15:47:43Z
0.29.4 2026-12-16T19:26:04Z
```

## 3. README Minimal Example (`typer main.py run`)
Created `/work/demo-app/main.py`:
```python
def main(name: str):
    print(f"Hello {name}")
```

Results:
- `.venv/bin/typer main.py run` (exit `2`):
```text
Usage: typer [PATH_OR_MODULE] run [OPTIONS] {name}
Try 'typer [PATH_OR_MODULE] run --help' for help.
╭─ Error ──────────────────────────────────────────────────────────────────────────────────────────╮
│ Missing argument 'name'.                                                                         │
╰──────────────────────────────────────────────────────────────────────────────────────────────────╯
```
- `.venv/bin/typer main.py run --help` (exit `0`):
```text
 Usage: typer [PATH_OR_MODULE] run [OPTIONS] {name}
 Run the provided Typer app.
╭─ Arguments ──────────────────────────────────────────────────────────────────────────────────────╮
│ *    name      <str>  [required]                                                                 │
╰──────────────────────────────────────────────────────────────────────────────────────────────────╯
╭─ Options ────────────────────────────────────────────────────────────────────────────────────────╮
│ --help        <bool>  Show this message and exit.                                                │
╰──────────────────────────────────────────────────────────────────────────────────────────────────╯
```
- `.venv/bin/typer main.py run Camila` (3 consecutive runs, all exit `0`):
  - Output: `Hello Camila`
  - Wall-clock times: `0.104s`, `0.107s`, `0.109s` (median `0.107s`)

## 4. `Literal` Inside `list` and `tuple` Test Matrix (Typer 0.30.0)

### 4a. Script Runner (`typer literal_script.py run`)
Parameters: `tags: list[Literal["alpha", "beta", "gamma"]]` and `order: tuple[Literal["asc", "desc"], Literal["name", "date"]] = ("asc", "name")`.
- `--help` (exit `0`): renders `<list[alpha|beta|gamma]>` and `<asc|desc,name|date>...  [default: asc, name]`.
- `alpha gamma --order desc date` (exit `0`): `tags=['alpha', 'gamma'] order=('desc', 'date')`.
- `delta` (exit `2`): `Invalid value for 'tags': Value error, 'delta' is not one of 'alpha', 'beta', 'gamma'.`
- `alpha --order up date` (exit `2`): `Invalid value for '--order': Value error, 'up' is not one of 'asc', 'desc'.`

### 4b. `typer.Typer()` Options, Arguments, and Legacy Types (`literal_tests.py`)
| Case | Command Args | Exit | Observed Output (trimmed) |
| --- | --- | --- | --- |
| `list_opt --help` | `list-opt --help` | `0` | `--colors <list[red\|green\|blue]> [default: red]` |
| `list_opt` default | `list-opt` | `0` | `{"colors": ["red"], "types": ["str"]}` |
| `list_opt` single | `list-opt --colors green` | `0` | `{"colors": ["green"], "types": ["str"]}` |
| `list_opt` repeated | `list-opt --colors red --colors blue` | `0` | `{"colors": ["red", "blue"], "types": ["str", "str"]}` |
| `list_opt` invalid | `list-opt --colors yellow` | `2` | `Value error, 'yellow' is not one of 'red', 'green', 'blue'.` |
| `list_opt` case-sensitive | `list-opt --colors RED` | `2` | `Value error, 'RED' is not one of 'red', 'green', 'blue'.` |
| `list_opt_ci` (`case_sensitive=False`) | `list-opt-ci --colors RED --colors GrEeN` | `0` | `{"colors": ["red", "green"]}` |
| `list_opt_none` empty | `list-opt-none` | `0` | `{"colors": null}` |
| `list_opt_none` valid | `list-opt-none --colors blue --colors green` | `0` | `{"colors": ["blue", "green"]}` |
| `list_arg --help` | `list-arg --help` | `0` | `items... <list[a\|b\|c]> [required]` |
| `list_arg` valid | `list-arg a c` | `0` | `{"items": ["a", "c"]}` |
| `list_arg` invalid | `list-arg a z` | `2` | `Value error, 'z' is not one of 'a', 'b', 'c'.` |
| `tuple_homo --help` | `tuple-homo --help` | `0` | `--sort <asc\|desc,name\|date>... [default: asc, name]` |
| `tuple_homo` valid | `tuple-homo --sort desc date` | `0` | `{"sort": ["desc", "date"], "is_tuple": true}` |
| `tuple_homo` invalid 1st | `tuple-homo --sort up name` | `2` | `Value error, 'up' is not one of 'asc', 'desc'.` |
| `tuple_homo` invalid 2nd | `tuple-homo --sort asc size` | `2` | `Value error, 'size' is not one of 'name', 'date'.` |
| `tuple_homo` wrong arity | `tuple-homo --sort asc` | `2` | `Option '--sort' requires 2 arguments.` |
| `tuple_hetero --help` | `tuple-hetero --help` | `0` | `--endpoint <http\|https,str,int>... [default: https, localhost, 443]` |
| `tuple_hetero` valid | `tuple-hetero --endpoint http example.com 8080` | `0` | `{"endpoint": ["http", "example.com", 8080], "types": ["str", "str", "int"]}` |
| `tuple_hetero` invalid scheme | `tuple-hetero --endpoint ftp example.com 443` | `2` | `Value error, 'ftp' is not one of 'http', 'https'.` |
| `tuple_hetero` invalid port | `tuple-hetero --endpoint https example.com notaport` | `2` | `Input should be a valid integer, unable to parse string as an integer` |
| `tuple_arg --help` | `tuple-arg --help` | `0` | `pair... <left\|right,up\|down> [required]` |
| `tuple_arg` valid | `tuple-arg right down` | `0` | `{"pair": ["right", "down"], "is_tuple": true}` |
| `tuple_arg` invalid | `tuple-arg right middle` | `2` | `Value error, 'middle' is not one of 'up', 'down'.` |
| `legacy_types --help` | `legacy-types --help` | `0` | `--colors <list[cyan\|magenta]>` and `--pair <x\|y,z\|w>...` |
| `legacy_types` valid | `legacy-types --colors magenta --colors cyan --pair y w` | `0` | `{"colors": ["magenta", "cyan"], "pair": ["y", "w"]}` |
| `legacy_types` invalid | `legacy-types --colors yellow` | `2` | `Value error, 'yellow' is not one of 'cyan', 'magenta'.` |

Also verified `show_choices=False` on `tuple[Literal[1, 2], str]` renders `<int,str>...  [default: 1, a]` (exit `0`), and `case_sensitive=False` on `tuple[Literal["asc", "desc"], Literal["name", "date"]]` accepts `--sort DESC DATE` and returns `('desc', 'date')` (exit `0`).

### 4c. Edge-Case Probes (`edge_cases.py`)
- **`list[Literal[1, 2, 3]]`**: help `<list[1|2|3]>`; `--nums 2 --nums 3` -> `{"nums": [2, 3], "types": ["int", "int"]}` (exit `0`); `--nums 9` -> `BadParameter: Value error, '9' is not one of '1', '2', '3'.`.
- **`tuple[Literal[1, 2], Literal["a", "b"]]`**: help `<1|2,a|b>...`; `--pair 2 b` -> `{"pair": [2, "b"], "types": ["int", "str"]}` (exit `0`); `--pair 5 b` -> `BadParameter: Value error, '5' is not one of '1', '2'.`.
- **`list[Literal["a", 1]]`** (mixed types): help `<list[a|1]>`; `--vals a --vals 1` -> `{"vals": ["a", 1], "types": ["str", "int"]}` (exit `0`); `--vals 2` -> `BadParameter: Value error, '2' is not one of 'a', '1'.`.
- **`list[Literal[True, False]]`**: lowercase `--flags true --flags false` fails with `BadParameter: Value error, 'true' is not one of 'True', 'False'.`; capitalized `--flags True --flags False` succeeds with `{"flags": [true, false], "types": ["bool", "bool"]}` (exit `0`).
- **Variadic `tuple[Literal["x", "y"], ...]`**: help renders `<x|y,Ellipsis>...  [default: x]`; `--vals x --vals y` raises `BadParameter: Value ('x', '--vals') is not a valid tuple.`; `--vals z` raises `BadOptionUsage: Option '--vals' requires 2 arguments.`.
- **Nested `list[tuple[Literal["get", "post"], str]]`**: raises `AssertionError: List types with complex sub-types are not currently supported`.
- **Equal-value different-type `list[Literal[1, True]]` (bug in 0.30.0)**: `--vals 1 --vals True` exits `2` with `Invalid value for '--vals': Value error, '1' is not one of 'True'.` (Typer `0.30.1` released ~78 minutes after `0.30.0` specifically fixes this in PR #2070: `Fix Literal choices with equal values and different types`).

## 5. Baseline Comparison (`typer==0.29.5`)
Installed `typer==0.29.5` into `/work/venv-prev` (`0.386s` via Tsinghua mirror, reusing cached wheels):
- Running `literal_tests.py` (`list_opt` valid, `--help`, `tuple_homo` valid, `--help`, `tuple_hetero` valid) all exited `1` with:
```text
AssertionError: List types with complex sub-types are not currently supported
```
  (at `typer/_param_types.py:116 in cli_type`).
- Running a standalone `tuple[Literal["asc", "desc"], Literal["name", "date"]]` app exited `1` with:
```text
AssertionError: Tuple types with complex sub-types are not currently supported
```

## 6. Upstream Source Inspection & `pytest` Verification
Compared `0.29.5...0.30.0` via GitHub API and inspected commit `6939a4a0` (PR #2068, `Support Literal in lists and tuples`):
- `typer/_param_types.py` (+2/-1): relaxed the container element assertion from `assert not any(get_origin(arg) for arg in args)` to `assert all(get_origin(arg) in (None, Literal) for arg in args)`.
- `typer/core.py` (+19/-12): extracted `_choice_label()` so both lists and per-position tuple elements render Literal choices cleanly in `--help` (respecting `case_sensitive` and `show_choices`).
- Added docs example `docs_src/parameter_types/enum/tutorial005.py`, test `tests/test_tutorial/test_parameter_types/test_enum/test_tutorial005.py`, and cases in `tests/test_type_conversion.py`.

Downloaded the `0.30.0` source tarball to `/work/typer-0.30.0`, installed `pytest`, and ran the relevant test modules:
- **Self-healing #3**: Running with narrower terminal widths (80 or 100 columns) caused Rich to line-wrap assertion strings in `test_bool_convert_invalid_envvar` and `test_tuple_wrong_arity` (105 passed, 1 failed). Re-running with a 200-column terminal width produced:
```text
106 passed, 1 skipped, 1 xfailed in 0.37s
```

Checked `0.30.0...0.30.1` commits via GitHub API: confirmed commit `3b67593b` (`Fix Literal choices with equal values and different types (#2070)`).

## 7. Cleanup
Removed `/tmp/xrl-lab-20261227-002155-565587669347-e657f3` on `ubuntu-rtx5060` and verified:
```text
dir_exists: NO
containers: 0
```
