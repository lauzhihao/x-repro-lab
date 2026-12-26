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
