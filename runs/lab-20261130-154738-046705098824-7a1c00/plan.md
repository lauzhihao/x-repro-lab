# Evaluation Plan: `joeseesun/qiaomu-ui-learn-agy`

- **Run ID**: `lab-20261130-154738-046705098824-7a1c00`
- **Target Repo**: `https://github.com/joeseesun/qiaomu-ui-learn-agy`

## Execution Environment & Tools
1. **Primary Build & Test Node (`ubuntu_rtx5060` via SSH `ubuntu-rtx5060`)**:
   - Ephemeral Docker sandbox using `node:22-slim` (Node.js v22.23.5, npm 10.9.9, tar).
   - Security & resource flags: `--rm --name xrl-lab-20261130-154738-046705098824-7a1c00 --label xrl.run_id=lab-20261130-154738-046705098824-7a1c00 --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -v /tmp/xrl-lab-20261130-154738-046705098824-7a1c00:/work -w /work`.
   - Fetch repository archive via Node 22 native `fetch` + `tar -xzf` (no `git`/`curl` in `node:22-slim`).
2. **Secondary CLI Validation (`mac_headless`)**:
   - Local `agy` CLI (`1.5.20`) strictly in read-only/headless mode inside `/tmp/xrl-lab-20261130-154738-046705098824-7a1c00/work` (no GUI windows, no mutation of `~/.gemini/config/plugins`).

## Verification Steps & Expected Outcomes
1. **Fetch & Static Audit**: Download `main.tar.gz`, inspect repository structure, `plugin.json`, `.mcp.json`, build/verify scripts, pre-built `dist/app.html` (~3.92 MiB) and `dist/mcp-server.mjs` sizes/SHA-256, and verify zero third-party runtime imports in `dist/mcp-server.mjs`.
2. **Zero-Dependency MCP Server Live Smoke Test (before `npm install`)**: Start `node dist/mcp-server.mjs --data-dir /work/mcp-data` over stdio, verify `initialize`, `tools/list`, `resources/list`, `resources/read`, `ui_learn_search` (EN/ZH queries), `open_ui_learn`, `ui_learn_notes` (CRUD + path traversal & symlink escape rejection), `host_rpc` (state persistence & optimistic revision lock), and audit exact bundled dataset counts (13,561+ gallery items, 184 categories, 62 components, 44 styles, 106 specimens).
3. **Full Build & Test Suite (`npm install && npm run check`)**: Install devDependencies, run `npm run build`, `npm test` (expected 21 passing tests), and `node scripts/verify-plugin.mjs`. Compare rebuilt `dist/` SHA-256 checksums against pre-committed artifacts.
4. **Antigravity Plugin Strict Validation**: Clone repo locally to `/tmp/.../work/qiaomu-ui-learn-agy` and run `agy plugin validate . --strict` (expected exit code 0, 0 errors, 0 warnings) plus `agy plugin validate <url> --strict`.
5. **Standalone UI Inspection**: Check whether `dist/app.html` supports standalone browser rendering without an MCP App host bridge; if supported, capture screenshots via `ego-browser` (`Profile 1`); otherwise document the host-bridge requirement.
6. **Cleanup & Final Artifacts**: Remove remote `/tmp/xrl-lab-20261130-154738-046705098824-7a1c00` and verify no leftover containers; write `execution.md` and `result.json`.
