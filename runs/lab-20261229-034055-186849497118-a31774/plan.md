# Execution Plan — `Motionsites-AI/claude-skill` Hands-On Review

- **Run ID**: `lab-20261229-034055-186849497118-a31774`
- **Route**: `prompt_cli` (`mac_headless` + `ego_web_sandbox`)
- **Workspace**: `/tmp/xrl-lab-20261229-034055-186849497118-a31774/work`
- **Outputs**: `/tmp/xrl-lab-20261229-034055-186849497118-a31774/out`

## Environment & Tools
- Local macOS CLI environment (headless only; no GUI windows opened, no global `~/.claude` mutation).
- Tools: `git`, `node`, `python3`, `curl`, `claude` CLI (fallback: `codex` CLI), and `ego-browser nodejs` using blank sandbox profile `Profile 1` and TaskSpace `xrl-lab-20261229-034055-186849497118-a31774`.

## Deployment & Test Steps
1. **Clone & Structural Audit**: Shallow-clone `https://github.com/Motionsites-AI/claude-skill.git` into `work/claude-skill`, measure clone time/size/commit SHA, validate `.claude-plugin/marketplace.json` and `plugin.json`, verify all 4 `SKILL.md` files and frontmatter, count prompt/example files across all 4 skills (checking overlaps against the "39 designs" claim), count background videos in `MEDIA.md` (claimed: 76) with HTTP HEAD checks on 3 samples, count technique recipes (claimed: 55+), classify media dependencies, inspect `LICENSE`, and syntax-check `scrub.js`, `stage.js`, and `shoot.py`.
2. **Test A — Pure-Code Cinematic Scroll (`energy-fibres.md` archetype)**: Run `claude -p` (fallback `codex exec`) in clean directory `work/demo-energy` to follow `cinematic-scroll-websites/SKILL.md` and build a self-contained `index.html` for **HeliosPulse** (industrial battery & microgrid telemetry platform; CTA: "Request a Grid Audit"). Verify design selection, zero leftover `Ambrel` branding, font handling, and JS/HTML validity.
3. **Test B — Film-Dependent Fallback (`burger-stack.md` archetype)**: Run `claude -p` (fallback `codex exec`) in clean directory `work/demo-burger` with no image/video generation tools to build a standalone coded/drawn `index.html` plus `shot-list.md` for **KuroRamen** (layered craft tonkotsu ramen bar; CTA: "Reserve a Seat"). Verify zero leftover `Emberbun`/`Ember & Bun` branding and quality of fallback + shot list.
4. **Live Browser Verification & `shoot.py` Check**: Serve `work/` on `localhost:18765` via `python3 -m http.server`. Test the bundled `scripts/shoot.py` on Test A. Then use `ego-browser` (`Profile 1`) to capture 6 screenshots (`01`–`04` for HeliosPulse desktop hero, mid-scroll, end dashboard, mobile; `05`–`06` for KuroRamen hero and mid-scroll) along with DOM/WebGL2/overflow/console-error telemetry, close the TaskSpace with `task.finish({ keep: [] })`, stop the HTTP server, and visually inspect every screenshot.
5. **Artifacts & Validation**: Write `execution.md` and `result.json`, validate JSON syntax, ensure zero secrets/IPs/proxies/env var names appear in outputs, and exit cleanly.

## Expected Observable Behavior
- Repo contains 4 valid skills, plugin manifests, MIT code + mixed © MotionSites example/media license terms, and JS/Python helper scripts that pass syntax checks.
- Pure-code Test A renders a live WebGL2 scroll-driven canvas on desktop and mobile that transitions through distinct scroll states ending on a dashboard without horizontal overflow or console errors.
- No-video-tool Test B produces both a working standalone coded/drawn scroll experience and a structured `shot-list.md` for generating stills/clips later.
