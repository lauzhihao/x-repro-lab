# Hands-On Execution Log: `microsoft/playwright`

- **Run ID**: `lab-20261230-023342-161872089489-5f8857`
- **Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), Docker `29.4.0`
- **Container**: `local/claude-tokyo:ubuntu24` (`Ubuntu 24.04.5 LTS (Noble Numbat)`, kernel `Linux 7.0.0-44-generic x86_64`), hardened with `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -u 0:0`
- **Verdict**: `repro_with_gotcha`

## 1. Environment Probe & Toolchain Bootstrap

The base image `local/claude-tokyo:ubuntu24` defaulted to non-root user `claude` and shipped Node `v18.19.1` without `npm`, `npx`, or `git`. Launching as `-u 0:0` and installing `git`, `unzip`, `xz-utils`, `ca-certificates` plus the official Node.js 22 LTS binary succeeded after passing `--no-same-owner` to `tar` and running `apt-get` with `-o APT::Sandbox::User=root -o Dir::Cache::Archives=/tmp/apt-archives` (required under `--cap-drop=ALL`).

```text
/usr/local/bin/node
/usr/local/bin/npm
/usr/local/bin/npx
/usr/bin/git
/usr/bin/unzip
node: v22.24.0
npm: 10.9.9
npx: 10.9.9
git: git version 2.43.0
```

First clone attempt into `/work/playwright-repo` returned `Permission denied` because `--cap-drop=ALL` drops file-ownership override over the host-owned bind mount; running `chmod 777` on the disposable host temp directory resolved it cleanly.

## 2. Repository Clone & Metadata

```bash
time -p git clone --depth 1 https://github.com/microsoft/playwright.git /work/playwright-repo
```

```text
HEAD: 56ff7ff
real 6.87
user 0.95
sys 0.15
commit_date: 2026-12-29T10:39:16-08:00
pkg_version: 1.67.0-next
repo_size: 112M
```

## 3. Package Install & Project Scaffolding

Manual installation (`@playwright/test`):

```bash
mkdir -p /work/pw-demo && cd /work/pw-demo && npm init -y && time -p npm i -D @playwright/test
```

```text
added 3 packages, and audited 4 packages in 5s
found 0 vulnerabilities
real 5.14
user 1.48
sys 0.30
pw_version: Version 1.66.1
node_modules_size: 20M
```

Non-interactive scaffolding via `npm init playwright@latest`:
- First attempt with `--yes --lang=ts --quiet --no-examples --install-deps=false` failed (`error: unknown option '--yes'`, exit code 1).
- Re-running with valid options from `create-playwright --help`:

```bash
cd /work/pw-scaffold && time -p npm init playwright@latest -- --quiet --no-browsers --lang TypeScript
```

```text
✔ Success! Created a Playwright Test project at /work/pw-scaffold
Generated: .gitignore, package.json, package-lock.json, playwright.config.ts, tests/example.spec.ts
real 5.53
user 1.70
sys 0.41
```

## 4. Browser Binaries & System Dependencies

```bash
cd /work/pw-demo && time -p npx playwright install
du -sh /root/.cache/ms-playwright/*
du -sh /root/.cache/ms-playwright
```

```text
426M    /root/.cache/ms-playwright/chromium-1260
292M    /root/.cache/ms-playwright/chromium_headless_shell-1260
5.1M    /root/.cache/ms-playwright/ffmpeg-1013
322M    /root/.cache/ms-playwright/firefox-1589
301M    /root/.cache/ms-playwright/webkit-2413
real 27.73
user 17.11
sys 4.59
TOTAL_BROWSERS: 1.4G
```

Playwright reported missing system libraries via `npx playwright install-deps --dry-run`:

```text
Missing system dependencies (214): ...
```

Installing all 214 packages with `apt-get -o APT::Sandbox::User=root -o Dir::Cache::Archives=/tmp/apt-archives install -y --no-install-recommends`:

```text
real 189.77
user 7.68
sys 6.63
npx playwright install-deps --dry-run -> All system dependencies are installed.
```

## 5. Multi-Browser Test Suite Execution

Built a local Node HTTP fixture (`local-server.mjs` listening on `http://localhost:4173`) and a 5-test suite (`tests/eval.spec.ts`) covering:
1. `playwright.dev has title` (README example)
2. `playwright.dev get started link` (README example + per-browser screenshot capture)
3. `resilient locators, auto-wait, and dynamic data extraction` (`getByTestId`, `getByLabel`, `getByPlaceholder`, `getByRole`, 400ms async table render, DOM extraction)
4. `browser context isolation and storageState reuse` (Context A sets cookie + `localStorage`, Context B verifies empty isolation, `storageState` saved and loaded into Context C)
5. `trace artifact interaction flow` (navigation + interaction verifying per-test trace capture)

### Run A: Default config (`8 workers`, default `load` wait, 30s timeout)

```bash
time -p npx playwright test
```

```text
Running 15 tests using 8 workers
1 passed (webkit get started link, 14.7s), 14 failed
EXIT_CODE=1
real 38.10
cgroup memory.peak: 3741532160 bytes (~3.48 GiB)
cgroup pids.max: 256
cgroup pids.events: max 52
```

