# Nuxt UI: Vue UI component library built on Reka UI and Tailwind CSS

- **Run ID (`run_id`)**: `lab-20261223-024423-890006700080-cbc778`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/shadcn/status/2135422890006700080
- **Author**: [@shadcn](https://x.com/shadcn)
- **Topic**: Nuxt UI: Vue UI component library built on Reka UI and Tailwind CSS
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-22T18:43:49.342Z` -> Finished `2026-12-22T20:34:08.436Z` (**110.3 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `nuxt/ui` (github_repo)
- **Verification Goal**: Install `@nuxt/ui` and `tailwindcss` in a disposable local Nuxt or Vite + Vue project inside an ephemeral Linux container, apply the documented configuration, build the application, and verify that accessible Vue components and Tailwind CSS styles compile and render without errors.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.93 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.06 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.04 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.04 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.01 | PASS (NO) |

## 2. Execution Plan

# Hands-On Review Plan: `nuxt/ui`

- **Run ID**: `lab-20261223-024423-890006700080-cbc778`
- **Target Repository**: `nuxt/ui` (default `v4` branch)
- **Execution Route**: `ubuntu_rtx5060` (remote Linux host `ubuntu-rtx5060`), isolated inside a disposable Docker container (`node:22-slim`, with fallback to `local/claude-tokyo:ubuntu24` if outbound network requires it).
- **Container Isolation Flags**: `--rm --label xrl.run_id=lab-20261223-024423-890006700080-cbc778 --name xrl-lab-20261223-024423-890006700080-cbc778 --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -v /tmp/xrl-lab-20261223-024423-890006700080-cbc778:/work -w /work`

## Deployment & Test Steps

1. **Environment & Connectivity Check**: Verify Node.js, npm/pnpm (via corepack or global install inside container), git availability, CPU/RAM limits, and outbound access to GitHub and the npm registry.
2. **Clone `nuxt/ui` (`v4` default branch)**: Shallow-clone `https://github.com/nuxt/ui.git` into `/work/repo`, inspect branch/commit, `package.json`, dependencies (including `reka-ui`, `tailwindcss`, `tailwind-variants`), and component inventory.
3. **Plain Vue + Vite Verification (README Vue Guide)**:
   - Scaffold a disposable Vite + Vue + `vue-router` app in `/work/vue-app`.
   - Install `@nuxt/ui`, `tailwindcss`, `vue`, `vue-router`, `vite`, `@vitejs/plugin-vue`.
   - Apply the exact README config: `ui()` in `vite.config.ts`, `ui` plugin from `@nuxt/ui/vue-plugin` alongside `vue-router` in `src/main.ts`, and `@import "tailwindcss"; @import "@nuxt/ui";` in `src/assets/css/main.css`.
   - Render accessible Nuxt UI components (`UApp`, `UCard`, `UAlert`, `UBadge`, `UButton`, `UInput`, `UAccordion`, `UModal`).
   - Run production build (`pnpm build`), capture timing, exit code, warnings, and output bundle sizes; verify compiled CSS includes Tailwind utilities and Nuxt UI theme tokens (`--ui-*`).
   - Start `vite preview` and verify HTTP 200 serving of `index.html`, JS, and CSS assets.
4. **Nuxt App Verification (README Nuxt Guide)**:
   - Scaffold a minimal Nuxt app in `/work/nuxt-app`.
   - Install `nuxt`, `@nuxt/ui`, `tailwindcss`.
   - Apply the exact README config: `modules: ['@nuxt/ui']` and `css: ['~/assets/css/main.css']` in `nuxt.config.ts`, `@import "tailwindcss"; @import "@nuxt/ui";` in `app/assets/css/main.css`, and render the same accessible component set in `app/app.vue`.
   - Run `nuxt build`, capture timing, exit code, warnings, and `.output` sizes.
   - Run the built Nitro server (`.output/server/index.mjs`), curl `/` to verify SSR HTML renders accessible markup (buttons, ARIA attributes, Tailwind classes, CSS stylesheet link), and verify the linked CSS file returns HTTP 200 with compiled Tailwind + Nuxt UI styles.
5. **Cleanup**: Remove temporary container and `/tmp/xrl-lab-20261223-024423-890006700080-cbc778` on the remote host.

## Expected Observable Behavior

- Both the plain Vue + Vite app and the Nuxt app install `@nuxt/ui` and `tailwindcss` cleanly (noting any peer dependency warnings or setup gotchas).
- Production builds exit with code `0` without TypeScript/Vite/CSS compilation errors.
- Compiled CSS contains both Tailwind CSS v4 output and Nuxt UI `--ui-*` custom properties.
- Nuxt SSR returns HTTP 200 with rendered accessible component DOM and valid ARIA attributes, and `vite preview` serves the compiled SPA bundle cleanly.

## 3. Execution Log & Self-Healing

# Execution Log: `nuxt/ui`

- **Run ID**: `lab-20261223-024423-890006700080-cbc778`
- **Node / Container**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), Docker `29.4.0`, image `node:22-slim` (x86_64 Linux, Node `v22.23.5`, npm `10.9.9`, pnpm `10.34.10` via corepack).
- **Isolation**: `--rm --label xrl.run_id=lab-20261223-024423-890006700080-cbc778 --name xrl-lab-20261223-024423-890006700080-cbc778 --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 --user $(id -u):$(id -g) -v /tmp/xrl-lab-20261223-024423-890006700080-cbc778:/work -w /work`.

