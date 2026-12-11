# 面向AI编程代理的26个工程技能规范库

- **全局追踪 ID (`run_id`)**: `lab-20261211-124822-313592840411-767c91`
- **当前终态**: `timed_out`（实测结论: `timed_out`）
- **原帖链接**: https://x.com/ohouhou717/status/2131241313592840411
- **原帖作者**: [@ohouhou717](https://x.com/ohouhou717)
- **原帖标题/主题**: 面向AI编程代理的26个工程技能规范库
- **执行节点**: `prompt_cli`
- **SLA 计时**: 决定引用 `2026-12-11T04:47:51.756Z` -> 结束 `2026-12-11T06:44:46.268Z`（耗时 **116.9 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `addyosmani/agent-skills`（github_repo）
- **提炼验证目标**: Clone or install the repository's 26 SKILL.md engineering skills, verify the skill definitions and command structure, and test representative skills (such as `code-review-and-quality` or `test-driven-development`) on concrete sample coding tasks using a compatible agent CLI.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.97 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.87 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.15 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.08 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.08 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

# Hands-on Review Plan: `addyosmani/agent-skills`

## Environment & Route
- **Route**: `prompt_cli` on local macOS (headless CLI only; no GUI windows).
- **Local Toolchain**:
  - Node.js `v22.21.1` / npm `10.9.4` / `npx`
  - Git `2.54.0`
  - Python 3 (`tomllib` / `json` validation)
  - Claude Code CLI `2.1.341` (`claude`)
  - Codex CLI `0.174.0` (`codex`)
- **Isolation**: All clones, `npx skills` project-local installs, and sample coding projects remain strictly inside `/tmp/xrl-lab-20261211-124822-313592840411-767c91/work`. No global `$HOME` directories (`~/.claude`, `~/.agents`, `~/.codex`, `~/.gemini`, etc.) will be modified.

## Verification Phases

### Phase 1: Repository Clone & Anatomy Audit
- Clone `https://github.com/addyosmani/agent-skills.git` into `/tmp/xrl-lab-20261211-124822-313592840411-767c91/work/agent-skills` and measure clone time and disk usage.
- Audit the claimed 26 `SKILL.md` skills, 10 lifecycle commands (`commands/*.toml`), cross-tool manifests (`.claude/`, `.claude-plugin/`, `.gemini/`, `.codex-plugin/`, `.opencode/`, `.agents/`, `plugin.json`), 5 specialized subagents (`agents/*.md`), hooks (`hooks/*.sh`), shared references (`references/`), and evaluation cases (`evals/cases/*.json`).

### Phase 2: `npx skills` CLI Discovery & Sandboxed Installation
- Run `npx -y skills add addyosmani/agent-skills --list` and verify all 26 skills are listed.
- Inspect `npx -y skills add --help` for exact project-scoped, non-interactive flags.
- Test single-skill installation (`code-review-and-quality`) in `/tmp/xrl-lab-20261211-124822-313592840411-767c91/work/install-sandbox` and full-catalog installation (all 26 skills) in `/tmp/xrl-lab-20261211-124822-313592840411-767c91/work/install-sandbox-all`. Measure install timings and inspect created directory structure.

### Phase 3: Official Tier 1 Validators, Unit Tests, Hooks, Plugin Check & Tier 2 Evals
- Run all CI Tier 1 structural validators (`validate-skills.js`, `validate-versions.js`, `validate-reference-links.js`, `sync-shared-references.js --check`, `validate-commands.js`, `validate-artifact-paths.js`, Python `tomllib` TOML check, and read-only `claude plugin validate .`).
- Run all 10 Node.js test suites (`node --test ...`).
- Run bash hook regression tests (`session-start-test.sh`, `sdd-cache-test.sh`, `simplify-ignore-test.sh`) after checking `jq` and `/bin/bash` availability.
- Run Tier 2 deterministic trigger & routing eval (`node scripts/run-evals.js --min-rank1 95`).

### Phase 4: AI Coding Agent Hands-On Verification
- Smoke-test headless `claude -p` (with `codex exec` as fallback if needed for sample tasks).
- Run official Tier 3 behavioral evals (`--dry-run` inspection + 1 case each for `test-driven-development` and `code-review-and-quality`).
- Run 2 concrete sample coding tasks in `/tmp/xrl-lab-20261211-124822-313592840411-767c91/work/sample-app`:
  - **Task A (`code-review-and-quality`)**: Review `src/token-auth.js` with 4 planted bugs (timing-unsafe comparison, missing null/type guard, silent catch block, O(n^2) revocation lookup) and verify findings against the skill's review rubric.
  - **Task B (`test-driven-development`)**: Implement `src/rate-limiter.js` from a sliding-window specification using Node's `node:test`, verifying test execution and edge-case coverage.

## Expected Observable Behavior
- All 26 skills and 10 commands exist, pass structural validation, and install cleanly into project-local sandboxes via `npx skills`.
- Tier 1 validators, unit tests, hook tests, and Tier 2 trigger routing (`>=95%` rank-1) pass.
- Representative skills demonstrably guide real AI coding agent behavior on Tier 3 evals and sample coding tasks.

## 三、执行过程与自愈记录

（任务在产出完整执行记录前中止，请查看运行回放日志）

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261211-124822-313592840411-767c91/events.jsonl)

## 四、执行结果与实测数据

- 任务以 `timed_out` 结束（原因: `exceeded_120min_sla`），已执行无残留清理。