All three engines suffered `Target crashed`, `SIGABRT`, or `SIGSEGV` as 8 parallel browser workers exceeded `--pids-limit=256`.

### Run B: Serial execution (`--workers=1`, default `load` wait, 30s timeout)

```bash
time -p npx playwright test --workers=1
```

```text
Running 15 tests using 1 worker
chromium: 4/5 passed (get started link timed out on load at 30.1s; isolation 328ms; locators 1.0s; trace flow 157ms)
firefox:  3/5 passed (get started link 214ms & isolation 497ms crashed with Target crashed)
webkit:   4/5 passed (get started link timed out on load at 35.1s; isolation 841ms passed; locators 1.3s; trace flow 392ms)
11 passed, 4 failed (2.1m / real 128.60s)
EXIT_CODE=1
cgroup pids.events: max 56 (+4 during firefox)
```

### Run C: Per-project serial execution (`waitUntil: "domcontentloaded"`, 60s timeout, Firefox single-process prefs)

```bash
for proj in chromium firefox webkit; do
  npx playwright test --project="$proj" --workers=1
done
```

| Project | Result | Suite Wall Time | `pids.events` Delta | Screenshots Saved |
|---|---|---|---|---|
| `chromium` | 5/5 passed | 50,785 ms (`real 51.63s`) | `0` (56 -> 56) | `129 KB` (`playwright-docs-chromium.png`) |
| `firefox` | 3/5 passed | 65,875 ms (`real 66.34s`) | `+4` (56 -> 60) | `151 KB` (`playwright-docs-firefox.png`) |
| `webkit` | 4/5 passed | 50,273 ms (`real 50.75s`) | `+2` (60 -> 62) | `349 KB` (`playwright-docs-webkit.png`) |

Key individual passing timings from Run C:
- `chromium`: `playwright.dev has title` `12.9s`, `get started link` `35.5s`, `resilient locators + auto-wait + extraction` `991ms`, `context isolation + storageState` `346ms`, `trace artifact flow` `254ms`.
- `firefox`: `playwright.dev has title` `43.0s`, `get started link` `18.7s`, `resilient locators + auto-wait + extraction` `1.3s`. (`isolation` hit `Target crashed` at `453ms`; `trace flow` hit target closed at `857ms`.)
- `webkit`: `playwright.dev has title` `39.2s`, `get started link` `8.5s`, `resilient locators + auto-wait + extraction` `1.2s`, `trace artifact flow` `414ms`. (`isolation` hit `Aborted (core dumped)` at `103ms`; it had passed in `841ms` in Run B.)

### Run D: Focused isolation & `storageState` checks

- `firefox -g "isolation"`: failed at `654ms` (`pids.events` `62 -> 69`, `+7`).
- `webkit -g "isolation"`: failed at `527ms` (`pids.events` `69 -> 70`, `+1`).
- `chromium -g "isolation"`: **passed** in `440ms` (`912ms` wall time). Generated `auth-chromium.json` (`427` bytes, `cookies: 1`, `origins: 1`, `localStorage_keys: 1`).

## 6. Trace Inspection & Headless `show-trace`

Inspected passing Chromium `trace.zip` (`33K`) and WebKit `trace.zip` (`49K`, `20` files):
- Contains `test.trace`, `*-trace.trace`, `*-trace.network`, `*-trace.stacks`, `screencast/*.jpeg`, `resources/*.html`, `src/*.ts`, and `attachments/*`.

```bash
npx playwright show-trace --host localhost --port 9324 "$CHROME_TRACE"
```

```text
GET http://localhost:9324/ -> HTTP/1.1 302 Found
Location: ./a673b5a183380bd83f80b003b7896949/trace/index.html?...
GET http://localhost:9324/a673b5a183380bd83f80b003b7896949/trace/index.html -> HTTP/1.1 200 OK
Content-Type: text/html
Content-Length: 2687
```

## 7. Companion Ecosystem Packages (`@playwright/mcp` & `@playwright/cli`)

- `@playwright/mcp@latest`: version `0.0.88`; `--version` and `--help` succeeded cleanly.
- `@playwright/cli@latest`: version `0.1.27`; `--help` succeeded cleanly (`playwright-cli - run playwright mcp commands from terminal`).

## 8. Captured Visual Artifacts

Screenshots were copied to `/tmp/xrl-lab-20261230-023342-161872089489-5f8857/out/screenshots/` and visually verified (all three render the live Playwright Installation docs page cleanly; WebKit captured at higher DPI):
- `/tmp/xrl-lab-20261230-023342-161872089489-5f8857/out/screenshots/playwright-docs-chromium.png` (129 KB)
- `/tmp/xrl-lab-20261230-023342-161872089489-5f8857/out/screenshots/playwright-docs-firefox.png` (151 KB)
- `/tmp/xrl-lab-20261230-023342-161872089489-5f8857/out/screenshots/playwright-docs-webkit.png` (349 KB)

## 9. Cleanup Verification

Removed `/work/*`, removed container `xrl-lab-20261230-023342-161872089489-5f8857`, and deleted remote `/tmp/xrl-lab-20261230-023342-161872089489-5f8857`. Confirmed `docker ps -a --filter label=xrl.run_id=lab-20261230-023342-161872089489-5f8857` is empty and `REMOTE_DIR_CLEAN`.