## 1. Host Connectivity & Container Probes

Initial SSH attempt failed because the local SSH agent rejected signing an RSA key and hit `Too many authentication failures`. Reconnecting with `-o IdentitiesOnly=yes -o IdentityAgent=none` succeeded cleanly.

```text
OK
29.4.0
node:22-slim 329MB
```

Inside `node:22-slim`, running as default root with `--cap-drop=ALL` failed to write to the bind-mounted `/work` directory (owned by uid 1000 `node:node`). Adding `--user $(id -u):$(id -g)` resolved permissions cleanly (`WRITE_OK`). Outbound network checks to npm and GitHub succeeded directly:

```text
NPM_OK 4.13.3 reka-ui: 2.11.0 tw: ^4.3.5
GH_OK v4 stars: 7153 forks: 1173
```

## 2. Repository Snapshot (`nuxt/ui`, `v4` branch)

`node:22-slim` does not include `git`, so we activated `pnpm@10.34.10` via `corepack` into `/work/.bin`, queried the GitHub API for branch metadata, and downloaded/extracted the `v4` branch tarball using Node `fetch`.

```text
node: v22.23.5
pnpm: 10.34.10
default_branch: v4
stars: 7153 forks: 1173 open_issues: 215
latest_v4_sha: 657f8f264974
latest_v4_date: 2026-12-22T16:00:54Z
latest_v4_msg: feat(Sidebar): add `peek` model (#7661)
tarball_bytes: 66014899 download_ms: 4409
name: @nuxt/ui version: 4.13.1 packageManager: pnpm@12.30.1
engines: {"node":"^20.19.0 || >=22.12.0"}
exports_keys: ., ./unplugin, ./vite, ./eslint, ./vue-plugin, ./runtime/*, ./components/prose, ./components/*, ./composables, ./composables/*, ./utils, ./utils/*, ./locale
vue_component_files: 186
components_importing_reka_ui: 124
```

Repo `pnpm-workspace.yaml` catalog entries:

```text
  nuxt: ^4.7.1
  reka-ui: 2.12.0
  tailwind-variants: 3.2.2
  tailwindcss: ^4.3.5
  vue: ^3.5.48
  vue-router: ^5.7.6
```

## 3. Scenario A — Plain Vue + Vite + `vue-router`

Followed the README Vue installation guide verbatim (`ui()` from `@nuxt/ui/vite` in `vite.config.ts`, `ui` from `@nuxt/ui/vue-plugin` alongside `createRouter({ routes: [], history: createWebHistory() })` in `src/main.ts`, and `@import "tailwindcss"; @import "@nuxt/ui";` in `src/assets/css/main.css`), rendering `UApp`, `UCard`, `UBadge`, `UAlert`, `UInput`, `UAccordion`, `UButton`, and `UModal` in `src/App.vue`.

Install and build results:

