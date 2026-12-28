# Execution Log: `fastapi/sqlmodel` v0.0.54

- **Run ID**: `lab-20261229-012736-098415186304-e1c0dc`
- **Target**: `fastapi/sqlmodel` release `0.0.54` (published `2026-12-28T16:43:13Z`, commit `00e5abe39e1f46d929a63089b01df6975ccc2be7`)
- **Node & Sandbox**: `ubuntu_rtx5060` remote host, disposable Docker container (`local/claude-tokyo:ubuntu24`, non-root user `claude` `1000:1000`, `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`, mounted strictly at `/work`)

## 1. Upstream Release Inspection (Local macOS)

Checked release `0.0.54` and PR `#2177` via GitHub CLI:

```text
gh release view 0.0.54 --repo fastapi/sqlmodel
tagName: 0.0.54
publishedAt: 2026-12-28T16:43:13Z
targetCommitish: 00e5abe39e1f46d929a63089b01df6975ccc2be7
Fixes: Preserve added columns in Session.exec() (PR #2177)
Internal: Generate attestations for PyPI releases (PR #2176)
```

PR `#2177` updates `sqlmodel/orm/session.py` inside `Session.exec()` so that `SelectOfScalar` statements only call `results.scalars()` when there is a single column (checking `statement.column_descriptions` if `None` is in `results.keys()`, because unnamed ORM aliases omit a key from `len(keys)`).

## 2. Container Toolchain Probe & `uv` Bootstrap

Command executed inside the disposable container:

```text
USER=claude:1000:1000
PWD=/work
FOUND python3: /usr/bin/python3
MISSING uv
MISSING pip
MISSING pip3
MISSING git
FOUND curl: /usr/bin/curl
FOUND tar: /usr/bin/tar
FOUND gzip: /usr/bin/gzip
Python 3.12.3
curl 8.5.0 (x86_64-pc-linux-gnu)
```

**Self-healing #1 (`uv` missing)**: Installed `uv` in user space under `/work/.bin` using the official installer script (`https://astral.sh/uv/install.sh`) with cache directed under `/work/.cache/uv`.

```text
downloading uv 0.14.0 x86_64-unknown-linux-gnu
installing to /work/.bin
  uv
  uvx
everything's installed!
uv_install_sec=4.775
uv 0.14.0 (x86_64-unknown-linux-gnu)
```

## 3. Clean PyPI Install (`uv init` + `uv add sqlmodel`)

Initialized an isolated project at `/work/demo` using `/usr/bin/python3` (Python 3.12.3) and ran `uv add sqlmodel`:

```text
Initialized project `demo` at `/work/demo`
Using CPython 3.12.3 interpreter at: /usr/bin/python3.12
Creating virtual environment at: .venv
Resolved 8 packages in 24.12s
   Building demo @ file:///work/demo
      Built demo @ file:///work/demo
Downloading sqlalchemy (4.5MiB)
Downloading pydantic-core (2.2MiB)
 Downloaded pydantic-core
 Downloaded sqlalchemy
Prepared 8 packages in 1m 27s
Installed 8 packages in 2ms
 + annotated-types==0.9.0
 + demo==0.1.0 (from file:///work/demo)
 + pydantic==2.14.4
 + pydantic-core==2.50.5
 + sqlalchemy==2.1.10
 + sqlmodel==0.0.54
 + typing-extensions==4.16.0
 + typing-inspection==0.4.5
uv_add_sqlmodel_sec=111.869
```

**Self-healing #2 (`typing_extensions.__version__` check)**: The initial inline version check raised `AttributeError: module 'typing_extensions' has no attribute '__version__'`. Switched to `importlib.metadata.version(...)`:

```text
sqlmodel: 0.0.54
pydantic: 2.14.4
pydantic-core: 2.50.5
SQLAlchemy: 2.1.10
typing-extensions: 4.16.0
sqlmodel.__version__: 0.0.54
demo v0.1.0
└── sqlmodel v0.0.54
    ├── pydantic v2.14.4
    ├── sqlalchemy v2.1.10
    └── typing-extensions v4.16.0
```

