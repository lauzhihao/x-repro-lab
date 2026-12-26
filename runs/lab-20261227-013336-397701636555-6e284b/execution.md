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