```text
pnpm add vue vue-router @nuxt/ui tailwindcss
Packages: +273
Done in 11.3s using pnpm v10.34.10
pnpm_add_deps_ms: 11485

pnpm add -D vite @vitejs/plugin-vue
Packages: +1
Done in 4.8s using pnpm v10.34.10
pnpm_add_dev_ms: 4894
```

Warning observed during pnpm install:

```text
Ignored build scripts: vue-demi@0.14.10.
```

Resolved versions:

```text
@nuxt/ui: 4.13.3
tailwindcss: 4.3.5
reka-ui: 2.11.0 (transitive under @nuxt/ui)
tailwind-variants: 3.2.2 (transitive under @nuxt/ui)
@tailwindcss/vite: 4.3.5 (transitive under @nuxt/ui)
vue: 3.5.48
vue-router: 5.7.6
vite: 8.4.5
@vitejs/plugin-vue: 6.1.2
```

Production build (`pnpm build`):

```text
vite v8.4.5 building client environment for production...
transforming...
✓ 762 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.41 kB │ gzip:   0.28 kB
dist/assets/index-JrRx0Vb1.css  214.94 kB │ gzip:  27.34 kB
dist/assets/Toast-3RjL3Wb5.js    25.86 kB │ gzip:   7.65 kB
dist/assets/index-BjxLQb3p.js   334.26 kB │ gzip: 108.06 kB

✓ built in 476ms
vite_build_exit: 0
vite_build_ms: 1188
```

Asset inspection and `vite preview` HTTP check:

```text
Toast-3RjL3Wb5.js raw_bytes: 25861 gzip_bytes: 7627
index-BjxLQb3p.js raw_bytes: 334263 gzip_bytes: 106954
index-JrRx0Vb1.css raw_bytes: 214947 gzip_bytes: 27309
css_has_@layer_theme: true
css_has_@layer_utilities: true
css_has_@property: true
css_has_dark_mode: true
css_layer_count: 5
css_unique_ui_vars: 40
css_has_max-w-xl: true
css_has_space-y-4: true
css_has_color-primary: true
css_has_tw_v4_marker: true
dist_assets_total_raw: 575071 dist_assets_total_gzip: 141890
generated_dts: auto-imports.d.ts, components.d.ts
preview_index_status: 200 bytes: 411
preview_css: /assets/index-JrRx0Vb1.css status: 200 ctype: text/css bytes: 214945
preview_js: /assets/index-BjxLQb3p.js status: 200 ctype: text/javascript bytes: 334247
```

## 4. Scenario B — Nuxt 4 + SSR Verification

Followed the README Nuxt installation guide verbatim (`modules: ['@nuxt/ui']` and `css: ['~/assets/css/main.css']` in `nuxt.config.ts`, `@import "tailwindcss"; @import "@nuxt/ui";` in `app/assets/css/main.css`, and the same component set in `app/app.vue`).

Install results:

```text
pnpm add nuxt @nuxt/ui tailwindcss
Packages: +603
Done in 15.8s using pnpm v10.34.10
nuxt_pnpm_add_ms: 15990
```

Warnings observed during pnpm install:

```text
Ignored build scripts: esbuild@0.28.2, vue-demi@0.14.10.
```

Resolved versions: `nuxt@4.7.1`, `@nuxt/ui@4.13.3`, `tailwindcss@4.3.5`, `reka-ui@2.11.0`, `tailwind-variants@3.2.2`, `@tailwindcss/vite@4.3.5`, `nitropack@2.14.0`.

Production build (`pnpm build` -> `nuxt build`):

```text
● Nuxt 4.7.1 (with Nitro 2.14.0, Vite 8.4.5 and Vue 3.5.48)
ℹ Nuxt Icon server bundle mode is set to local
● Deploy target: node-server
 WARN  The css.devSourcemap option is deprecated. Please use dev.sourcemap.css instead.
● Bundling client
 WARN  The css.devSourcemap option is deprecated. Please use dev.sourcemap.css instead.
● Bundling server
● Bundling nitro
.nuxt/dist/server/server.mjs (28749:30): A comment "/* @__NO_SIDE_EFFECTS__ */" contains an annotation that Rollup cannot interpret due to the position of the comment. The comment will be removed to avoid issues.
◆ Client (vite) built in 989ms · 638.97 kB (167.73 kB gzip)
  Server (vite) built in 974ms · 2.13 MB
  Nitro (rollup) built in 2.96s · 3.42 MB
◆ Build complete in 5.96s
  config 174ms · modules 160ms · app 219ms · types 172ms · build 5.23s
nuxt_build_exit: 0
nuxt_build_ms: 6412
.output size: 7.4M
```

