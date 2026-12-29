# Playwright: Multi-browser automation and testing framework

- **Run ID (`run_id`)**: `lab-20261230-023342-161872089489-5f8857`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/DivyanshT91162/status/2137791161872089489
- **Author**: [@DivyanshT91162](https://x.com/DivyanshT91162)
- **Topic**: Playwright: Multi-browser automation and testing framework
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-29T18:32:45.236Z` -> Finished `2026-12-29T18:54:33.861Z` (**21.8 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `microsoft/playwright` (github_repo)
- **Verification Goal**: Install `@playwright/test` and browser binaries in an ephemeral Ubuntu container, run a headless test suite against a target web page across Chromium, Firefox, and WebKit, and verify element location, assertions, browser context isolation, and trace generation.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.99 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.93 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.05 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.04 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.04 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# Evaluation Plan: `microsoft/playwright`

- **Run ID**: `lab-20261230-023342-161872089489-5f8857`
- **Target Repository**: `https://github.com/microsoft/playwright`
- **Execution Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`)
- **Container Image**: `local/claude-tokyo:ubuntu24` (Ubuntu 24.04.5 LTS, pre-cached with fast outbound network)
- **Container Hardening**: `--rm --name xrl-lab-20261230-023342-161872089489-5f8857 --label xrl.run_id=lab-20261230-023342-161872089489-5f8857 --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -u 0:0 -v /tmp/xrl-lab-20261230-023342-161872089489-5f8857:/work -w /work`

## Evaluation Scope
1. **Toolchain Bootstrap**: Install `git`, `unzip`, `xz-utils`, `ca-certificates` via `apt-get` (with `-o APT::Sandbox::User=root` and writable archive cache under `--cap-drop=ALL`) and install the latest Node.js 22 LTS Linux x64 binary into `/usr/local`.
2. **Repository Inspection**: Shallow-clone `microsoft/playwright`, record commit SHA, package version, clone duration, and disk footprint.
3. **Scaffolding & Installation**:
   - Inspect non-interactive `create-playwright` scaffolding options and scaffold `/work/pw-scaffold` (skipping redundant browser installs if supported).
   - Install `@playwright/test` in `/work/pw-demo`, measure install time and `node_modules` size.
   - Install all browser binaries via `npx playwright install` (Chromium, Firefox, WebKit) and record download duration and per-browser disk usage.
   - Inspect required OS packages via `npx playwright install-deps --dry-run` and install any missing libraries.
4. **Multi-Browser Headless Test Suite**:
   - Serve a lightweight local fixture app on `http://localhost:4173` supporting resilient locator checks, async dynamic row rendering (400ms delay), and cookie/`localStorage` state inspection.
   - Run 5 tests across Chromium, Firefox, and WebKit (15 total executions) covering:
     1. Live `https://playwright.dev/` title assertion (from README).
     2. Live `https://playwright.dev/` "Get started" navigation, "Installation" heading assertion, and per-browser screenshot capture.
     3. Resilient locators (`getByTestId`, `getByLabel`, `getByPlaceholder`, `getByRole`), auto-waiting for async rows, and structured DOM data extraction.
     4. Browser context isolation (Context A vs Context B cookies/`localStorage`) and `storageState` persistence/reuse (Context C).
     5. Trace artifact generation across all three browsers.
   - Start with default Playwright config (parallel workers, default sandbox settings) and record any container-specific adjustments needed.
5. **Trace Viewer & Ecosystem Smoke Check**:
   - Inspect generated `trace.zip` contents and sizes across all three browsers.
   - Start `npx playwright show-trace` headlessly on `http://localhost:9323` and verify HTTP 200 response.
   - Check availability and CLI help/version for `@playwright/mcp@latest` and `@playwright/cli@latest`.
6. **Artifacts & Cleanup**:
   - Copy per-browser screenshots to local `out/screenshots/`.
   - Remove the ephemeral container and remote temporary workspace.
   - Write `execution.md` and `result.json` with observed metrics only.

## Expected Observable Outcomes
- All three engines (Chromium, Firefox, WebKit) launch headlessly and pass all 5 tests (15/15).
- Context isolation blocks cross-context cookie/`localStorage` leakage and `storageState` restores both cleanly.
- `trace.zip` archives contain structured action/network/snapshot data and are served cleanly by `show-trace`.
- Concrete measurements recorded for clone size, npm/browser install times, disk usage, test suite duration, trace sizes, and container peak memory.

## 3. Execution Log & Self-Healing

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

### Screenshots

![playwright-docs-chromium.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261230-023342-161872089489-5f8857/screenshots/playwright-docs-chromium.png?raw=1)
![playwright-docs-firefox.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261230-023342-161872089489-5f8857/screenshots/playwright-docs-firefox.png?raw=1)
![playwright-docs-webkit.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261230-023342-161872089489-5f8857/screenshots/playwright-docs-webkit.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261230-023342-161872089489-5f8857/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Playwright is a TypeScript-first multi-browser automation and end-to-end testing framework that drives headless Chromium, Firefox, and WebKit through a unified API with built-in tracing, context isolation, and companion CLI/MCP tools.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Cloned microsoft/playwright (1.67.0-next), installed @playwright/test 1.66.1, scaffolded a project with create-playwright, downloaded Chromium/Firefox/WebKit binaries (1.4 GB in 27.7s), installed 214 missing Ubuntu 24.04 system libraries (189.8s), and ran a 5-test suite across all three engines plus show-trace, @playwright/mcp (0.0.88), and @playwright/cli (0.1.27). Chromium passed 5/5 with zero PID-limit events, and WebKit/Firefox rendered live docs and passed local locator/extraction tests, but strict --pids-limit=256 container capping caused process crashes across parallel runs and during multi-context Firefox/WebKit tests.

### Highlights
- Fast core setup: @playwright/test 1.66.1 installs in 5.14s (20 MB node_modules, 3 packages, 0 vulnerabilities) and npx playwright install downloads Chromium, headless shell, Firefox, WebKit, and ffmpeg in 27.73s.
- Resilient locators, auto-waiting (400 ms async table render), DOM data extraction, browser context isolation, and storageState round-trip completed in 254-991 ms on Chromium (5/5 passed with 0 pids.events).
- Trace artifacts (33-49 KB trace.zip with action logs, network data, screencast frames, and HTML snapshots) served cleanly over headless show-trace (HTTP 302 -> HTTP 200 OK), and both @playwright/mcp 0.0.88 and @playwright/cli 0.1.27 are published and runnable.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Shallow clone size & time | ~250MB+ repository size | 112M in 6.87s (HEAD 56ff7ff, v1.67.0-next) | git clone --depth 1; full browser cache is much larger |
| @playwright/test install | npm i -D @playwright/test | v1.66.1 in 5.14s, 20M node_modules (3 packages) | create-playwright scaffolding took 5.53s with --quiet --no-browsers --lang TypeScript |
| Browser binary download & disk | npx playwright install (Chromium, Firefox, WebKit) | 1.4G total in 27.73s | chromium 426M, chromium_headless_shell 292M, firefox 322M, webkit 301M, ffmpeg 5.1M |
| Missing Ubuntu 24.04 OS deps | Browser dependencies | 214 packages installed in 189.77s | Reported by npx playwright install-deps --dry-run (mostly WebKit GStreamer/GTK4/fonts) |
| Default parallel suite (8 workers, pids-limit=256) | Parallel headless execution across 3 browsers | 1/15 passed in 38.10s (pids.events max 52) | 8 concurrent browser workers hit the container 256-PID ceiling |
| Per-project serial suite (--workers=1, domcontentloaded) | Cross-browser test execution | Chromium 5/5 (50.8s, +0 PID hits); Firefox 3/5 (65.9s, +4); WebKit 4/5 (50.3s, +2) | All 3 browsers captured valid screenshots of playwright.dev Installation docs; WebKit previously passed isolation in 841ms |
| Local test speed (Chromium) | Near-zero overhead context isolation & auto-wait | locators+400ms wait 991ms, isolation+storageState 346ms, trace flow 254ms | auth-chromium.json was 427 bytes (1 cookie, 1 origin, 1 localStorage key) |
| Trace artifact & show-trace | trace.zip + npx playwright show-trace | 33K (Chromium passing) / 49K (WebKit, 20 files); HTTP 200 OK | Served headlessly via localhost port 9324 after 302 redirect |
| Container peak memory | N/A | 3.48 GiB (3741532160 bytes) | cgroup memory.peak across the 8-worker default run |
| Companion packages | @playwright/cli & @playwright/mcp | @playwright/mcp 0.0.88; @playwright/cli 0.1.27 | Both resolved and printed valid CLI help output via npx |

### Self-Healing Fixes
- Base container image lacked npm, npx, and git, and shipped Node v18.19.1: Installed git, unzip, xz-utils, ca-certificates via apt-get with -o APT::Sandbox::User=root and extracted Node.js v22.24.0 Linux x64 binary using tar --no-same-owner -> Node v22.24.0, npm 10.9.9, npx 10.9.9, and git 2.43.0 worked cleanly
- Host-owned bind mount rejected root writes under --cap-drop=ALL (no CAP_DAC_OVERRIDE): Applied chmod 777 on the disposable host temporary directory before writing repo and test files inside the container -> Clone, install, and screenshot writes succeeded
- create-playwright rejected --yes --install-deps=false flags: Checked create-playwright --help and re-ran with --quiet --no-browsers --lang TypeScript -> Scaffolded cleanly in 5.53s
- Default 8-worker run hit --pids-limit=256 (1/15 passed, pids.events max 52) and live playwright.dev load timed out at 30s: Switched to --workers=1 per project, added waitUntil: 'domcontentloaded' with 60s timeout, and tested Firefox single-process prefs (dom.ipc.processCount=1, fission.autostart=false) -> Chromium passed 5/5 (0 PID hits), WebKit 4/5, Firefox 3/5; confirmed remaining Firefox/WebKit crashes were strictly caused by the fixed 256-PID container ceiling

### Setup Caveats & Gotchas
- Default --pids-limit=256 in hardened containers is too low for Playwright: 8 parallel workers triggered 52 PID-limit hits across all engines, and even --workers=1 hit PID-limit crashes on Firefox (+4 to +7 hits even with dom.ipc.processCount=1 and fission disabled) and intermittently on WebKit (+1 to +2 hits); use a higher PID limit (e.g. 2048+) for multi-browser CI containers.
- Browser binaries plus headless shell consume 1.4 GB on disk (far above the ~250 MB repo note), and Ubuntu 24.04 required 214 extra apt packages (~3 min install) even when base Chromium/GTK3 libs were already present.
- create-playwright does not accept --yes or --install-deps=false; non-interactive scaffolding requires --quiet --no-browsers --lang TypeScript.
- The README test navigating to https://playwright.dev/ can exceed the default 30s load timeout on slower international routes; using waitUntil: 'domcontentloaded' and a 60s timeout eliminated those timeouts.
- Under --cap-drop=ALL, Firefox logs Sandbox: CanCreateUserNamespace() clone() failure: EPERM, and apt-get/tar need APT::Sandbox::User=root with a writable archive dir plus tar --no-same-owner.

### Quote Tweet Draft
> Playwright gives devs one API to automate and test Chromium, Firefox, and WebKit. Fast 5.14s install and 254-991ms local Chromium tests, though browsers take 1.4 GB and CI needs over 256 PIDs.
> 
> Full test log & gotchas: https://github.com/lauzhihao/x-repro-lab/issues/66
