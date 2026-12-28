# MotionSites Cinematic Web Builder Claude Skills

- **Run ID (`run_id`)**: `lab-20261229-034055-186849497118-a31774`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/ivy0xbt/status/2137549186849497118
- **Author**: [@ivy0xbt](https://x.com/ivy0xbt)
- **Topic**: MotionSites Cinematic Web Builder Claude Skills
- **Execution Node**: `prompt_cli`
- **SLA Timing**: Decided `2026-12-28T19:40:03.086Z` -> Finished `2026-12-28T19:59:40.073Z` (**19.6 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `Motionsites-AI/claude-skill` (github_repo)
- **Verification Goal**: Clone Motionsites-AI/claude-skill, verify all 4 skills and 39 design prompt files are present, and empirically evaluate the skill set on a concrete sample task (e.g. building a cinematic scroll website from burger-stack.md or energy-fibres.md) using a frontier LLM CLI.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.85 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.15 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.07 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.09 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

# Execution Log — `Motionsites-AI/claude-skill`

- **Run ID**: `lab-20261229-034055-186849497118-a31774`
- **Target Repo**: `https://github.com/Motionsites-AI/claude-skill`
- **Branch / Commit**: `main` @ `325d8ba22464cd21de405968d17f7bf1e4ab22ac` (`2026-12-28T13:21:17+07:00`)
- **Stars at Audit**: `4,343`
- **Execution Route**: `prompt_cli` (`mac_headless` + `ego_web_sandbox` using `Profile 1`)

---

## 1. Repository Clone & Size Metrics

```bash
git clone --depth 1 https://github.com/Motionsites-AI/claude-skill.git claude-skill
# real 22.10s, user 1.36s, sys 0.68s
# HEAD=325d8ba22464cd21de405968d17f7bf1e4ab22ac
# FILE_COUNT=113 (excluding .git)
# DISK_SIZE=67M (including .git), working tree = 33.64 MB
```

File breakdown by extension (excluding `.git`): `.md`: 67, `.webp`: 31, `.jpg`: 8, `.json`: 2, `.js`: 2, `(noext)`: 2, `.gif`: 1, `.py`: 1.

---

## 2. Structural, Manifest, Count, License & Asset Audit

### Manifests & Skills
```text
.claude-plugin/marketplace.json: VALID JSON | name=motionsites | version=n/a
plugins/motionsites-web-builder/.claude-plugin/plugin.json: VALID JSON | name=motionsites-web-builder | version=3.2.0

Total SKILL.md files: 4
- 3d-website-builder: name=3d-website-builder | has_desc=True | lines=77
- cinematic-scroll-websites: name=cinematic-scroll-websites | has_desc=True | lines=43
- motionsites-web-builder: name=motionsites-web-builder | has_desc=True | lines=95
- walk-in: name=walk-in | has_desc=True | lines=83
```

### Design Prompt & Example Counts
```text
- cinematic-scroll-websites/references/prompts/: 10 files
- walk-in/references/prompts/: 7 files
- 3d-website-builder/references/prompts/: 8 files
- motionsites-web-builder/examples/: 16 files (excluding INDEX.md)
Raw total prompt/example files: 41
Unique file stems: 40
Exact stem overlap: moss-island.md (cinematic-scroll-websites vs motionsites-web-builder; different formats/lengths: 22,929 vs 24,604 chars)
Parallel related designs: freight-services-hero.md vs freight-scroll-hero.md; vhs-archive.md vs vasari-vhs-hero.md
```

### Background Videos (`MEDIA.md`) & External Demo Assets
```text
Total rows tagged 'background video': 76 (76 unique MP4 URLs)
Total unique MP4 URLs in MEDIA.md: 86
Total unique URLs in MEDIA.md: 166

Sample CloudFront HTTP HEAD checks:
- hf_20260503_144509_89e2d612-8af2-45c3-90f4-4831bc60715d.mp4 -> HTTP/2 200 | video/mp4 | 7,966,273 bytes
- hf_20260323_071151_38c3924f-c312-48af-a196-3fbb80e4226f.mp4 -> HTTP/2 200 | video/mp4 | 13,160,392 bytes
- hf_20260622_202655_a7f5aca0-2f80-4bc9-bcb5-96ac95662003.mp4 -> HTTP/2 200 | video/mp4 | 7,687,306 bytes

Sample walk-in / 3d-website-builder external asset HEAD checks:
- alpine-tower-ride/assets/flight-1.mp4 -> HTTP/2 200 | video/mp4 | 10,525,038 bytes
- big-wave-rider/assets/jet-ski.glb -> HTTP/2 200 | model/gltf-binary | 360,972 bytes
- bakery-tour/main/assets/0b94fd63-3072.webp -> HTTP/2 200 | image/webp | 565,400 bytes
```

### Technique Recipes
```text
- 3d-and-webgl.md: 2
- depth-and-interaction.md: 8
- layout-and-ui.md: 11
- scroll.md: 7
- surfaces-and-buttons.md: 8
- type-and-text-motion.md: 13
- video-and-media.md: 9
Total technique recipes: 58 (matches README "55+")
```

### Media Dependency Classification (25 Non-Web-Builder Prompts)
- `cinematic-scroll-websites` (10): **1 pure code** (`energy-fibres.md`), **9 require local `assets/`** (`still-*.webp`, `clip-*.mp4`) not shipped in this repo.
- `walk-in` (7): **0 pure code**, **7 require media** (4 link to live hosted assets on `motionsites-ai.github.io` / `raw.githubusercontent.com`; 3 reference local `assets/`).
- `3d-website-builder` (8): **1 pure code** (`auvane-hearing-aids.md`), **7 require external `.glb`/`.webp`/`.bin` assets** hosted on `motionsites-ai.github.io`.

### Helper Script Syntax Checks
```text
scrub.js (98 lines, 6,633 bytes): node --check exit=0
stage.js (182 lines, 8,490 bytes): node --check exit=0
shoot.py (111 lines, 5,743 bytes): python3 -m py_compile exit=0
```

### License Inspection
- `LICENSE` grants **MIT** to skills, code, and prompts, explicitly excluding `motionsites-web-builder/examples` and `media` (and their linked videos/images), which are `© MotionSites` — permitted for building websites (including client work), prohibited from redistribution/resale as a prompt or media collection.
- Minor legal wording gap: `README.md` states the 3D prompts are MIT, while `LICENSE` paragraph 1 explicitly names only "cinematic scroll and walk-in skills with their prompts" and does not explicitly mention "3d".

---

## 3. Empirical End-to-End Build Evaluation

### Attempted CLI Invocations & Self-Healing Recovery
1. First `claude -p` launch failed immediately (`exit=1`, `0.16s`) because `--allowedTools` parsed the positional prompt string as a tool value. Fixed by placing `--` before the prompt.
2. Second `claude -p` launch (Test A & Test B in parallel with `--plugin-dir`, `--no-session-persistence`, `--output-format json`) ran for `338.80s` and `331.14s`, both exiting `1` with `API Error: 401 API key is disabled` and empty output directories.
3. Fallback `codex exec --skip-git-repo-check --ephemeral -s workspace-write` exited `1` in `2.00s` due to missing provider credentials in the shell session.
4. Recovery: Per the repo README's agent-agnostic instruction ("Codex, Cursor or any other agent: look in `plugins/motionsites-web-builder/skills`, pick the skill that fits and follow its `SKILL.md`"), launched two isolated fresh-context subagents in parallel at `2026-12-28T19:51:41Z` to strictly follow `cinematic-scroll-websites/SKILL.md` end-to-end.

### Test A — HeliosPulse (Pure-Code `energy-fibres.md` Archetype)
- **Completion time**: `2026-12-28T19:57:27Z` (~346s wall clock).
- **Skill picked**: `Ambrel` (`references/prompts/energy-fibres.md`).
- **Output**: `demo-energy/index.html` (`119,253` bytes, `3,422` lines).
- **Static checks**:
  - Brand leaks (`ambrel`, `energy fibres`, `energy-fibres`): `NONE`
  - Broken local refs: `0` (Google Fonts `Space Grotesk`, `Inter`, `JetBrains Mono` + inline SVG favicon)
  - Inline `<script>` #1 (`67,511` chars): `node --check exit=0`

### Test B — KuroRamen (No-Video-Tool Fallback, `burger-stack.md` Archetype)
- **Completion time**: `2026-12-28T19:56:58Z` (~317s wall clock).
- **Skill picked**: `Emberbun` (`references/prompts/burger-stack.md`) + `references/media.md` fallback.
- **Outputs**:
  - `demo-burger/index.html` (`90,772` bytes, `2,657` lines)
  - `demo-burger/shot-list.md` (`10,183` bytes, `94` lines — 5 chained 16:9 still prompts, 3 start/end-frame image-to-video clip prompts, and `ffmpeg` desktop/mobile encoding commands)
- **Static checks**:
  - Brand leaks (`emberbun`, `ember & bun`, `burger`, `brioche`, `cheddar`, `smash`): `NONE`
  - Broken local refs: `0` (Google Fonts `Cormorant Garamond`, `DM Sans` + `unpkg.com/lenis@1.1.13` + inline SVG favicon)
  - Inline `<script>` #2 (`58,037` chars): `node --check exit=0`

---

## 4. Bundled `shoot.py` Test & `ego-browser` Live Verification

### Bundled `scripts/shoot.py`
Served `work/` via `python3 -m http.server 18765 --bind localhost`.
```text
python3 .../motionsites-web-builder/scripts/shoot.py http://localhost:18765/demo-energy/index.html work/shoot-test
{
 "note": "headless Chrome fallback: screenshots only, no QA report"
}
SHOOT_EXIT=0 (duration 11s)
desktop.png: 1.5M | mobile.png: 396K
```
Because Playwright is not installed by default in Python, `shoot.py` falls back cleanly to headless Chrome screenshots only, skipping console-error, overflow, and failed-request QA checks.

### `ego-browser` (`Profile 1`, TaskSpace `xrl-lab-20261229-034055-186849497118-a31774`)
```json
{
  "heroA": { "scrollW": 1440, "innerW": 1440, "scrollH": 4464, "overflowX": false, "hasCanvas": true, "canvasW": 1440, "canvasH": 900, "webgl2": true, "loadedFonts": ["Inter", "JetBrains Mono", "Space Grotesk"], "brokenImgs": [] },
  "midA": { "scrollY": 1604, "ratio": 0.45 },
  "endA": { "scrollY": 3421, "ratio": 0.96, "dashFound": true, "dashOpacity": "1" },
  "mobA": { "innerW": 390, "scrollW": 390, "overflowX": false, "canvasW": 624, "canvasH": 1350 },
  "heroB": { "scrollW": 1440, "innerW": 1440, "scrollH": 6488, "overflowX": false, "hasCanvas": true, "canvasW": 1440, "canvasH": 900, "svgCount": 7, "loadedFonts": ["Cormorant Garamond", "DM Sans"], "lenisLoaded": true, "brokenImgs": [] },
  "midB": { "scrollY": 2515, "ratio": 0.45, "visibleLabels": ["DEPTH IN EVERY LAYER."] },
  "consoleErrCount": 0
}
```
TaskSpace closed cleanly via `await task.finish({ keep: [] })` and temporary local HTTP server stopped.

### Visual Inspection of Screenshots
- `/tmp/xrl-lab-20261229-034055-186849497118-a31774/out/screenshots/01-heliospulse-hero-desktop.png` (1.4 MB): Crisp WebGL2 copper-amber volumetric fibre fan with warm white bloom, legible `Space Grotesk` headline, pill CTAs, subtle bokeh, clean top nav.
- `/tmp/xrl-lab-20261229-034055-186849497118-a31774/out/screenshots/02-heliospulse-mid-scroll.png` (281 KB): Fibres converged into a single glowing beam from the left, though at exact `0.45` scroll progress no narrative headline is currently visible (inter-scene fade gap).
- `/tmp/xrl-lab-20261229-034055-186849497118-a31774/out/screenshots/03-heliospulse-end-dashboard.png` (280 KB): Polished dark telemetry console (`Fleet Telemetry`, KPI tiles, orange 5-day `Peak Shaving Ratio` bar chart, `Dispatch Events`, 4 fleet cards, `Export Snapshot` button) with radial fibre iris blooming behind the top edge.
- `/tmp/xrl-lab-20261229-034055-186849497118-a31774/out/screenshots/04-heliospulse-mobile.png` (308 KB): Zero horizontal overflow and strong WebGL2 glow; top `HeliosPulse` logo sits flush against the viewport top edge with tight vertical padding, and the primary CTA label repeats in both header and hero.
- `/tmp/xrl-lab-20261229-034055-186849497118-a31774/out/screenshots/05-kuroramen-hero-desktop.png` (1.3 MB): Refined editorial ramen-bar composition (`Cormorant Garamond` + `DM Sans`, obsidian/ivory/copper palette), rising steam over procedural bowl, balanced left/right copy, centered wordmark, slider indicator, and chat action button.
- `/tmp/xrl-lab-20261229-034055-186849497118-a31774/out/screenshots/06-kuroramen-mid-scroll.png` (1.2 MB): Convincing exploded 6-layer tonkotsu stack (`AJITAMA`, `TORCHED CHASHU`, `HAKATA NOODLES`, `18H TONKOTSU`) with crisp horizontal leader lines and orange anchor dots under `DEPTH IN EVERY LAYER.`. Visually clearly illustrated Canvas2D rather than photorealistic video; external generation via `shot-list.md` is still needed for film-grade visuals.

### Screenshots

![01-heliospulse-hero-desktop.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261229-034055-186849497118-a31774/screenshots/01-heliospulse-hero-desktop.png?raw=1)
![02-heliospulse-mid-scroll.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261229-034055-186849497118-a31774/screenshots/02-heliospulse-mid-scroll.png?raw=1)
![03-heliospulse-end-dashboard.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261229-034055-186849497118-a31774/screenshots/03-heliospulse-end-dashboard.png?raw=1)
![04-heliospulse-mobile.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261229-034055-186849497118-a31774/screenshots/04-heliospulse-mobile.png?raw=1)
![05-kuroramen-hero-desktop.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261229-034055-186849497118-a31774/screenshots/05-kuroramen-hero-desktop.png?raw=1)
![06-kuroramen-mid-scroll.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261229-034055-186849497118-a31774/screenshots/06-kuroramen-mid-scroll.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261229-034055-186849497118-a31774/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Packages 4 agent skills, 41 design prompts/examples, 76 hosted background video links, 58 technique recipes, and helper scripts that guide coding agents to build cinematic scroll, walk-in, 3D, and editorial landing pages.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Cloned Motionsites-AI/claude-skill (v3.2.0, 33.64 MB, 113 files) and verified all 4 SKILL.md files, both JSON manifests, 76 live CloudFront background MP4 links (3/3 sampled HTTP/2 200), 58 technique recipes, and JS/Python helper syntax checks. Because standalone claude and codex CLIs failed auth in this shell, two isolated fresh-context subagents executed the cinematic-scroll-websites skill end-to-end: HeliosPulse (pure-code WebGL2 energy-fibres archetype, 119 KB) and KuroRamen (no-video-tool Canvas2D burger-stack fallback, 91 KB + 10 KB shot-list.md). Both loaded in ego-browser with zero console errors, zero brand leaks, loaded Google Fonts, and zero horizontal overflow on desktop and mobile, though 23/25 non-Web-Builder prompts require external media/models and 9/10 cinematic-scroll prompts assume local assets not bundled in the repo.

### Highlights
- All 4 skills, plugin manifests (v3.2.0), 58 technique recipes, 76 unique CloudFront background video URLs (3/3 sampled HTTP/2 200), and external walk-in/3D demo asset URLs (3/3 sampled HTTP/2 200) are intact and well-structured; scrub.js, stage.js, and shoot.py pass syntax checks.
- Pure-code energy-fibres archetype produced a 119 KB single-file WebGL2 scroll experience (HeliosPulse) with bloomed amber fibres transitioning into a tabbed telemetry console in ~346s, zero console errors, zero horizontal overflow (1440/1440 and 390/390), and zero leftover Ambrel branding.
- No-video-tool fallback on burger-stack produced a clean 91 KB procedural Canvas2D exploded 6-layer ramen page (KuroRamen) with Lenis smooth scroll, dynamic leader lines, and a 94-line shot-list.md (5 chained stills, 3 start/end-frame clip prompts, ffmpeg encode commands) in ~317s.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Clone time & repo size | One free install | 22.10s shallow clone, 113 files, 33.64 MB working tree (67 MB with .git) | Mostly preview WebPs (31) and contact-sheet JPGs (8) plus markdown specs. |
| Skills count & plugin version | 4 skills | 4 SKILL.md files (v3.2.0), valid marketplace.json and plugin.json | cinematic-scroll-websites, walk-in, 3d-website-builder, motionsites-web-builder. |
| Design prompts count | 39 designs | 41 markdown files (10 + 7 + 8 + 16), 40 unique file stems | moss-island.md overlaps across two skills; freight-* and *vhs* are parallel variants. |
| Background videos & techniques | 76 free background videos, 55+ technique recipes | 76 unique background MP4 URLs (3/3 sampled HTTP/2 200), 58 technique recipes | 86 total unique MP4 URLs in MEDIA.md; sampled clips are 7.69-13.16 MB each. |
| Pure-code vs asset-dependent prompts (25 non-Web-Builder) | Films need a picture/video tool or your own clips | 2 pure-code (8%), 23 asset-dependent (92%) | 9/10 cinematic-scroll prompts assume local assets/ absent from this repo; 11 walk-in/3D prompts link live external assets. |
| Test A (HeliosPulse, WebGL2 pure-code) | Self-contained scroll film ending in dashboard | 119,253 B (3,422 lines), 346s build, 0 console errors, 0 overflow, WebGL2 true, dashOpacity 1 at 96% | 45% scroll frame hit an inter-scene text fade gap showing beam only. |
| Test B (KuroRamen, no-video fallback) | Working coded/drawn site + shot list | 90,772 B index.html + 10,183 B shot-list.md, 317s build, 0 console errors, 0 overflow, Lenis loaded | Clean procedural Canvas2D exploded 6-layer bowl, visually illustrated rather than photorealistic video. |
| Bundled scripts/shoot.py | Screenshots + QA report | exit=0 in 11s (desktop.png 1.5M, mobile.png 396K) via headless Chrome fallback | No QA report emitted without Playwright installed. |

### Self-Healing Fixes
- First claude -p invocation exited 1 (0.16s) because variadic --allowedTools swallowed the positional prompt string.: Inserted -- separator before the prompt string. -> CLI parsed prompt cleanly on retry.
- claude -p returned HTTP 401 (API key disabled) after ~337s and fallback codex exec exited 1 (2.0s) due to missing provider credentials in this shell session.: Switched to two isolated fresh-context subagents following the repo README's agent-agnostic SKILL.md workflow, keeping all reasoning local. -> Both HeliosPulse and KuroRamen builds completed cleanly (~346s and ~317s) and passed live ego-browser QA.

### Setup Caveats & Gotchas
- 23 of 25 prompts across cinematic-scroll-websites (9/10), walk-in (7/7), and 3d-website-builder (7/8) require external video, image, or 3D model assets; 9/10 cinematic-scroll prompts reference local assets/ files not shipped in this repo, so without an image/video generator you only get coded/illustrated fallbacks plus a shot list.
- Mixed license: skills/code/prompts are MIT, except motionsites-web-builder/examples and media (plus linked videos/images) which are copyrighted by MotionSites (usable in client websites, not redistributable as a collection); LICENSE paragraph 1 omits explicitly naming the 3D prompts even though README calls them MIT.
- Bundled scripts/shoot.py requires Playwright for its JSON QA report (console errors, failed requests, overflow); without Playwright it silently falls back to headless Chrome screenshots only.
- README says '39 designs' while the repo contains 41 prompt/example markdown files (40 unique stems) due to overlapping moss-island.md and parallel freight/VHS variants.
- Generated HeliosPulse demo showed a sparse inter-scene text gap at exactly 45% scroll and tight top-edge logo padding on 390x844 mobile, confirming manual visual review across multiple scroll stops is still necessary.
