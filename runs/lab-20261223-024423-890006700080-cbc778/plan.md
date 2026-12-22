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
