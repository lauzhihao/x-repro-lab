# Hands-On Evaluation Plan: `mocasus/unprompted`

## 1. Execution Environment
- **Target Node**: `ubuntu_rtx5060` (SSH `ubuntu-rtx5060`)
- **Container Image**: Official `node:22-slim` (Node.js v22.23.5, npm 10.9.9, satisfies Node.js 20+ requirement)
- **Container Isolation**: Disposable container `xrl-lab-20261204-082841-060912882020-cc3941` with `--rm`, `--label xrl.run_id=lab-20261204-082841-060912882020-cc3941`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, mounting `/tmp/xrl-lab-20261204-082841-060912882020-cc3941:/work`.
- **Additional Tooling**: Install `git` inside the ephemeral container (`apt-get update && apt-get install -y git`) if needed for `git clone` and `npx github:mocasus/unprompted`.

## 2. Deployment & Test Steps
1. **Repository Clone & Inspection**:
   - Clone `https://github.com/mocasus/unprompted` into `/work/unprompted` inside the container.
   - Verify zero runtime dependencies in `package.json`, inspect `bin/` / `src/` / `scripts/` / `test/`, and run the project's built-in tests (`npm test` or `node --test`).
2. **CLI Installer & Archetype Exporters**:
   - Test `npx --yes github:mocasus/unprompted` (or local CLI entrypoint) in a fresh sample workspace `/work/sample-app`.
   - Export/scaffold all 6 claimed WCAG-verified archetypes (`atelier`, `ledger`, `press`, `instrument`, `nordic`, `brutalist`) into CSS custom properties, Tailwind CSS v4 `@theme`, and shadcn/ui tokens, checking output structure and timing.
3. **Deterministic Quality & Accessibility Gates**:
   - Create realistic "AI slop" sample HTML/CSS/Tailwind v4 files (containing purple-pink neon gradients, blur glow orbs, identical rounded-2xl cards, low-contrast grey text, and un-reflowed narrow-screen tables) as well as clean/fixed counterparts.
   - Run `slop-audit` (claimed 25-rule scanner) before and after `unprompted fix` (deterministic auto-fixer), verifying rule detection counts, line-level diagnostics, and exit codes.
   - Run `contrast-check` (claimed hue-preserving WCAG 2.2 solver) on failing and passing color pairs to verify mathematical contrast resolution and hue preservation.
4. **Stdio MCP Server Verification**:
   - Start the Stdio MCP server and send JSON-RPC 2.0 `initialize`, `tools/list`, and `tools/call` requests across all 5 exposed tools, verifying protocol compliance and real tool responses.
5. **Cleanup**:
   - Remove temporary remote container and `/tmp/xrl-lab-20261204-082841-060912882020-cc3941` on the remote host after collecting outputs.

## 3. Expected Observable Behavior
- Zero npm dependency installation overhead (`0` dependencies).
- Built-in tests pass under Node 22.
- All 6 archetypes export valid CSS custom properties, Tailwind CSS v4 `@theme` blocks, and shadcn/ui tokens.
- `slop-audit` flags anti-patterns with rule IDs and line numbers; `unprompted fix` deterministically repairs fixable patterns; `contrast-check` solves low-contrast pairs to WCAG 2.2 thresholds while preserving hue.
- Stdio MCP server advertises 5 tools via `tools/list` and returns structured results for `tools/call`.
