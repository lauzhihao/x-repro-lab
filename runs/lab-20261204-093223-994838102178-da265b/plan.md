# Hands-On Evaluation Plan: LunarXuan/image-prompt-reverse

## 1. Environment & Tools
- **Node**: Local macOS (`prompt_cli` route, compliant with the local-reasoning rule).
- **CLI**: `codex-cli 0.171.0` (authenticated via ChatGPT) with `-i/--image` multimodal input, `--ephemeral`, `--skip-git-repo-check`, and `--json` trace logging.
- **Workspace**: `/tmp/xrl-lab-20261204-093223-994838102178-da265b/work/image-prompt-reverse` (cloned from GitHub) and an isolated test project directory `/tmp/xrl-lab-20261204-093223-994838102178-da265b/work/codex-sandbox`.

## 2. Deployment & Verification Steps
1. **Static & Structural Audit**:
   - Verify `SKILL.md`, `agents/openai.yaml`, `references/analysis-framework.md`, `references/category-guides.md`, and `references/illustration-style.md` structure, YAML validity, relative links, and token/line size.
   - Audit all 17 cases in `gallery/cases/` for completeness (`reference.*`, `generated.png`, `comparison.jpg`, 4 UTF-8 TXT prompt files, `source.txt`).
2. **Skill Installation & Progressive Disclosure Verification**:
   - Install `image-prompt-reverse` into Codex's skill discovery path (preferring project-local `.agents/skills` or temporary `~/.codex/skills` symlink cleaned up afterward).
   - Run `codex exec --json` and inspect tool/file-read events to confirm Codex discovers `$image-prompt-reverse`, reads `SKILL.md`, and selectively loads `references/*.md` based on the input image's medium.
3. **Empirical Multi-Mode Functional Testing**:
   - **Mode 1 (Full Recreation / 整图复现)**: Test on `snake-river/reference.jpg` (B&W landscape photo) and `blue-twin-tails/reference.png` (anime illustration, verifying `illustration-style.md` activation and FLUX.2 model-adaptive negative prompt behavior).
   - **Mode 2 (Style Transfer / 参考画风)**: Test on `last-tram/reference.jpg` or `montana-poster/reference.jpg` with a brand-new target subject, checking 10D style extraction and zero content leakage.
   - **Mode 3 (Layout Reuse / 参考构图)**: Test on `watch-restorer/reference.jpg` mapped to a new modern subject and medium, verifying spatial/lighting transfer without subject/medium leakage.
   - **Mode 4 (Prompt Repair / 成图修词)**: Pass `coffee-original-1/reference.png`, `coffee-original-1/generated.png`, and `coffee-original-1/positive.zh.txt`, checking targeted diagnosis and minimal diff revision.

## 3. Expected Observable Behavior
- Codex CLI recognizes `$image-prompt-reverse`, loads `SKILL.md` and relevant `references/*.md` files on demand, and returns aligned Chinese and English positive prompts anchored by 3–5 leading spatial/visual anchors, without hallucinated camera specs or leaked source nouns in transfer modes.
- Execution timings, exact file-read traces, and generated prompt outputs are recorded verbatim in `execution.md` and summarized in `result.json`.