## 4. README `hero` SQLite CRUD Demo

Ran `/work/demo/hero_demo.py` defining `Hero(SQLModel, table=True)` (`id`, `name`, `secret_name`, `age`), creating `/work/demo/database.db`, inserting `Deadpond` / `Dive Wilson` / `None`, `Spider-Boy` / `Pedro Parqueador` / `None`, and `Rusty-Man` / `Tommy Sharp` / `48`, filtering `age >= 40`, updating `Spider-Boy.age = 16`, serializing with `model_dump()` / `model_dump_json()`, verifying Pydantic `ValidationError` on invalid `age`, and deleting `Spider-Boy`:

```text
Resolved 8 packages in 0.66ms
ALL_ROWS: [(1, 'Deadpond', 'Dive Wilson', None), (2, 'Spider-Boy', 'Pedro Parqueador', None), (3, 'Rusty-Man', 'Tommy Sharp', 48)]
FILTER_AGE_GE_40: ['Rusty-Man']
UPDATED: {'age': 16, 'secret_name': 'Pedro Parqueador', 'id': 2, 'name': 'Spider-Boy'}
JSON: {"age":16,"secret_name":"Pedro Parqueador","id":2,"name":"Spider-Boy"}
PYDANTIC_VALIDATION_CAUGHT: int_parsing ('age',)
AFTER_DELETE_COUNT: 2 ['Deadpond', 'Rusty-Man']
DB_SIZE_BYTES=8192
DEMO_ELAPSED_MS=47.61
```

## 5. PR #2177 A/B Regression Verification (`0.0.53` vs `0.0.54`)

Ran `/work/demo/verify_pr2177.py` against an in-memory SQLite database comparing `select(entity)` and `select(entity).add_columns(func.count().over())` for both `Hero` and `aliased(Hero)`:

```text
--- Running with sqlmodel==0.0.53 ---
Installed 7 packages in 6ms
VERSION=0.0.53
  Hero: base=Hero(Hero(id=1, name='Deadpond')) | add_columns=Hero(Hero(id=1, name='Deadpond'))
  aliased(Hero): base=Hero(Hero(id=1, name='Deadpond')) | add_columns=Hero(Hero(id=1, name='Deadpond'))
--- Running with sqlmodel==0.0.54 ---
Installed 7 packages in 2ms
VERSION=0.0.54
  Hero: base=Hero(Hero(id=1, name='Deadpond')) | add_columns=Row((Hero(id=1, name='Deadpond'), 1))
  aliased(Hero): base=Hero(Hero(id=1, name='Deadpond')) | add_columns=Row((Hero(id=1, name='Deadpond'), 1))
```

In `0.0.53`, `Session.exec()` silently drops the added window-function column and returns scalar `Hero` for both `Hero` and `aliased(Hero)`. In `0.0.54`, both return `Row((Hero(id=1, name='Deadpond'), 1))`.

## 6. Source Archive Fetch & Test Dependency Sync

**Self-healing #3 (`git` missing)**: Downloaded the official `0.0.54` source tarball via `curl -fsSL https://github.com/fastapi/sqlmodel/archive/refs/tags/0.0.54.tar.gz` and extracted into `/work/sqlmodel`:

```text
tarball_fetch_sec=2.395
__version__ = "0.0.54"
```

**Self-healing #4 (`uv sync` default groups slow download)**: The initial `uv sync --python /usr/bin/python3 --group tests` began downloading the full 92-package default `dev` group (including `zensical`, `zensical-ui`, `zizmor`, `prek`, `pillow`, `mkdocs`). Cancelled and switched to `uv sync --python /usr/bin/python3 --no-default-groups --group tests`, installing 48 packages from `uv.lock`:

```text
Resolved 92 packages in 0.91ms
Prepared 4 packages in 24.38s
Installed 48 packages in 8ms
uv_sync_tests_sec=24.458
```

