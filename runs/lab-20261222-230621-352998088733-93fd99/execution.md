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
