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
