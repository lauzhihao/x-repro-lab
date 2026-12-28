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
