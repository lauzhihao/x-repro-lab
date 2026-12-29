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