Note: `.python-version` specifies `3.11`, so running `uv run --no-sync` under Python 3.12.3 printed:

```text
warning: Using incompatible environment (`.venv`) due to `--no-sync` (The project environment's Python version does not satisfy the request: `Python 3.11`)
```

Key pinned versions from `uv.lock` in `/work/sqlmodel/.venv`: `pytest==9.2.0`, `coverage==7.17.2`, `sqlalchemy==2.1.9`, `pydantic==2.14.4`, `fastapi==0.165.0`, `aiosqlite==0.22.1`, `alembic==1.20.1`, `pymysql==1.2.3`, `ruff==0.17.6`, `ty==1.0.0`.

## 7. Targeted Tests, Static Checks, and Full Upstream Test Suite

### Targeted test (`tests/test_query.py`)

```text
tests/test_query.py::test_query PASSED                                   [ 50%]
tests/test_query.py::test_exec_added_columns PASSED                      [100%]
============================== 2 passed in 0.04s ===============================
```

### Static type-check (`ty`) & lint probes

Ran `ty check` on the repo test file, the standalone PR #2177 repro script, and the upstream `scripts/lint.sh` checks:

```text
--- ty check tests/test_query.py ---
warning[deprecated]: The function `query` is deprecated (tests/test_query.py:26:34)
Found 1 diagnostic (TY_TEST_QUERY_RC=1)

--- ty check /work/demo/verify_pr2177.py ---
error[no-matching-overload]: No overload of bound method `Session.exec` matches arguments
  --> /work/demo/verify_pr2177.py:25:15
   |
25 |         row = session.exec(expanded).one()
   |               ^^^^^^^^^^^^^^^^^^^^^^
Found 1 diagnostic (TY_DEMO_RC=1)

--- ty check sqlmodel tests/test_asyncio.py tests/test_dataclass_transform.py tests/test_field_sa_type.py tests/test_select_typing.py ---
All checks passed!

--- ruff check sqlmodel tests docs_src scripts ---
All checks passed!
```

This confirms a real typing gap: although `0.0.54` fixes `.add_columns()` at runtime, `Session.exec()` overloads do not yet accept the result type of `SelectOfScalar.add_columns(...)` without `# ty: ignore[no-matching-overload]` (matching the ignore comment inside SQLModel's own `tests/test_query.py`).

### Full test suite (`pytest` -> `bash scripts/test.sh`)

- Initial `uv run --no-sync pytest tests -q --tb=short`: `340 passed, 41 warnings, 1 error in 6.67s`. The single error occurred at teardown of `tests/test_tutorial/test_create_db_and_table/test_tutorial001.py` (`FileNotFoundError` copying into `/work/sqlmodel/coverage/`).
- Direct `.venv/bin/pytest tests -q --tb=short` (without `.venv/bin` on the binary search path): `2 failed, 338 passed, 41 warnings in 2.62s` (`FileNotFoundError: 'coverage'` inside subprocess tutorial tests).
- **Self-healing #5 (upstream test harness requirements)**: Created `coverage/`, placed `/work/sqlmodel/.venv/bin` first on the binary search path, and executed `bash scripts/test.sh` (exit code `0`):

```text
test_sh_rc=0 test_sh_sec=11.171
======================= 340 passed, 41 warnings in 8.46s =======================
TOTAL                                                                                                        8744     58    99%
+ coverage html
Wrote HTML report to htmlcov/index.html
```

The 41 warnings were FastAPI `on_event("startup")` deprecation warnings in `docs_src` tutorials and 2 SQLAlchemy `SAWarning` autoflush warnings in `test_many_to_many/test_tutorial003.py`.

## 8. Cleanup

Verified zero remaining containers labeled `xrl.run_id=lab-20261229-012736-098415186304-e1c0dc` and removed the temporary remote directory:

```text
REMOTE_CLEANUP_OK
REMAINING_CONTAINERS=0
```