Started Nitro SSR server (`node .output/server/index.mjs`) and verified HTTP response, accessible DOM markup, CSS compilation, and memory footprint:

```text
ssr_status: 200 ttfb_ms: 31 html_bytes: 15917
ssr_ctype: text/html;charset=utf-8
ssr_has_title_text: true
ssr_has_alert_text: true
ssr_button_count: 4
ssr_input_count: 1
ssr_aria_expanded_count: 2
ssr_aria_label_present: true
ssr_data_slot_count: 25
ssr_data_state_count: 8
roles: region
ssr_css_links: /_nuxt/entry.Cf_jQYmf.css
nuxt_entry_css: entry.Cf_jQYmf.css raw_bytes: 207480 gzip_bytes: 27500
nuxt_main_js: BYNUn25e.js raw_bytes: 353624 gzip_bytes: 114062
nitro_rss: 94328 kB
```

Sample server-rendered Reka UI accordion trigger button confirmed from SSR HTML:

```html
<button type="button" aria-controls aria-expanded="false" data-state="closed" id="reka-accordion-trigger-v-0" data-reka-collection-item data-orientation="vertical" data-slot="trigger" class="group flex-1 flex items-center gap-1.5 font-medium text-sm py-3.5 outline-primary/25 focus-visible:outline-3 min-w-0 rounded-md">
```

Repo check also confirmed `Accordion.vue` and `Modal.vue` directly import from `reka-ui` (`124` of `186` component files in `src/runtime/components`).

## 5. Self-Healing Events

1. **SSH agent rejected RSA signing (`Too many authentication failures`)**: Retried with `-o IdentitiesOnly=yes -o IdentityAgent=none` to authenticate cleanly via default SSH config identity.
2. **Container `/work` permission denied under `--cap-drop=ALL`**: Re-ran `node:22-slim` with `--user $(id -u):$(id -g)` and `HOME=/work/.home` so the unprivileged container user matched bind-mount ownership.
3. **`node:22-slim` lacks `git`**: Used Node `fetch` against the GitHub API and `codeload.github.com` `refs/heads/v4` tarball to inspect the exact `v4` branch without modifying host or installing OS packages.

## 6. Cleanup

Removed `/tmp/xrl-lab-20261223-024423-890006700080-cbc778` on the remote host and confirmed zero leftover containers with label `xrl.run_id=lab-20261223-024423-890006700080-cbc778` (`0`, `CLEANUP_OK`).

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261223-024423-890006700080-cbc778/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Nuxt UI is an accessible, typed Vue 3 component library built on Reka UI, Tailwind CSS v4, and Tailwind Variants that works as both a Nuxt module and a standalone Vite plugin.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Both documented installation flows (plain Vue + Vite + vue-router and Nuxt 4 SSR) installed @nuxt/ui 4.13.3 with tailwindcss 4.3.5 cleanly, built with exit code 0 inside an isolated node:22-slim container, and compiled Tailwind CSS v4 styles with 40 --ui-* theme variables. Vite built the Vue SPA in 476ms and Nuxt built the SSR app in 5.96s, with Nitro serving HTTP 200 accessible Reka UI markup in 31ms at 94.3 MB RSS.

