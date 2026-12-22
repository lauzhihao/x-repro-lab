# Open-source cybersecurity skills library for AI agents

- **Run ID (`run_id`)**: `lab-20261222-230621-352998088733-93fd99`
- **Final Status**: `completed` (verdict: `repro_with_gotcha`)
- **Original Post**: https://x.com/suraj_sharma14/status/2135382352998088733
- **Author**: [@suraj_sharma14](https://x.com/suraj_sharma14)
- **Topic**: Open-source cybersecurity skills library for AI agents
- **Execution Node**: `prompt_cli`
- **SLA Timing**: Decided `2026-12-22T15:05:39.669Z` -> Finished `2026-12-22T15:19:52.418Z` (**14.2 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `mukul975/Anthropic-Cybersecurity-Skills` (github_repo)
- **Verification Goal**: Install or clone the skills library, inspect the agentskills.io-formatted skill files and framework mappings (MITRE ATT&CK, NIST CSF 2.0, MITRE ATLAS, MITRE D3FEND, NIST AI RMF, MITRE F3), and test sample skills empirically with an AI agent CLI on concrete cybersecurity tasks.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.97 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.96 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.83 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.15 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.07 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.09 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.04 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.08 | PASS (NO) |

## 2. Execution Plan

# Hands-On Review Plan: `mukul975/Anthropic-Cybersecurity-Skills`

## Route & Environment
- **Route**: `prompt_cli` on local macOS (headless CLI only; no GUI windows, no remote containers needed because the repo is a Markdown/YAML/JSON/Python agent skills library plus `npx` installer and local AI agent evaluation).
- **Local tools**: `git`, `node` v22.21.1, `npm`/`npx`, `python3` 3.15.3, `gh`, `claude` (Claude Code 2.1.355), `codex` (codex-cli 0.179.0).
- **Workspace**: `/tmp/xrl-lab-20261222-230621-352998088733-93fd99/work`
- **Artifacts**: `/tmp/xrl-lab-20261222-230621-352998088733-93fd99/out/{plan.md,execution.md,result.json}`
- **Safety guardrails**: No execution of offensive/exploitation scripts, no writes to user-global agent configs (`~/.claude`, `~/.codex`, `~/.agents`), all `npx skills` installs isolated inside a sandbox directory, no secret/IP/proxy/env dumps.

## Verification Phases
1. **Clone & baseline inspection**: Shallow clone `mukul975/Anthropic-Cybersecurity-Skills`, record clone duration, disk footprint, latest commit, plugin manifests (`.claude-plugin/`), `tools/README.md`, and `mappings/README.md`.
2. **`npx skills` CLI installation test (isolated)**: Inspect npm package metadata for `skills`, run `npx -y skills add --help`, run discovery/listing against `mukul975/Anthropic-Cybersecurity-Skills`, and perform a project-local non-interactive install of 2 defensive skills into `work/npx-sandbox`. Document UX caveats for bare `npx skills add`.
3. **Built-in validation & linting suite (`tools/*.py`)**: Run `validate-agentskills.py`, `validate-skill.py`, `lint-descriptions.py`, `detect-collisions.py`, and `generate-index.py` (check mode or copy to measure drift). Create an isolated `.venv` if optional Python dependencies are missing.
4. **Full-corpus quantitative & static code-quality audit**: Measure exact skill/domain counts, framework mapping counts (ATT&CK, NIST CSF 2.0, D3FEND, NIST AI RMF, F3, ATLAS), directory/section completeness, frontmatter & full-body token budgets (per-skill and aggregate), static AST validation and SHA-256 uniqueness of `scripts/*.py`, manual spot-checks across domains, and `mappings/` JSON integrity.
5. **Empirical AI agent CLI evaluation (defensive synthetic fixtures)**: Compare baseline vs skill-guided non-interactive CLI runs (`claude -p`, falling back to `codex exec` if needed) on synthetic Windows Security/Sysmon event logs (`events.json`) and a misconfigured Kubernetes manifest (`k8s-deploy.yaml`).

## Expected Observable Behavior
- Shallow clone completes cleanly; exact skill/domain/framework counts can be reconciled against post (`817 skills / 29 domains`) and README (`818 badge / 817 body / 34 domains`).
- `npx skills` recognizes the repo and installs selected defensive skills locally in agentskills.io format.
- Validators report real pass/fail/warning counts; static audit reveals whether helper scripts are genuinely tailored or templated.
- Agent CLI produces structured, framework-mapped triage and remediation outputs guided by the installed skill playbooks.

## 3. Execution Log & Self-Healing

# Execution Log: `mukul975/Anthropic-Cybersecurity-Skills`

- **Run ID**: `lab-20261222-230621-352998088733-93fd99`
- **Route**: `prompt_cli` on local macOS (headless CLI only; no GUI windows, no global agent config modifications)
- **Evaluated Commit**: `87435c9b130524649ac81fbc06a886d074600ba5` (`Update README.md`, Dec 10, 2026)
- **License**: Apache-2.0
- **Verdict**: `repro_with_gotcha`

---

## 1. Environment & Clone Baseline

Local tools verified: `git`, `node` v22.21.1, `npm`/`npx`, `python3` 3.15.3 (with `pyyaml` available), `gh`, `claude` (Claude Code 2.1.355), `codex` (codex-cli 0.179.0). `gemini` CLI was not installed.

```bash
git clone --depth 1 https://github.com/mukul975/Anthropic-Cybersecurity-Skills.git work/repo
du -sh work/repo
npm view skills name version description repository homepage bin --json
```

Observed results:
- Shallow clone time: **6.700s** (exit code `0`)
- Local disk footprint: **49M** (`index.json`: 437K; `mappings/attack-navigator-layer.json`: 95K)
- GitHub metadata via `gh api`: `37,980` stars, `4,672` forks, `Apache-2.0`, `size: 9136` KB
- Plugin manifests: `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` both report `version: 1.3.0` and `818 cybersecurity skills`
- npm package `skills`: verified legitimate **`vercel-labs/skills` v1.12.2** (`bin: skills, add-skill`)

---

## 2. Isolated `npx skills` CLI Verification

All `npx skills` tests ran inside an isolated sandbox directory (`work/npx-sandbox`) with project-local flags (`-p`) and `--no-config` / `--copy` so user-global agent directories were untouched.

```bash
# Discovery (exit 0, 9.614s)
npx -y skills add mukul975/Anthropic-Cybersecurity-Skills --list --no-telemetry --no-config

# Selective project-local install (exit 0, 8.743s)
npx -y skills add mukul975/Anthropic-Cybersecurity-Skills \
  --skill detecting-kerberoasting-attacks scanning-kubernetes-manifests-with-kubesec \
  --agent claude-code -p -y --copy --no-telemetry --no-config --no-gitignore --json

# Project-local listing (exit 0)
npx -y skills list --json

# Single-skill prompt injection mode (exit 0, 9.25s)
npx -y skills use mukul975/Anthropic-Cybersecurity-Skills@detecting-kerberoasting-attacks
```

Observed outputs:
- `--list` cloned and discovered **818 skills** in **9.614s** (3,288 lines of output).
- Selective `--copy` install succeeded in **8.743s**, creating full skill directories (`SKILL.md`, `LICENSE`, `assets/`, `references/`, `scripts/`) under `.claude/skills/` plus `skills-lock.json` with SHA-256 content hashes.
- `skills list --json` tracked both installed skills cleanly (`status: "tracked"`, `scope: "project"`).
- `skills use` first returned exit code `1` with `[SKILLS_UNKNOWN_OPTION] Unknown option: --no-telemetry` (2.02s); rerunning without `--no-telemetry` succeeded in **9.25s** (exit `0`), emitting a ready-to-pipe **4,025-character** `<SKILL.md>` prompt.

---

## 3. Built-In CI Validation & Linting Suite (`tools/*.py`)

All five checks listed in `.github/workflows/validate-skills.yml` were executed directly against the cloned repo:

| Tool Command | Exit | Elapsed | Result |
|---|---:|---:|---|
| `python3 tools/validate-skill.py --all` | `0` | `0.656s` | `Total: 818  Passed: 818  Failed: 0` |
| `python3 tools/validate-agentskills.py --strict` | `0` | `0.690s` | `818/818 compliant, 0 non-compliant` |
| `python3 tools/generate-index.py --check` | `0` | `0.680s` | `OK: index.json is up to date (818 skills)` |
| `python3 tools/lint-descriptions.py --all --stats` | `0` | `0.728s` | `New failures: 0   Grandfathered: 980` |
| `python3 tools/detect-collisions.py --max-unreviewed 55` | `0` | `0.751s` | `56 pairs >= 0.45 (1 reviewed-distinct, 55 unreviewed; 94/818 skills)` |

Breakdown of the **980 grandfathered lint violations** (`tools/lint-baseline.json`):
- `desc-has-negative-trigger`: **769** (94.0% of skills lack a negative trigger)
- `desc-has-use-when`: **175** (21.4% lack explicit `"Use when..."`)
- `body-max-lines`: **23** (exceed 500-line body guideline)
- `desc-ends-punctuation`: **13**

Note on engineering hygiene: `tools/skill_frontmatter.py` documents replacing three older regex YAML parsers that previously truncated 604 of 817 descriptions to a single line; CI actively greps for regex frontmatter parsing regressions.

---

## 4. Full-Corpus Quantitative & Static Quality Audit

Executed `work/audit_repo.py` across all skill directories using `tools/skill_frontmatter.py`.

### 4.1 Counts & Framework Mappings (Claimed vs Observed)

| Metric | X Post | README Badge / Body | Observed | Note |
|---|---:|---:|---:|---|
| Skills | 817 | 818 (badge) / 817 (body) | **818** | `818` dirs, `818` `SKILL.md`, `818` in `index.json` |
| Security domains (`subdomain`) | 29 | 34 | **46** raw values | Naming drift splits domains (e.g., `identity-access-management` 37 vs `identity-and-access-management` 2 vs `identity-security` 1; `red-teaming` 33 vs `red-team` 2; `soc-operations` 35 vs `security-operations` 28) |
| MITRE ATT&CK | — | 805 | **806** | Frontmatter `mitre_attack` (+1 vs README) |
| NIST CSF 2.0 | — | 804 | **805** | Frontmatter `nist_csf` (+1 vs README) |
| MITRE D3FEND | — | 139 | **139** | Exact count, but **0/139** use `D3-*` IDs (all use plain English names) |
| NIST AI RMF | — | 97 | **97** | Exact match |
| MITRE F3 | — | 94 | **94** | Exact match |
| MITRE ATLAS | — | 93 | **93** | Exact match |
| `swc_registry` | — | (unlisted) | **1** | Bonus smart-contract field |
| Navigator Layer | — | v19.1 cited in README table | **218 techniques** | Valid layer v4.5 JSON, but targets **ATT&CK v14** (`enterprise-attack`) |

Cross-check of ATT&CK frontmatter accuracy:
- Out of **40** skills explicitly citing a `T1xxx` ID inside their `description`, **19 (47.5%)** omit that ID (and its parent technique) from their `mitre_attack` frontmatter list. Example: `detecting-kerberoasting-attacks` cites `T1558` in `description`, `tags`, and `references/standards.md`, yet frontmatter lists `[T1046, T1057, T1082, T1083, T1003]` — omitting `T1558`.

### 4.2 Anatomy & Markdown Section Completeness

- `SKILL.md`: **818/818** (100%)
- `references/` (non-empty): **818/818** (100%) — `standards.md`: **352/818** (43.0%), `workflows.md`: **288/818** (35.2%)
- `scripts/` (non-empty): **818/818** (100%)
- `assets/` (non-empty): **288/818** (35.2%) — `assets/template.md`: **287/818** (35.1%)
- Body sections: `When to Use`: **817/818** (99.9%), `Prerequisites`: **818/818** (100%), `Workflow`: **617/818** (75.4%), `Verification`: **86/818** (10.5% — despite README presenting `Verification` as standard anatomy).

### 4.3 Token Budget Verification (~4 chars/token heuristic)

README claims: *"~30 tokens to scan (frontmatter only) and 500–2,000 tokens to fully load"*.

| Slice | Min | Median | Mean | P95 | Max | Total (all 818) |
|---|---:|---:|---:|---:|---:|---:|
| Frontmatter (`name + description` only) | 34 | **110** | 109 | 159 | 266 | **~89,296 tokens** |
| Frontmatter (full YAML block) | 101 | **203** | 220 | 356 | 432 | **~179,582 tokens** |
| Body only | 357 | **2,273** | 2,237 | 4,004 | 12,517 | **~1,829,456 tokens** |
| Full `SKILL.md` | 543 | **2,488** | 2,458 | 4,234 | 12,710 | **~2,010,879 tokens** |
| Body lines | 33 | **220.5** | 222.2 | 417 | 1,347 | 181,772 lines |

Practical implication: installing all 818 skills at once injects **~89k tokens** of discovery metadata alone (`name + description`), exceeding README's `~30 tok/skill` estimate by **~3.7×**. Selective installation (`npx skills add --skill ...`) is strongly recommended.

### 4.4 Static Audit & Empirical Spot-Check of Helper Scripts

- Total Python scripts: **1,096** (plus **2** `.ps1` scripts); **246,020** total lines (min `32`, median `192`, mean `224.5`, p95 `445`, max `1,569`).
- Syntax check (`ast.parse`): **1,096 / 1,096 passed** (0 syntax errors; 4 scripts emitted Python 3.15 `SyntaxWarning` for unescaped backslashes in regex/Windows paths).
- Uniqueness (SHA-256): **1,096 / 1,096 unique hashes** (0 exact duplicate files).
- Static pattern counts: `argparse.ArgumentParser`: **813**; `subprocess`: **333**; `requests`/`urllib`: **290**; `print` placeholder matches: **17**; `TODO`/`FIXME`/`PLACEHOLDER`: **4**.
- Template prevalence across `scripts/process.py` (282 files): **14** contain `DETECTION_PATTERNS` + `"See references/workflows.md"`, **33** use the `"hunt_id": f"TH-"` report template.

Empirical safe defensive script tests (no offensive scripts executed):

```bash
# 1. Kerberoasting process.py on synthetic events.json (8 events: 3x 4769 RC4 0x17 + PowerView Get-DomainSPNTicket + Sysmon 10 LSASS)
python3 .claude/skills/detecting-kerberoasting-attacks/scripts/process.py hunt -i events.json -o work/kerb-out
# Output: [+] 0 findings written to .../work/kerb-out  (findings: [])
python3 .claude/skills/detecting-kerberoasting-attacks/scripts/process.py queries
# Output: See references/workflows.md for platform-specific queries
```

Why `process.py` missed all attacks in `events.json`: it only searches `CommandLine`/`Task_Content`/`Parameters`/`RawEventData` (ignoring structured `EventID`, `TicketEncryptionType`, `ServiceName`), uses a reversed regex `r'0x17.*Ticket_Encryption_Type'`, and omits `Get-DomainSPNTicket`. By contrast, sibling script `detecting-kerberoasting-attacks/scripts/agent.py` is a real EVTX parser (`Evtx.Evtx` + `lxml.etree`) checking `EventID == "4769"` and `WEAK_ENCRYPTION_TYPES = {"0x17": "RC4-HMAC", "0x18": "RC4-HMAC-EXP"}`.

```bash
# 2. Kubesec process.py without kubesec binary (exit 1, clear error)
python3 .../scanning-kubernetes-manifests-with-kubesec/scripts/process.py --file k8s-deploy.yaml
# Output: [ERROR] kubesec binary not found. Install from https://github.com/controlplaneio/kubesec

# 3. SLSA/Sigstore agent.py CLI check (exit 0)
python3 .../verifying-build-provenance-with-slsa-sigstore/scripts/agent.py --help
# Output: positional arguments: {image,artifact}
```

---

## 5. Agent Evaluation (CLI Fallback & Subagent A/B Comparison)

### 5.1 Local CLI Fallback (Self-Healing Record)

1. `claude -p` (Claude Code 2.1.355) timed out at 120s on all three initial evaluation tasks, and timed out again on minimal `"Reply with only: OK"` probes at 30s, 45s (with `--no-session-persistence` + closed stdin), and 20s (`--bare`).
2. `codex exec` (codex-cli 0.179.0) hung briefly until stdin was closed (`DEVNULL`), then responded in **9.57s** with `rc=1`: `ERROR: The 'gpt-6.3-astra' model is not supported when using Codex with a ChatGPT account.` Retrying with `-m gpt-5.3-codex` returned the same unsupported-model error.
3. Fallback executed per revised plan: ran **4 parallel read-only local `research` subagents** (baseline vs skill-guided) against synthetic defensive fixtures (`events.json` and `k8s-deploy.yaml`).

### 5.2 A/B Evaluation Results

| Task | Baseline Subagent | Skill-Guided Subagent | Concrete Value Added by Skill |
|---|---|---|---|
| **Kerberoasting SOC Triage** (`events.json`) | Found both high-severity incidents (Kerberoasting + LSASS); wrote SPL/KQL with `>= 3` threshold; cited only high-level parent categories (no technique IDs). | Followed 5-phase workflow; separated in-scope Kerberoasting from out-of-scope LSASS (`T1003`); adapted `references/workflows.md` SPL/KQL and **flagged that default `> 5` misses 3-service bursts** plus missing IP fields; surfaced missing `T1558` in `SKILL.md` frontmatter. | Stronger workflow scoping, concrete query starting points (`workflows.md`), and explicit framework IDs (`T1558`, `T1003`, `DE.CM`, `DE.AE`). |
| **Kubernetes Manifest Review** (`k8s-deploy.yaml`) | Strong 10-finding audit, PSS Restricted YAML, Role/RoleBinding, NetworkPolicy, `kubectl auth can-i` & runtime checks, ATT&CK + NIST CSF table. | Mapped findings to exact Kubesec check categories & **point weights** (`Seccomp +4`, `AppArmor +3`, `RunAsNonRoot +1`, `RunAsUser > 10000 +1`, `ReadOnlyRootFilesystem +1`, `ServiceAccountName +3` nuance); distinguished in-scope vs out-of-scope (RBAC, `:latest`, plaintext `DB_PASSWORD`); invoked **negative triggers** (`trivy`, `opa-gatekeeper`); cited **CIS K8s v1.9** & **NIST SP 800-190** from `references/standards.md`; gave `kubesec scan` CI gate commands. | Explicit tool-scope boundaries, numerical scoring context, negative-trigger routing, and standards citations. |

---

## 6. Cleanup

No global agent configuration files (`~/.claude`, `~/.codex`, `~/.agents`) or remote hosts were touched. All scratch files remain isolated under `/tmp/xrl-lab-20261222-230621-352998088733-93fd99/work`. No offensive scripts were executed.

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261222-230621-352998088733-93fd99/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Provides an Apache-2.0, agentskills.io-compliant library of 818 structured cybersecurity playbooks and Python helper scripts mapped to six security frameworks for AI coding and security agents.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Cloned and audited commit 87435c9b (49 MB shallow clone, 6.7s), verified npx skills CLI discovery/install/use workflows (8.7-9.6s), passed all five CI validators (0.66-0.75s each), and statically audited all 818 skills plus 1,096 Python scripts (100% ast.parse pass and 100% unique SHA-256). Core claims hold with strong engineering hygiene around validation and CI, but real caveats exist: discovery metadata costs ~110 tokens/skill (~89.3k tokens total vs README's ~30/skill), 46 inconsistent subdomain slugs exist, all 139 D3FEND entries use plain names instead of D3-* IDs, 19/40 skills citing an ATT&CK ID in their description omit it from frontmatter, and templated helper scripts like detecting-kerberoasting-attacks/scripts/process.py returned 0 findings on structured EventID 4769 JSON logs. A/B read-only subagent evaluations confirmed that loading individual defensive skills adds concrete workflow scoping, negative-trigger routing, query starting points, and standards citations over baseline prompts.

### Highlights
- Fast, reliable npx skills UX via vercel-labs/skills v1.12.2: --list discovered all 818 skills in 9.61s, selective --copy install of 2 defensive skills completed in 8.74s with skills-lock.json, and skills use emitted a 4,025-char prompt in 9.25s.
- All 5 CI validation tools passed in under 0.8s each (818/818 validate-skill.py, 818/818 validate-agentskills.py --strict, index.json up to date, 0 new lint failures, 55/55 collision ratchet) backed by a unified PyYAML loader (tools/skill_frontmatter.py).
- 1,096/1,096 Python helper scripts (246,020 lines, median 192 lines) pass ast.parse with zero duplicate SHA-256 hashes; real domain implementations include EVTX Kerberoasting parsing (agent.py), Kubesec automation, and Cosign/SLSA verification wrappers.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Total skills | 817 (post & README body) / 818 (README badge) | 818 | 818 skill dirs, 818 SKILL.md files, and 818 index.json entries |
| Security domains (subdomain field) | 29 (post) / 34 (README) | 46 distinct raw subdomain values | README groups synonymous slugs such as identity-access-management (37) vs identity-and-access-management (2) and red-teaming (33) vs red-team (2) |
| Framework coverage (frontmatter) | ATT&CK 805, CSF 804, D3FEND 139, AI RMF 97, F3 94, ATLAS 93 | ATT&CK 806, CSF 805, D3FEND 139, AI RMF 97, F3 94, ATLAS 93 (+1 SWC) | Counts match closely (+1 each on ATT&CK and CSF); attack-navigator-layer.json is valid v4.5 with 218 techniques on ATT&CK v14 (not v19.1) |
| Shallow clone time & disk size | not specified | 6.70s / 49M | git clone --depth 1 at commit 87435c9b |
| npx skills add --list / selective install | npx skills add mukul975/Anthropic-Cybersecurity-Skills | 9.61s (--list, 818 found) / 8.74s (2 skills --copy) / 9.25s (skills use) | Tested with vercel-labs/skills v1.12.2 in isolated project sandbox |
| CI validator suite | 5 CI checks passing | 5/5 exit 0 (0.66-0.75s each) | 980 grandfathered lint warnings and 55 unreviewed collision pairs (>= 0.45 cosine) involving 94/818 skills |
| Token budget (4 chars/token est.) | ~30 tokens frontmatter / 500-2,000 tokens full load | 110 median (89.3k total) name+desc / 203 median full YAML / 2,488 median full SKILL.md | Full SKILL.md ranges 543-12,710 tokens (p95: 4,234); 23 bodies exceed 500 lines |
| Python helper scripts static audit | Working helper scripts | 1,096/1,096 ast.parse OK, 1,096 unique hashes, 246,020 lines (median 192) | 4 scripts emit SyntaxWarning for unescaped backslashes; 2 .ps1 scripts also present |
| Kerberoasting process.py empirical test | Analyzes logs for T1558.003 indicators | 0/8 findings on synthetic events.json | Reversed regex and missing structured JSON field handling; sibling agent.py parses EVTX 4769 properly |

### Self-Healing Fixes
- audit_repo.py failed importing parse_frontmatter from tools/skill_frontmatter.py: Inspected tools/skill_frontmatter.py and switched import to parse and description_of -> Audit script completed cleanly across all 818 skills (exit 0)
- npx skills use rejected --no-telemetry flag (exit 1): Re-ran npx -y skills use without --no-telemetry -> Succeeded in 9.25s (exit 0), outputting 4,025-char SKILL.md prompt
- Local claude -p timed out on all 3 tasks (120s) and minimal probes (20-45s); codex exec rejected both default gpt-6.3-astra and gpt-5.3-codex models under the active ChatGPT account: Documented CLI errors and fell back to 4 parallel read-only local research subagents (baseline vs skill-guided) on synthetic defensive fixtures plus direct execution of safe defensive helper scripts -> All 4 A/B evaluations and script CLI checks completed cleanly without modifying global configs

### Setup Caveats & Gotchas
- Installing all 818 skills simultaneously consumes ~89.3k tokens just for name+description discovery (~110 tok/skill median vs README's ~30) and ~179.6k for full YAML frontmatter; install selectively with npx skills add --skill <name>.
- Frontmatter metadata has real inconsistencies: all 139 d3fend_techniques entries use plain English names instead of D3-* IDs shown in the README example, and 19 of 40 skills mentioning a T1xxx ID in description omit it from mitre_attack (e.g., detecting-kerberoasting-attacks omits T1558).
- Subdomain naming drift produces 46 distinct raw subdomain strings (vs 34 in README and 29 in the post), and mappings/attack-navigator-layer.json targets ATT&CK v14 rather than v19.1 cited in README.
- Despite 100% ast.parse validity, helper script quality is uneven: detecting-kerberoasting-attacks/scripts/process.py (1 of 14 scripts sharing the DETECTION_PATTERNS template) returned 0 findings on structured EventID 4769 RC4-HMAC JSON logs because of a reversed regex and ignored JSON keys, and its queries subcommand only points back to references/workflows.md.
- Standard anatomy varies significantly from the README diagram: references/standards.md exists in 352/818 (43.0%), workflows.md in 288/818 (35.2%), assets/template.md in 287/818 (35.1%), and a Verification heading in only 86/818 (10.5%); 980 lint violations are grandfathered (769 missing negative triggers, 175 missing 'Use when').
- The npx skills use subcommand rejects --no-telemetry ([SKILLS_UNKNOWN_OPTION]), unlike npx skills add which accepts it.

### Quote Tweet Draft
> Handy way to give AI coding agents structured security workflows, with 818 skills and 1,096 Python scripts. Install selectively via --skill though, as all 818 eat ~89.3k tokens just for discovery.
> 
> Full hands-on test log & gotchas in the reply below.
