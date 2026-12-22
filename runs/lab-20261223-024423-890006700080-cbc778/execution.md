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