### Highlights
- Plain Vue + Vite 8.4.5 production build succeeded in 476ms (1.19s wall time, 762 modules) and auto-generated auto-imports.d.ts and components.d.ts.
- Nuxt 4.7.1 SSR build succeeded in 5.96s (.output 7.4 MB); Nitro served HTTP 200 in 31ms with 4 buttons, aria-expanded triggers, aria-label input, 25 data-slot markers, and 94.3 MB RSS.
- Verified 124 of 186 component files on the v4 branch directly import reka-ui, matching the published @nuxt/ui 4.13.3 Reka UI 2.11.0 stack.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| repo_v4_reka_ui_usage | v4 stays on Reka UI | 124 / 186 component files import reka-ui | nuxt/ui v4 branch commit 657f8f264974 (2026-12-22); npm latest 4.13.3 depends on reka-ui 2.11.0 |
| vue_vite_install_time | pnpm add @nuxt/ui tailwindcss | 11.3s deps (+273 pkgs) + 4.8s devDeps (+1 pkg) | Using pnpm 10.34.10 inside node:22-slim |
| vue_vite_build_time | Local build verifies rendering and CSS compilation | 476ms Vite build (1188ms wall), exit 0 | 762 modules transformed; dist/assets total 575,071 B raw / 141,890 B gzip |
| vue_vite_css_bundle | Tailwind CSS v4 + @nuxt/ui styles compile | 214,947 B raw / 27,309 B gzip | Contains @layer theme, @layer utilities, @property, .dark, 40 unique --ui-* vars |
| nuxt_install_time | pnpm add nuxt @nuxt/ui tailwindcss | 15.8s (+603 pkgs) | Resolved nuxt 4.7.1, @nuxt/ui 4.13.3, tailwindcss 4.3.5, reka-ui 2.11.0 |
| nuxt_ssr_build_time | Nuxt build succeeds without errors | 5.96s (6412ms wall), exit 0 | Client 989ms (638.97 kB / 167.73 kB gzip), Server 974ms (2.13 MB), Nitro 2.96s (3.42 MB), .output 7.4M |
| nuxt_ssr_runtime | Accessible Vue components render cleanly | HTTP 200, 31ms TTFB, 15,917 B HTML, 94.3 MB RSS | 4 <button>, 1 <input aria-label>, 2 aria-expanded, roles=region, 25 data-slot, 8 data-state; entry CSS 207,480 B raw / 27,500 B gzip |

### Self-Healing Fixes
- Initial SSH connection failed because the local SSH agent rejected RSA key signing and triggered `Too many authentication failures`.: Connected with `-o IdentitiesOnly=yes -o IdentityAgent=none`. -> SSH succeeded reliably for all remote Docker steps.
- Container root user hit permission denied writing to bind-mounted `/work` under `--cap-drop=ALL`.: Passed `--user $(id -u):$(id -g)` and `-e HOME=/work/.home` to `docker run`. -> Unprivileged container wrote cleanly to `/work` and stored corepack/pnpm caches inside the isolated directory.
- `node:22-slim` does not include `git`.: Used Node `fetch` against the GitHub API and the `refs/heads/v4` tarball endpoint to download and inspect the repository. -> Inspected exact v4 branch commit, dependencies, and component imports without modifying container OS packages.

### Setup Caveats & Gotchas
- Nuxt 4.7.1 + @nuxt/ui 4.13.3 emits two deprecation warnings during build: `The css.devSourcemap option is deprecated. Please use dev.sourcemap.css instead.`
- Nitro Rollup emits a benign annotation warning on `.nuxt/dist/server/server.mjs` (`/* @__NO_SIDE_EFFECTS__ */` cannot be interpreted at line 28749).
- pnpm 10 prints `Ignored build scripts` warnings for `vue-demi@0.14.10` (and `esbuild@0.28.2` in the Nuxt app), though both builds succeed without running approve-builds.
- Base compiled CSS is ~207-215 kB raw (~27.3-27.5 kB gzip) even on a single minimal page because `@import "@nuxt/ui"` pulls in full Tailwind v4 theme layers and 40 `--ui-*` tokens.
- GitHub v4 branch package.json listed version 4.13.1 (catalog reka-ui 2.12.0) while npm latest resolved to 4.13.3 (reka-ui 2.11.0); SSR closed accordion buttons also emit an empty `aria-controls` attribute.

### Quote Tweet Draft
> Nuxt UI gives Vue 3 devs accessible Reka UI components styled with Tailwind v4 in Nuxt or Vite. Vite built in 476ms and Nuxt SSR served pages in 31ms, though base CSS starts at ~27.3-27.5 kB gzip.
> 
> Full hands-on test log & gotchas in the reply below.
