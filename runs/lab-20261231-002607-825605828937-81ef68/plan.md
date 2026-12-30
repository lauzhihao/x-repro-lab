# Evaluation Plan: Donchitos/Claude-Code-Game-Studios

## Environment & Tools
- **Route**: `prompt_cli` + `ego_web_sandbox` on local macOS (no remote Docker needed; repo is a pure template of Markdown skills, agents, bash hooks, and headless Chrome verification scripts).
- **Working directory**: `/tmp/xrl-lab-20261231-002607-825605828937-81ef68/work/Claude-Code-Game-Studios`
- **Output directory**: `/tmp/xrl-lab-20261231-002607-825605828937-81ef68/out`
- **Local CLI tools**: `git`, `claude` CLI (v2.1.358, OAuth authenticated), `python3` (3.15.3), `node` (v22.21.1), `jq`, Google Chrome (headless), `ego-browser` (v2.3.1, sandbox `Profile 1`, TaskSpace `xrl-lab-20261231-002607-825605828937-81ef68`).

## Test Steps
1. **Clone & Baseline Audit**:
   - Clone `https://github.com/Donchitos/Claude-Code-Game-Studios.git` (timed) and record HEAD SHA and disk size.
   - Verify actual counts of agents, skills, hooks, rules, and templates against README claims (49 agents, 75 skills, 18 hook scripts / 15 event hooks, 14 rules, 62 templates).
   - Set local-only git identity (`user.name` / `user.email`) inside the cloned repo so auto-commits and `one-shot/...` tags succeed cleanly.
   - Run baseline scripts from repo root:
     - `bash .claude/scripts/page-shot.sh --which`
     - `bash .claude/hooks/yaml-helper.sh resolve_config --keys review_mode,automation,workflow`
     - `bash .claude/scripts/project-coherence.sh`
     - `bash .claude/scripts/skill-lint.sh` (on `prototype` or help check first)
2. **End-to-End `/prototype` Workflow via `claude -p`**:
   - Turn 1: `claude -p "/prototype a fishing game where the rare fish only bite at dusk" --output-format json --permission-mode auto` — verify genre sheet match and numbered question round with `(usual)` defaults.
   - Turn 2: Resume session with answers picking a playable slice and clear defaults — verify one-page brief card (`design/game-brief.md` content) is generated and waits for approval.
   - Turn 3: Resume session with `"Build it"` — verify build completes under `prototypes/<name>/`, self-check runs, handover card is produced ending with `"Not yet played by a person"`, and git commit/tag are created.
   - Bounded self-healing if `--permission-mode auto` causes tool denials in `-p` mode.
3. **Independent Headless & Visual Verification**:
   - Inspect `design/game-brief.md`, `prototypes/<name>/`, `evidence/self-check.tsv`, `evidence/check-run.yaml`, `git log`, and `git tag`.
   - Run `one-shot-check.sh --keep`, `one-shot-check.sh --checklist`, and `one-shot-run.sh` independently into `out/screenshots/00-oneshot-run.png`.
   - Copy generated `evidence/play.png` and `evidence/figures.png` (if present) to `out/screenshots/`.
   - Open `file://.../prototypes/<name>/index.html` in `ego-browser nodejs` (`profileId: "Profile 1"`, TaskSpace `xrl-lab-20261231-002607-825605828937-81ef68`), capture `01-title.png`, send real key/mouse inputs, capture `02-gameplay.png`, verify pixel/state delta and 0 uncaught errors, then finish the TaskSpace cleanly.
   - Visually inspect screenshots using `read_file`.
4. **Artifacts & Validation**:
   - Write `execution.md` and `result.json` with exact observed outputs, timings, metrics, gotchas, and self-healing events.
   - Validate `result.json` and check all output files for accidental secret/IP/proxy/env leakage.

## Expected Observable Behavior
- Repo clones cleanly in seconds with matching counts of agents/skills/hooks/rules/templates.
- `/prototype` asks one round of genre-appropriate questions, creates `design/game-brief.md`, waits for `"Build it"`, builds a standalone double-clickable browser game under `prototypes/<name>/` (`index.html`, `config.js`, `brief.md`), runs headless self-check into `evidence/`, tags the commit `one-shot/...`, and ends handover with `"Not yet played by a person"`.
- Game opens cleanly via `file://` with 0 uncaught JS errors, renders real drawn graphics (no blank canvas or emoji art), and responds to scripted input with visible screen change.
