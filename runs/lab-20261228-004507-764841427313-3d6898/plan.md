# Evaluation Plan: Donchitos/Claude-Code-Game-Studios

- **Run ID**: `lab-20261228-004507-764841427313-3d6898`
- **Target Repo**: `https://github.com/Donchitos/Claude-Code-Game-Studios`
- **Route**: `prompt_cli` on local macOS (headless CLI only) + `ego_web_sandbox` (`ego-browser` sandbox profile `"Profile 1"`, TaskSpace `"xrl-lab-20261228-004507-764841427313-3d6898"`) for independent live browser verification and screenshots.
- **Working Dir**: `/tmp/xrl-lab-20261228-004507-764841427313-3d6898/work`
- **Output Dir**: `/tmp/xrl-lab-20261228-004507-764841427313-3d6898/out`

## Environment & Tools Verified
- `git` 2.54.0, `claude` 2.1.358 (OAuth authenticated), `python3` 3.15.3, `node` v22.21.1, `jq`, `bash`, `/Applications/Google Chrome.app` (headless via `.claude/scripts/page-shot.sh`), `ego-browser` v2.3.1.

## Execution Steps
1. **Clone & Baseline Audit**: Shallow-clone `Donchitos/Claude-Code-Game-Studios` into the work directory, record HEAD SHA and clone timing, verify actual counts of agents, skills, hooks, scripts, and genre chipsets against repository claims, and run non-destructive built-in scripts (`page-shot.sh --which`, `skill-lint.sh`, `agent-check.sh`, `project-coherence.sh`).
2. **Real Multi-Turn `/prototype` Session**: Invoke local `claude -p "/prototype a fishing game where the rare fish only bite at dusk"` with `--output-format json --permission-mode bypassPermissions`, then resume the same session via `--resume <session_id>` to answer the genre-specific question round, approve brief writing if prompted, and issue `"Build it"` to generate `design/game-brief.md` and `prototypes/<name>/`.
3. **Artifact Inspection & Repo Headless Check**: Inspect `git status`, git tags (`one-shot/*`), `design/game-brief.md`, `prototypes/<name>/` source files, `config.js` tuning parameters, emoji check, and `evidence/` outputs (`nearest-game.txt`, `brief-words.tsv`, `self-check.tsv`, `check-run.yaml`, screenshots). Run `.claude/scripts/page-shot.sh` (and `one-shot-run.sh` if needed) to verify headless Chrome capture and scripted input response.
4. **Independent `ego-browser` Playtest Verification**: Load `prototypes/<name>/index.html` in a clean sandbox TaskSpace, capture uncaught/console errors, take initial title screenshot (`01-title.png`), send scripted keyboard inputs matching the game's controls, confirm state/scene transition and canvas pixel delta, capture active gameplay screenshot (`02-gameplay.png`), inspect screenshots visually, and finish the TaskSpace cleanly.
5. **Final Reporting**: Record exact commands, exit codes, timings, self-healing events, and observations in `execution.md` and structured verdict/metrics/gotchas in `result.json`.

## Expected Observable Behavior
- Shallow clone completes cleanly with 49 agent definitions and 75+ workflow skills.
- `/prototype` asks one round of genre-specific questions, writes `design/game-brief.md` upon user input/approval, and builds a playable zero-emoji HTML5 browser game in `prototypes/<name>/` with `config.js` tuning values and `evidence/` verification files.
- Headless Chrome (`page-shot.sh` / `one-shot-run.sh`) and `ego-browser` both open the game with 0 uncaught errors and confirm visual + state response to keyboard input.
