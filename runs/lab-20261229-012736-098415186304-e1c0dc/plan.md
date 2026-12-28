# Evaluation Plan: `fastapi/sqlmodel` v0.0.54

## Target & Environment
- **Run ID**: `lab-20261229-012736-098415186304-e1c0dc`
- **Repository**: `fastapi/sqlmodel` at tag `0.0.54` (commit `00e5abe39e1f46d929a63089b01df6975ccc2be7`)
- **Release scope**: Bug-fix release preserving added columns in `Session.exec()` (PR #2177) and generating PyPI release attestations (PR #2176).
- **Execution route**: `ubuntu_rtx5060` remote host inside a disposable, unprivileged Docker container (`local/claude-tokyo:ubuntu24`, no GPU required, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, bind-mounted at `/tmp/xrl-lab-20261229-012736-098415186304-e1c0dc:/work`).
- **Isolation**: Non-root container user (`1000:1000`); all tools, virtual environments, caches, and source checkouts live strictly under `/work`. No personal credentials or AI sessions are copied into the container.

## Verification Steps
1. **Toolchain probe & bootstrap**: Check availability of `python3`, `uv`, `pip`, `git`, and `curl` inside the container. If `uv` or Python >= 3.11 is missing, install into `/work` using user-space installation. If `git` is missing, download the `0.0.54` release tarball from GitHub.
2. **Clean PyPI installation**: Initialize an isolated project in `/work/demo` with `uv init`, run and time `uv add sqlmodel`, and verify installed versions of `sqlmodel` (`0.0.54`), `pydantic`, `SQLAlchemy`, and `typing-extensions`.
3. **README `hero` CRUD demo**: Implement the documented `Hero` table model (`id`, `name`, `secret_name`, `age`) against a local SQLite database (`/work/demo/database.db`), insert the three example rows (`Deadpond`, `Spider-Boy`, `Rusty-Man`), run select/filter/update/delete operations, verify Pydantic serialization/validation, and time execution.
4. **PR #2177 A/B regression check**: Run the same query (`select(entity).add_columns(func.count().over())` for both `Hero` and `aliased(Hero)`) on `sqlmodel==0.0.53` vs `sqlmodel==0.0.54` to verify that added columns are dropped in `0.0.53` and preserved as `(Hero, 1)` rows in `0.0.54`.
5. **Repository test suite & type-check probe**: Fetch `fastapi/sqlmodel` at tag `0.0.54` into `/work/sqlmodel`, inspect `scripts/test.sh` and `pyproject.toml`, sync the `tests` dependency group via `uv`, run `pytest tests/test_query.py -v`, run the full `pytest` suite, and check whether static type checking (`ty`) still requires `# ty: ignore[no-matching-overload]` on `SelectOfScalar.add_columns()`.
6. **Cleanup**: Confirm no container with the run label remains and remove the temporary remote directory.

## Expected Observable Behavior
- `uv add sqlmodel` installs `sqlmodel==0.0.54` with `SQLAlchemy >=2.0.14,<2.2.0`, `pydantic>=2.11.0`, and `typing-extensions>=4.5.0`.
- The README `hero` SQLite demo completes CRUD operations cleanly with IDs 1, 2, 3.
- PR #2177 comparison shows `0.0.53` returning scalar `Hero` (dropping the added count column) and `0.0.54` returning a 2-tuple-like `Row` `(Hero, 1)` for both `Hero` and `aliased(Hero)`.
- `tests/test_query.py` and SQLite/core repository tests pass under `0.0.54`.
