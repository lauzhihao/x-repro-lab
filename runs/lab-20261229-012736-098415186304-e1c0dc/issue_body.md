# SQLModel: Python library for SQL databases based on type annotations

- **Run ID (`run_id`)**: `lab-20261229-012736-098415186304-e1c0dc`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/tiangolo/status/2137598098415186304
- **Author**: [@tiangolo](https://x.com/tiangolo)
- **Topic**: SQLModel: Python library for SQL databases based on type annotations
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-28T17:26:59.388Z` -> Finished `2026-12-28T17:42:52.531Z` (**15.9 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `fastapi/sqlmodel` (github_repo)
- **Verification Goal**: Clone fastapi/sqlmodel in an isolated Python environment, install SQLModel (including automatically installed Pydantic and SQLAlchemy dependencies) via uv or pip, verify package installation and version 0.0.54, define the example `hero` SQLModel table and perform basic insert/query operations against a local SQLite database, and run the repository test suite.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.99 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.88 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.05 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.04 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.03 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.02 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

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

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261229-012736-098415186304-e1c0dc/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: SQLModel is a Python library layered on Pydantic and SQLAlchemy that lets developers define SQL tables and validation models with one type-annotated class, simplifying database code in FastAPI and Python apps.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: In an isolated Ubuntu 24.04 container with Python 3.12.3 and uv 0.14.0, `uv add sqlmodel` installed SQLModel 0.0.54 along with Pydantic 2.14.4, SQLAlchemy 2.1.10, and typing-extensions 4.16.0, and the README Hero CRUD example ran against SQLite in 47.61 ms. An A/B test confirmed PR #2177: SQLModel 0.0.53 silently dropped an added window-function column in `Session.exec()`, while 0.0.54 returned `Row((Hero(...), 1))` for both `Hero` and `aliased(Hero)`. The upstream `scripts/test.sh` suite passed 340/340 tests with 99% coverage in 11.171 s (pytest phase 8.46 s).

### Highlights
- PR #2177 bug fix verified empirically: `select(entity).add_columns(func.count().over())` drops the added column on 0.0.53 (returns `Hero`) and preserves it on 0.0.54 (returns `Row((Hero, 1))`) for both `Hero` and `aliased(Hero)`.
- Clean single-command `uv add sqlmodel` resolved and installed 8 packages cleanly (2 ms wheel install phase; README Hero SQLite create/insert/query/filter/update/validate/delete cycle finished in 47.61 ms with an 8,192-byte DB).
- Full upstream `bash scripts/test.sh` passed 340 tests with 0 failures and 99% coverage (8,744 statements, 58 missed) in 11.171 s; `ty check` (targeted lint set) and `ruff check` both passed.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Installed version & core deps | sqlmodel 0.0.54 with auto-installed Pydantic and SQLAlchemy | sqlmodel==0.0.54, pydantic==2.14.4, pydantic-core==2.50.5, SQLAlchemy==2.1.10, typing-extensions==4.16.0 | Requires Python >=3.11; tested on Python 3.12.3 |
| uv add sqlmodel wall time | Not specified | 111.869 s total (24.12 s resolve, 1m 27s download/prepare, 2 ms install) | Cold cache over container outbound link; uv bootstrap took 4.775 s |
| README Hero SQLite CRUD demo | Create hero table, insert 3 rows, query SQLite | 47.61 ms wall time, 8,192-byte SQLite file, all assertions passed | Tested insert, ordered select, filter (age >= 40), update, JSON dump, Pydantic ValidationError, and delete |
| PR #2177 A/B regression check | Bug fix release 0.0.54 (preserves added columns in Session.exec()) | 0.0.53 -> Hero (dropped column); 0.0.54 -> Row((Hero, 1)) for both Hero and aliased(Hero) | Executed against in-memory SQLite with func.count().over() |
| Upstream test suite (scripts/test.sh) | Repository test suite passes | 340 passed, 0 failed, 41 warnings, 99% coverage (8,744 stmts, 58 missed) in 11.171 s (pytest: 8.46 s) | Run after uv sync --no-default-groups --group tests (24.458 s, 48 packages from uv.lock) |
| Static type check on add_columns() (ty 1.0.0) | Not claimed | error[no-matching-overload] on session.exec(select(entity).add_columns(...)) | Runtime behavior is fixed in 0.0.54, while Session.exec() overloads still lag behind |

### Self-Healing Fixes
- Disposable container image lacked uv, pip, and git.: Bootstrapped uv 0.14.0 into `/work/.bin` via the official installer script and downloaded the `0.0.54` source tarball via `curl`. -> Resolved; uv installed in 4.775 s and tarball extracted in 2.395 s.
- Inline version check failed with `AttributeError` on `typing_extensions.__version__`.: Switched version reporting to `importlib.metadata.version(...)`. -> Resolved; verified all 5 core package versions cleanly.
- `uv sync --group tests` pulled the full 92-package default dev/docs group slowly.: Cancelled and re-ran with `uv sync --python /usr/bin/python3 --no-default-groups --group tests`. -> Resolved; installed 48 test-group packages in 24.458 s.
- Bare `pytest tests` failed at teardown due to missing `coverage/` directory, and `.venv/bin/pytest` failed subprocess calls because `coverage` was not on the binary search path.: Created `coverage/`, prepended `/work/sqlmodel/.venv/bin` to the binary search path, and ran upstream `bash scripts/test.sh`. -> Resolved; exit code 0 with 340 passed, 41 warnings, and 99% coverage.

### Setup Caveats & Gotchas
- Static typing lags the PR #2177 runtime fix: `ty check` reports `error[no-matching-overload]` on `session.exec(select(entity).add_columns(func.count().over()))` without an ignore comment (SQLModel's own `tests/test_query.py` uses `# ty: ignore[no-matching-overload]`).
- Running the repo test suite directly with `pytest` outside `scripts/test.sh` fails in subprocess/teardown tutorial tests unless the `coverage/` directory exists and the virtualenv's `bin/` directory (with `coverage`) is on the binary search path.
- The repository's `.python-version` pins `3.11`, so `uv run --no-sync` under Python 3.12.3 logs a Python version mismatch warning even though all 340 tests pass.
- Running `uv sync --group tests` without `--no-default-groups` pulls the entire 92-package docs/dev toolchain (e.g., `zensical`, `zizmor`, `prek`, `pillow`); pass `--no-default-groups --group tests` for faster test-only setup.

### Quote Tweet Draft
> SQLModel lets FastAPI and Python devs define SQL tables and validation models in one class. 0.0.54 keeps add_columns() in Session.exec() (340 tests, 99% cov), but ty still needs an ignore comment.
> 
> Full test log & gotchas: https://github.com/lauzhihao/x-repro-lab/issues/61
