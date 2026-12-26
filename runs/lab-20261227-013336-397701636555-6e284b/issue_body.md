# affectUI: React UI components for AI agents

- **Run ID (`run_id`)**: `lab-20261227-013336-397701636555-6e284b`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/stopslopai/status/2136758397701636555
- **Author**: [@stopslopai](https://x.com/stopslopai)
- **Topic**: affectUI: React UI components for AI agents
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-26T17:32:46.773Z` -> Finished `2026-12-26T17:47:12.722Z` (**14.4 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `flohoeller/affectui` (github_repo)
- **Verification Goal**: Clone flohoeller/affectui into a disposable container, set up a minimal React 19 project, install and render a sample free component (e.g., Tool Call Card) via the shadcn registry or local source file, and verify build success and zero dependency on Tailwind or external CSS setup.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.96 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.91 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.05 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# Hands-On Evaluation Plan: `flohoeller/affectui`

- **Run ID**: `lab-20261227-013336-397701636555-6e284b`
- **Target Repo**: `https://github.com/flohoeller/affectui` (MIT, React 19 UI components for AI agents)
- **Node & Container**: `ubuntu_rtx5060` (SSH `ubuntu-rtx5060`), disposable Docker container using `local/claude-tokyo:ubuntu24` with `--rm --label xrl.run_id=lab-20261227-013336-397701636555-6e284b --name xrl-lab-20261227-013336-397701636555-6e284b --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -v /tmp/xrl-lab-20261227-013336-397701636555-6e284b:/work -w /work`.
- **Image Selection Rationale**: `node:22-slim` had no outbound network access inside the isolated container probe, while `local/claude-tokyo:ubuntu24` reached `github.com`, `www.affectui.com`, `registry.npmjs.org`, and `nodejs.org` over HTTP/2 200 and includes `curl`, `tar`, `gzip`, `python3`, and `google-chrome`.
- **Unprivileged Tooling Bootstrap**: Since `local/claude-tokyo:ubuntu24` runs as `uid=1000(claude)` with Node 18.19.1 and without `npm`/`npx`/`git`, Node.js v22.14.0 (`linux-x64`) is extracted into `/work/tools/node22` and the repository archive (`refs/heads/main.tar.gz`) is downloaded into `/work/affectui-repo` via `curl`. No host OS edits or `apt-get` calls are made.

## Verification Steps
1. **Repository Audit**: Download `flohoeller/affectui`, count `.tsx` files across `components/`, `blocks/`, `illustrations/`, `motion/` (comparing unique base items vs clean/classic variants against the README's "75 free items" badge), inspect `skills/`, measure file sizes, and statically scan every `.tsx` import statement across the entire repo to verify zero Tailwind/CSS/animation-library dependencies.
2. **Live Endpoints Probe**: Fetch `https://www.affectui.com/r/tool-call-card-clean.json` and compare its embedded source against the repo file; check `https://www.affectui.com/llms.txt`; send MCP JSON-RPC `initialize` and `tools/list` to `https://www.affectui.com/api/mcp`.
3. **Minimal React 19 + TypeScript + Vite App**: Initialize `/work/demo-app` with only `react@^19`, `react-dom@^19`, `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom` (strict TypeScript, `@/*` alias, zero Tailwind/PostCSS/CSS/motion libraries).
4. **Dual Installation Workflows**:
   - Test `npx shadcn@latest add https://www.affectui.com/r/tool-call-card-clean.json --yes` *without* `components.json` first to capture authentic developer experience.
   - Test `shadcn@latest add` with a minimal `components.json` (including the `@affectui` registry namespace from the README, still zero Tailwind packages) for `tool-call-card-clean` and `@affectui/thinking-loader-clean`. Diff `package.json` before and after.
   - Direct copy-paste `decision-inbox-clean.tsx` and `number-ticker.tsx` from `/work/affectui-repo` into `src/components/ui/` and diff registry-installed `tool-call-card-clean.tsx` against the repo copy.
5. **Build, Typecheck & Runtime Verification**:
   - Render `ToolCallGroup` + 3 `ToolCallCard` states (`running`, `success` expanded, `error` with retry), `ThinkingLoader`, `NumberTicker`, and `DecisionInbox` in both light and dark (`className="dark" data-theme="dark"`) panels with zero CSS file imports.
   - Run `npx tsc --noEmit` and `npm run build`, checking bundle asset sizes (confirming zero external CSS files emitted).
   - Serve via `vite preview` and inspect using headless Chrome (`--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage`) + CDP to check injected `<style>` tags, zero console/page errors, light vs dark computed style differences, interactive expand/retry clicks, and capture screenshot(s).
6. **Cleanup & Reporting**: Copy screenshots to local output dir, remove remote temporary dir, verify no residual container exists, visually inspect screenshots, and write `execution.md` and `result.json`.

## Expected Observable Behavior
- Every `.tsx` file compiles strictly under React 19 + TypeScript without external CSS, Tailwind, or animation libraries.
- Production build emits zero `.css` bundles; styles are injected into the DOM at runtime.
- Light and dark mode render cleanly and interactively respond to clicks/retries.
- Any `shadcn` CLI friction in a Tailwind-free Vite project (e.g., requiring `components.json`) is captured honestly.

## 3. Execution Log & Self-Healing

# Execution Log: `flohoeller/affectui`

- **Run ID**: `lab-20261227-013336-397701636555-6e284b`
- **Repository**: `https://github.com/flohoeller/affectui` (MIT, 2,531 stars, default branch `main`, pushed `2026-12-26T11:00:45Z`)
- **Execution Node**: `ubuntu_rtx5060` (SSH `ubuntu-rtx5060`), disposable Docker container `local/claude-tokyo:ubuntu24` (`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`)
- **Screenshots**:
  - `/tmp/xrl-lab-20261227-013336-397701636555-6e284b/out/screenshots/demo-light-dark.png`
  - `/tmp/xrl-lab-20261227-013336-397701636555-6e284b/out/screenshots/demo-after-retry.png`

---

## 1. Environment Probe & Container Bootstrap

Probing available Docker images showed `node:22-slim` lacked outbound connectivity inside the isolated container, whereas `local/claude-tokyo:ubuntu24` reached `github.com`, `www.affectui.com`, `registry.npmjs.org`, and `nodejs.org` with HTTP/2 200. It runs as `uid=1000(claude)` (`x86_64`) with Node `v18.19.1`, `curl`, `tar`, `gzip`, `python3`, and `google-chrome` (no `npm`, `npx`, or `git`).

To keep all work unprivileged inside `/work`, Node.js `v22.14.0` (`linux-x64`) was bootstrapped into `/work/tools/node22`, and the `main` branch tarball was fetched into `/work/affectui-repo`:

```text
=== Bootstrap Node v22.14.0 ===
node_bootstrap_ms=5643
v22.14.0
10.9.2
10.9.2
=== Download affectui main tarball ===
repo_tarball_bytes=15866651 repo_fetch_extract_ms=3061
```

Top-level directories in `/work/affectui-repo`: `.github`, `blocks`, `components`, `illustrations`, `motion`, `skills`, plus `CONTRIBUTING.md`, `LICENSE`, `README.md`.

---

## 2. Full Repository Audit (128 `.tsx` Files)

A Python scan inspected every `.tsx` file across `components/`, `blocks/`, `illustrations/`, and `motion/` for file counts, sizes, line counts, CSS files, dark-mode selectors, `prefers-reduced-motion`, Tailwind directives, and all import statements (`import ... from`, bare `import`, dynamic `import()`, `require()`):

```json
{
  "dir_counts": {
    "components": { "tsx_files": 102, "unique_base_items": 51, "non_tsx_files": [] },
    "blocks": { "tsx_files": 4, "unique_base_items": 2, "non_tsx_files": [] },
    "illustrations": { "tsx_files": 18, "unique_base_items": 18, "non_tsx_files": [] },
    "motion": { "tsx_files": 4, "unique_base_items": 4, "non_tsx_files": [] }
  },
  "total_tsx_files": 128,
  "total_unique_base_items": 75,
  "css_files_in_repo": [],
  "size_bytes": { "min": 2096, "median": 16864, "max": 163101, "total": 2439619 },
  "line_counts": { "min": 57, "median": 433, "max": 990 },
  "tool_call_card_clean": { "bytes": 34065, "lines": 990 },
  "use_client_count": 128,
  "inline_or_injected_style_count": 128,
  "prefers_reduced_motion_count": 122,
  "dark_mode_selector_count": 125,
  "all_unique_imports": ["react"],
  "non_react_imports": {},
  "tailwind_directive_suspects": []
}
```

Key observations:
- Exactly **75 unique free base items** match the README badge (`51` components + `2` blocks + `18` illustrations + `4` motion effects). Components and blocks ship both `*-clean.tsx` and classic `*.tsx` variants (128 `.tsx` files total).
- Zero `.css`/`.scss`/`.sass`/`.less` files and zero non-`react` imports across the entire repository.
- Largest file: `illustrations/region-dach.tsx` (`163,101` bytes); smallest: `components/spinner.tsx` (`2,096` bytes).
- Exceptions to `prefers-reduced-motion` (6 static items): `empty-state`, `kbd`, `separator` (both clean and classic).
- Exceptions to dark-mode selectors (3 items): `spinner-clean.tsx`, `spinner.tsx`, `illustrations/side-folder.tsx`.
- Note on README showcase vs repo: several flagship items shown in the README (Agent Tree, Trace Waterfall, Context Map, Agent Handoff) are marked Pro (263 additional items outside this repository).

---

## 3. Live Registry, `llms.txt`, and MCP Endpoint Probes

```text
=== Probe live registry JSON vs repo file ===
registry_fetch_ms=36213 registry_bytes=35885
schema: https://ui.shadcn.com/schema/registry-item.json
name: tool-call-card-clean type: registry:ui
dependencies: [] devDependencies: None registryDependencies: None
files: [('registry/tool-call-card-clean/tool-call-card-clean.tsx', 'registry:ui', 34018)]
registry_matches_repo_exact: True

=== Probe llms.txt ===
llms_http=200 llms_bytes=87354

=== Probe MCP endpoint ===
mcp_init_status: HTTP/2 200
serverInfo: {"name":"affectui","version":"1.0.0"}
mcp_tools_count: 4
 - search_components
 - list_components
 - get_component
 - get_source
```

Note: The first `curl` fetch of `tool-call-card-clean.json` took `36,213` ms (cold/network latency on the first registry hit), while later `shadcn` CLI fetches finished in `2.4s–4.1s`.

---

## 4. Minimal React 19 + TypeScript + Vite Setup (Zero Tailwind/CSS)

Created `/work/demo-app` with only `react` and `react-dom` as dependencies and `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite` as devDependencies (strict TypeScript, `@/*` alias pointing to `./src/*`).

```text
added 68 packages in 1m
npm_install_ms=64610
react: 19.3.1
react-dom: 19.3.1
vite: 6.4.6
typescript: 5.9.3
@vitejs/plugin-react: 4.7.0
```

---

## 5. Dual Installation Tests & `shadcn@4.24.1` Corruption Bug

### 5A. `shadcn@latest add` without `components.json`

Running `npx --yes shadcn@latest add https://www.affectui.com/r/tool-call-card-clean.json --yes` in a project without `components.json` did not bypass setup; it prompted interactively for `components.json` creation and component library selection (`Base UI`, `React Aria`, `UI SDK`, `Radix UI`). With stdin closed (`< /dev/null`), it exited cleanly (`rc=0`, `elapsed_ms=83713` including CLI download) without creating any files:

```text
? You need to create a components.json file to add components. Proceed? › (Y/n)
```

### 5B. `shadcn@latest add` with minimal Tailwind-free `components.json` (`cssVariables: false`)

Adding a minimal `components.json` (empty `tailwind.config` and `tailwind.css`, `"cssVariables": false`, and the `@affectui` registry namespace from the README) installed both components without modifying `package.json`:

```text
shadcn_direct_url_rc=0 elapsed_ms=2447
✔ Created 1 file: src/components/ui/tool-call-card-clean.tsx
shadcn_namespace_rc=0 elapsed_ms=4053
✔ Created 1 file: src/components/ui/thinking-loader-clean.tsx
shadcn CLI version: 4.24.1
PACKAGE_JSON_UNCHANGED=true
```

**Critical gotcha discovered by diffing against the repo**: `shadcn@4.24.1` silently corrupted space-separated string literals in both installed `.tsx` files when `"cssVariables": false` was set (even though the upstream registry JSON was byte-for-byte identical to the repo):

```diff
--- /work/affectui-repo/components/tool-call-card-clean.tsx
+++ src/components/ui/tool-call-card-clean.tsx
@@ -124,7 +124,7 @@
-      className={["ui-tclc", className].filter(Boolean).join(" ")}
+      className={["ui-tclc", className].filter(Boolean).join("")}
@@ -162,7 +162,7 @@
-            <svg className="ui-tclc__ok" viewBox="0 0 16 16" aria-hidden="true">
+            <svg className="ui-tclc__ok" viewBox="0 16" aria-hidden="true">
@@ -184,8 +184,8 @@
-                    <svg viewBox="0 0 16 16" aria-hidden="true">
-                      <path d="M2.75 8a5.25 5.25 0 1 0 1.6-3.77" />
+                    <svg viewBox="0 16" aria-hidden="true">
+                      <path d="M2.75 8a5.25 5.25 0 1 1.6-3.77" />
```

The exact same corruption occurred in `thinking-loader-clean.tsx` (`viewBox="0 0 16 16"` -> `viewBox="0 16"`, `.join(" ")` -> `.join("")`).

### 5C. Root-cause isolation & fix (`cssVariables: true`)

Re-running `shadcn@latest add` with `"cssVariables": true` in `components.json` eliminated the corruption completely and produced byte-for-byte matches for both files:

```text
CSSVARS_TRUE_IDENTICAL=true
REINSTALL_TCC_EXACT=true
REINSTALL_TLC_EXACT=true
```

Two additional items (`decision-inbox-clean.tsx` and `motion/number-ticker.tsx`) were copied directly from `/work/affectui-repo` into `src/components/ui/`.

---

## 6. Typecheck, Production Build & Headless Chrome CDP Verification

Created `src/App.tsx` (zero CSS file imports) rendering 10 component instances across side-by-side light and dark (`className="dark" data-theme="dark"`) panels: `ToolCallGroup` + 3 `ToolCallCard` states (`running`, `success` expanded, `error` with `onRetry`), `ThinkingLoader` (active and `done`), `NumberTicker`, and `DecisionInbox`.

```text
tsc_ms=906
vite v6.4.6 building for production...
✓ 32 modules transformed.
dist/index.html                  0.43 kB │ gzip:  0.31 kB
dist/assets/index-BFJMGvDP.js  278.15 kB │ gzip: 83.88 kB
✓ built in 508ms
vite_build_ms=735
css_asset_count=0
```

Served `dist/` via `vite preview` and verified in headless Google Chrome via CDP (`1280x1100`, `deviceScaleFactor: 2`):

```json
{
  "audit": {
    "title": "affectUI Zero-CSS Verification",
    "styleTags": [
      { "href": null, "precedence": null, "len": 1530 },
      { "href": null, "precedence": null, "len": 5610 },
      { "href": null, "precedence": null, "len": 16145 },
      { "href": null, "precedence": null, "len": 8983 }
    ],
    "stylesheetLinks": 0,
    "lightCardBg": "rgb(255, 255, 255)",
    "darkCardBg": "rgb(28, 28, 30)",
    "lightCardColor": "rgba(0, 0, 0, 0.88)",
    "darkCardColor": "rgba(255, 255, 255, 0.9)",
    "svgCount": 38,
    "invalidViewBoxes": [],
    "hasRetryBtn": true,
    "lightErrorCardsBefore": 1
  },
  "clickRes": { "clicked": true },
  "afterRetry": {
    "lightErrorCardsAfter": 0,
    "lightSuccessCardsAfter": 2
  },
  "consoleErrors": [],
  "pageErrors": [],
  "failedRequests": []
}
```

Visual inspection of both screenshots confirmed crisp typography, icons, syntax-highlighted JSON blocks, dark-mode switching, live timer progression (`3.5s` -> `4.5s`), odometer update (`48,240` -> `49,820`), phase transition (`Planning run` -> `Calling tools`), and error-to-success retry transition (`verify_build` switched to blue check `310ms`). Two minor observations from the screenshots: `verify_build` (with `openOnError` set and initial `status="error"`) rendered folded on first mount, while `deploy_preview` (with `defaultOpen`) rendered expanded; and `DecisionInbox` rendered slightly narrower than its parent panel width.

---

## 7. Self-Healing Events Recorded

1. `node:22-slim` lacked outbound network inside the isolated container -> switched to `local/claude-tokyo:ubuntu24` and bootstrapped Node `v22.14.0` unprivileged inside `/work/tools/node22`.
2. `bash -s` stdin consumption caused `npx` to swallow remaining script lines -> wrote scripts to `/work/step5.sh` and `/work/step6.sh` with `< /dev/null` on `npx` calls.
3. `shadcn@4.24.1` with `"cssVariables": false` corrupted SVG `viewBox`/path attributes and `.join(" ")` calls -> verified `"cssVariables": true` keeps installed files byte-for-byte identical to the upstream repo.

---

## 8. Cleanup

Both screenshots were retrieved locally, `/tmp/xrl-lab-20261227-013336-397701636555-6e284b` was removed from `ubuntu-rtx5060`, and `docker ps -a --filter label=xrl.run_id=lab-20261227-013336-397701636555-6e284b -q` returned `0` residual containers.

### Screenshots

![demo-after-retry.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-013336-397701636555-6e284b/screenshots/demo-after-retry.png?raw=1)
![demo-light-dark.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-013336-397701636555-6e284b/screenshots/demo-light-dark.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-013336-397701636555-6e284b/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: MIT-licensed library of 75 self-contained single-file React 19 UI components, blocks, illustrations, and motion primitives for AI agents and SaaS apps, with zero Tailwind, CSS setup, or external runtime dependencies.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Audited all 128 .tsx files in flohoeller/affectui (75 unique free items), verified the live shadcn registry, llms.txt, and hosted MCP server, and built a zero-CSS React 19.3.1 + Vite 6.4.6 + strict TypeScript 5.9.3 demo that compiled in 735ms with 0 emitted .css files and 0 Chrome console/page errors. Core zero-dependency and dark-mode claims hold completely, but shadcn@4.24.1 silently corrupted SVG viewBox/path strings and .join(" ") calls when components.json used cssVariables: false (setting cssVariables: true fixed it to an exact byte-for-byte match).

### Highlights
- Static audit of all 128 .tsx files confirmed zero non-React imports (only 'react'), zero .css files in the repo, and exact alignment with the claimed 75 free base items (51 components, 2 blocks, 18 illustrations, 4 motion).
- Strict TypeScript check passed in 906ms and Vite production build finished in 735ms (508ms internal) emitting 0 .css assets and a 278.15 kB (83.88 kB gzip) JS bundle with 4 deduplicated runtime <style> tags (32,268 bytes total across 10 component instances).
- Headless Chrome CDP verification confirmed 0 console errors, 0 page errors, 0 failed requests, valid light/dark switching (rgb(255,255,255) vs rgb(28,28,30)), and interactive Retry/timer/ticker/phase transitions.
- Live ecosystem endpoints work out of the box: registry JSON matches repo source byte-for-byte, llms.txt returns HTTP 200 (87,354 bytes), and the hosted MCP endpoint responds HTTP 200 exposing 4 tools (search_components, list_components, get_component, get_source).

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| unique_free_items | 75 free items | 75 unique base items (128 .tsx files incl. clean/classic variants) | 51 components, 2 blocks, 18 illustrations, 4 motion |
| non_react_imports | 0 (no Tailwind, CSS, or animation library) | 0 across 128 .tsx files (unique imports: ['react']) | 0 .css/.scss/.sass/.less files in repository |
| tool_call_card_clean_size | single .tsx file | 34,065 bytes / 990 lines | Median repo .tsx is 16,864 bytes / 433 lines; max is 163,101 bytes (illustrations/region-dach.tsx) |
| emitted_css_assets | 0 (styles inside component) | 0 .css files, 0 <link rel='stylesheet'>, 4 injected <style> tags (32,268 bytes) | Single JS bundle: 278.15 kB (83.88 kB gzip) |
| build_and_typecheck_time | React 19 + TS compatible | tsc --noEmit: 906 ms; npm run build: 735 ms (Vite 508 ms) | React 19.3.1, Vite 6.4.6, TypeScript 5.9.3 |
| shadcn_install_time | install via shadcn CLI | 2,447 ms (direct URL) / 4,053 ms (@affectui namespace) | Requires components.json with cssVariables: true to avoid CLI string corruption |
| mcp_endpoint | hosted MCP server | HTTP 200, 4 tools | search_components, list_components, get_component, get_source |
| llms_txt | available | HTTP 200, 87,354 bytes | Documents both free items and paid Pro tier |

### Self-Healing Fixes
- node:22-slim container lacked outbound network access inside the isolated sandbox: Switched to local/claude-tokyo:ubuntu24 and extracted Node v22.14.0 linux-x64 unprivileged under /work/tools/node22 -> Resolved; node v22.14.0, npm 10.9.2, npx 10.9.2 and outbound HTTPS all worked cleanly
- npx consumed remaining stdin lines when running inline via bash -s: Wrote step5.sh and step6.sh to /work and redirected stdin from /dev/null on npx commands -> Resolved; all CLI tests and Chrome CDP verification completed deterministically
- shadcn@4.24.1 corrupted SVG viewBox/path strings and .join(' ') when components.json used cssVariables: false: Tested cssVariables: true in components.json and re-installed both registry items -> Resolved; both tool-call-card-clean.tsx and thinking-loader-clean.tsx matched upstream repo byte-for-byte with 0 invalid SVG viewBoxes

### Setup Caveats & Gotchas
- shadcn@4.24.1 silently corrupts installed .tsx files when a minimal Tailwind-free components.json sets cssVariables: false — deduplicating space-separated strings turns viewBox='0 0 16 16' into viewBox='0 16', corrupts SVG path d attributes, and turns .join(' ') into .join(''). Workaround: set cssVariables: true in components.json (verified byte-for-byte identical) or copy files directly from the repo.
- Running npx shadcn@latest add <url> --yes without an existing components.json still triggers interactive init prompts (creating components.json and picking Base UI/React Aria/UI SDK/Radix UI); it does not perform a zero-config install.
- Several flagship showcase items shown in the README (Agent Tree, Trace Waterfall, Context Map, Agent Handoff) are Pro-only (263 items outside this repo), not included in the MIT repository.
- Minor audit exceptions: 6 static component files (empty-state, kbd, separator in both clean/classic variants) lack prefers-reduced-motion rules, and 3 files (spinner-clean.tsx, spinner.tsx, illustrations/side-folder.tsx) lack dark-mode selectors.
- In headless Chrome, ToolCallCard with openOnError and initial status='error' rendered collapsed on initial mount (whereas defaultOpen rendered expanded), and DecisionInbox rendered slightly narrower than its parent panel width.

### Quote Tweet Draft
> affectUI gives React 19 builders 75 single-file UI pieces for AI agent apps, with 0 emitted .css files in a 735ms Vite build. Gotcha: shadcn@4.24.1 corrupts SVGs if cssVariables is false.
> 
> Full test log & gotchas: https://github.com/lauzhihao/x-repro-lab/issues/54
