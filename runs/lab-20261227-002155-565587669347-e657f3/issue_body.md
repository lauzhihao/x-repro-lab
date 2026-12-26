# Typer 0.30.0 CLI library supporting Literal inside lists and tuples

- **Run ID (`run_id`)**: `lab-20261227-002155-565587669347-e657f3`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/tiangolo/status/2136794565587669347
- **Author**: [@tiangolo](https://x.com/tiangolo)
- **Topic**: Typer 0.30.0 CLI library supporting Literal inside lists and tuples
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-26T16:21:21.883Z` -> Finished `2026-12-26T16:29:48.876Z` (**8.4 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `fastapi/typer` (github_repo)
- **Verification Goal**: Install Typer 0.30.0 in an isolated Python environment, run the minimal `typer main.py run` example and `--help` output, and test CLI parameter validation for `Literal` types inside lists and tuples with both valid and invalid inputs.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.99 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.89 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.05 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.04 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.02 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.02 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# Evaluation Plan: `fastapi/typer` (Typer 0.30.0 `Literal` in `list` and `tuple`)

## Run Metadata
- Run ID: `lab-20261227-002155-565587669347-e657f3`
- Target repository: `fastapi/typer` (`https://github.com/fastapi/typer`)
- Claimed feature: Typer 0.30.0 supports `Literal` types inside `list` and `tuple` CLI parameters.
- Target environment: `ubuntu_rtx5060` (`ubuntu-rtx5060`) inside a disposable Docker container (`--rm --label xrl.run_id=lab-20261227-002155-565587669347-e657f3 --name xrl-lab-20261227-002155-565587669347-e657f3 --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -v /tmp/xrl-lab-20261227-002155-565587669347-e657f3:/work -w /work`).
- Preferred image: `local/claude-tokyo:ubuntu24` (with `python:3.12-slim` available as fallback if required tooling is absent).

## Execution Steps
1. **Remote workspace & tooling probe**: Create `/tmp/xrl-lab-20261227-002155-565587669347-e657f3` on `ubuntu-rtx5060` and verify available Python, `pip`, `uv`, `git`, and `curl` versions inside the container. Install or fall back cleanly if any tool is missing.
2. **Isolated installation**: Create an isolated environment under `/work/demo-app`, install `typer` (confirming version `0.30.0`), and measure wall-clock installation time.
3. **README minimal example**: Create `main.py` (`def main(name: str): print(f"Hello {name}")`) and run:
   - `typer main.py run` (missing required argument error check)
   - `typer main.py run --help` (generated help inspection)
   - `typer main.py run Camila` (execution and cold-start timing)
4. **`Literal` in `list` and `tuple` validation matrix**:
   - `list[Literal["red", "green", "blue"]]` CLI option (single, repeated, default, invalid choice, case sensitivity with/without `case_sensitive=False`, `--help` output)
   - `list[Literal["a", "b", "c"]]` positional CLI argument (valid, invalid, `--help`)
   - Homogeneous fixed-length `tuple[Literal["asc", "desc"], Literal["name", "date"]]` option (valid, invalid first/second, wrong arity, `--help`)
   - Heterogeneous fixed-length `tuple[Literal["http", "https"], str, int]` option (valid, invalid scheme, `--help`)
   - Positional fixed-length tuple argument
   - Variadic tuple edge case: `tuple[Literal["x", "y"], ...]`
   - Non-string `Literal` edge cases: `list[Literal[1, 2, 3]]`, `tuple[Literal[1, 2], Literal["a", "b"]]`, mixed `list[Literal["a", 1]]`
   - Legacy `typing.List[Literal[...]]` and `typing.Tuple[Literal[...], ...]` parity check
   - Script-runner parity check via `typer literal_script.py run`
5. **Pre-0.30.0 baseline comparison**: Install the release immediately preceding `0.30.0` in `/work/venv-prev` and re-run the core `list[Literal[...]]` and `tuple[Literal[...], Literal[...]]` cases to document exact before/after behavior.
6. **Upstream repo inspection & tests**: Clone `https://github.com/fastapi/typer.git` into `/work/typer-repo`, inspect the `0.30.0` commit/diff implementing `Literal` in `list`/`tuple`, and run the relevant upstream `pytest` suites with timing and pass/fail counts.
7. **Cleanup & artifact generation**: Remove remote temp directory, confirm no leftover containers with the run label, and write `execution.md` and `result.json` locally.

## Expected Observable Behavior
- Typer `0.30.0` installs cleanly in an isolated Python environment.
- `typer main.py run` fails with exit code != 0 on missing `name`, renders help on `--help`, and prints `Hello Camila` with exit code 0.
- `list[Literal[...]]` and fixed-length `tuple[Literal[...], ...]` accept valid literal choices, reject invalid choices with descriptive choice errors, and render valid choice metadata in `--help`.
- Pre-0.30.0 version either rejects `Literal` inside `list`/`tuple` or lacks validation/choice handling compared to `0.30.0`.
- Upstream repository tests covering `Literal` inside `list`/`tuple` pass.

## 3. Execution Log & Self-Healing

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

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-002155-565587669347-e657f3/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Typer is a Python CLI library built on type hints (using Pydantic and Rich in 0.30.0) that turns functions and scripts into self-documenting command-line apps with automatic validation and help text.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Installed Typer 0.30.0 in an isolated Python 3.12.3 environment inside a disposable Linux container, verified the README `typer main.py run` flow (median 0.107s cold start), and tested 27+ `Literal`-in-`list`/`tuple` option, argument, legacy typing, and edge-case scenarios. Whereas Typer 0.29.5 immediately raises `AssertionError` for both `list[Literal[...]]` and `tuple[Literal[...], ...]`, Typer 0.30.0 validates valid/invalid inputs, preserves Python types (including int and mixed literals), and renders choice metadata in `--help`, with all 106 relevant upstream pytest cases passing in 0.37s.

### Highlights
- Direct before/after delta confirmed: Typer 0.29.5 crashes with `AssertionError` at startup for `list[Literal[...]]` and `tuple[Literal[...], ...]`, while 0.30.0 validates both cleanly via PR #2068 (`typer/_param_types.py` + `typer/core.py`).
- Works across CLI options, positional arguments, script runner (`typer literal_script.py run`), legacy `typing.List`/`typing.Tuple`, heterogeneous fixed-length tuples (e.g., `tuple[Literal['http', 'https'], str, int]`), `case_sensitive=False`, `show_choices=False`, int literals, and mixed-type literals while preserving runtime Python types.
- Fast install and runtime: `uv sync` completed in 1.253s via mirror (216ms wheel prep, 6ms install), minimal `typer main.py run Camila` ran in 0.104-0.109s (median 0.107s), and 106 upstream pytest tests passed in 0.37s (1 skipped, 1 xfailed).

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Install time (uv sync, Typer 0.30.0) | not specified | 1.253s (6ms install of 13 packages) | Measured via Tsinghua PyPI mirror after 12 of 14 packages were already cached from the timed-out default PyPI attempt |
| Minimal CLI cold-start (`typer main.py run Camila`) | not specified | 0.104s, 0.107s, 0.109s (median 0.107s) | Exit code 0, stdout `Hello Camila` |
| Typer 0.29.5 baseline (`list[Literal]` & `tuple[Literal]`) | not supported before 0.30.0 | exit 1 (`AssertionError: List/Tuple types with complex sub-types are not currently supported`) | Fails even on `--help` before parsing any arguments |
| Upstream pytest (`test_type_conversion.py` + `test_tutorial005.py`) | passes | 106 passed, 1 skipped, 1 xfailed in 0.37s | With 200-column terminal width to prevent Rich line-wrapping test assertions |
| Typer 0.30.0 runtime dependency count | not specified | 5 declared deps (`pydantic>=2.5.3`, `shellingham>=1.3.0`, `rich>=13.8.0`, `annotated-doc>=0.0.2`, `colorama` on Windows) | No `click` dependency in 0.30.0 |

### Self-Healing Fixes
- `uv`, `pip`, and `git` were not pre-installed in `local/claude-tokyo:ubuntu24`.: Installed `uv 0.14.0` into `/work/.local/bin` via the official installer script and inspected the `0.30.0` source and diffs via GitHub API and tag tarball using `curl`. -> All installation, CLI testing, source diff inspection, and pytest runs succeeded without modifying host files.
- Default `uv add typer==0.30.0` stalled after 120s downloading `pydantic-core` and `pygments` from `files.pythonhosted.org` inside the container.: Stopped the stalled container and re-ran `uv sync` with `--default-index https://pypi.tuna.tsinghua.edu.cn/simple` (0.101s probe latency). -> Completed resolution and installation in 1.253s.
- Upstream `pytest` had 1 line-wrap assertion failure at 80-column and 100-column terminal widths.: Re-ran `pytest` with a 200-column terminal width. -> All 106 tests passed (1 skipped, 1 xfailed) in 0.37s.

### Setup Caveats & Gotchas
- Typer 0.30.0 has a bug with equal-value, different-type Literals such as `list[Literal[1, True]]`: `--vals 1 --vals True` rejects `'1'` as `not one of 'True'` (exit 2). Typer 0.30.1 (released ~78 minutes after 0.30.0, PR #2070) fixes this, so prefer `>=0.30.1`.
- Variadic tuples `tuple[Literal['x', 'y'], ...]` are not handled as variadic: `--help` displays `<x|y,Ellipsis>...` and `--vals x --vals y` fails with `BadParameter: Value ('x', '--vals') is not a valid tuple.` (while `--vals z` asks for 2 arguments).
- Nested complex container types such as `list[tuple[Literal['get', 'post'], str]]` still raise `AssertionError: List types with complex sub-types are not currently supported`.
- `list[Literal[True, False]]` matches Python bool repr case-sensitively by default (`true`/`false` fail with `'true' is not one of 'True', 'False'`, while `True`/`False` succeed unless `case_sensitive=False` is set).
- Running `tests/test_type_conversion.py` at 80 or 100 columns causes 1 unrelated Rich line-wrap assertion mismatch (`test_tuple_wrong_arity` or `test_bool_convert_invalid_envvar`); use a wide terminal (200 columns) to get 106/106 passing.
