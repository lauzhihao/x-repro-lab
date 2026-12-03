# Hands-On Evaluation Plan: `Chisiki1/muse-agent-operations-kit`

## 1. Execution Environment & Route
- **Route**: `prompt_cli` on local macOS (`mac_headless`, CLI only). All AI agent reasoning runs strictly on local macOS; no remote containers or external API key forwarding.
- **Workspace**: `/tmp/xrl-lab-20261203-165255-225363210412-9899c9/work`
- **Tools**: `git`, `python3`, and local frontier LLM CLI agents (`claude` / `codex` headless CLI, plus local workspace verification scripts).

## 2. Deployment & Test Steps
1. **Repository Clone & Structural Audit**
   - Clone `https://github.com/Chisiki1/muse-agent-operations-kit.git`.
   - Measure file sizes, line counts, word/token estimates, and line-length characteristics across `muse-agent-operations-kit.en.md`, `muse-agent-operations-kit.md`, `defect-discovery-skill.en.md`, `README.md`, and `CHANGELOG.md`.
   - Programmatically verify internal section numbering (`§0`–`§15`), cross-references between `README.md` and v1.8 kit files, template placeholder (`{{...}}`) syntax, and EN/JP section parity.
2. **Phase 0 Adoption Workflow Test (`muse-agent-operations-kit.en.md`)**
   - Create an isolated sandbox Muse workspace (`work/muse_sandbox`) with minimal `AGENTS.md` and `MEMORY.md`.
   - Pass `muse-agent-operations-kit.en.md` to a frontier LLM CLI agent to verify it parses §0.1 mandatory order, §1 design premises, §14 roadmap, and §15 checklist.
   - Simulate user agreement to §1 premises and §3.15 autonomy scope, have the agent instantiate Phase 0 files (improvement log, regression checks, 4 ledgers, append-only policy) with `{{...}}` placeholders substituted and assets registered in `asset_registry.md`.
   - Run an automated Python check on the generated workspace to verify template instantiation, zero leftover `{{...}}` placeholders, and registry completeness.
3. **Defect-Discovery Skill Evaluation (`defect-discovery-skill.en.md`, Mode 1 Diff Review)**
   - Create a realistic sample Python repository (`work/sample_repo`) with a baseline commit and a feature/fix commit containing deliberately seeded general defects (partial-failure state divergence, unbounded retention cache, boundary/comparison flaw, missing idempotency, plus one pre-existing latent bug vs. regression bugs).
   - Supply `defect-discovery-skill.en.md` to the frontier LLM CLI agent to execute Mode 1 (Steps 0–7) against the git diff and produce the audit ledger (`code-audit-YYYYMMDD/`).
   - Verify adherence to Steps 0–7 and Reporting Format items `(a)`–`(f)`, check detection rate against seeded defects, verify dynamic reproduction tests actually run, and record execution latency and practical usability gotchas.

## 3. Expected Observable Behavior
- Both Markdown deliverables parse cleanly without build steps, though their size (~220 KB for `muse-agent-operations-kit.en.md`; 45 KB across 82 long lines for `defect-discovery-skill.en.md`) may impact CLI file-reading and context budgets.
- The agent correctly identifies §0.1 prerequisites (confirming §1 premises & §3.15 autonomy agreement before bulk installation), installs Phase 0 ledgers cleanly, and executes Steps 0–7 in Mode 1 to discover seeded defects and produce a compliant `(a)`–`(f)` audit report.
