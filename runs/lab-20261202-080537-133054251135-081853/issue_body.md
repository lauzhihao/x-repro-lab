# 基于520万字语料的去AI味检测与改写Skill

- **全局追踪 ID (`run_id`)**: `lab-20261202-080537-133054251135-081853`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/0xGky/status/2127913133054251135
- **原帖作者**: [@0xGky](https://x.com/0xGky)
- **原帖标题/主题**: 基于520万字语料的去AI味检测与改写Skill
- **执行节点**: `prompt_cli`
- **SLA 计时**: 决定引用 `2026-12-02T00:05:08.489Z` -> 结束 `2026-12-02T00:20:02.335Z`（耗时 **14.9 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `larashero3-dotcom/lieflat-less-ai-tone`（github_repo）
- **提炼验证目标**: Clone the repository, load the skill into a frontier LLM CLI, and test its two-stage workflow (generating a metric-based detection report first, then performing minimal rewriting and re-testing upon confirmation) on sample texts.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.91 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.96 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.83 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.12 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.06 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.09 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.05 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.03 | PASS (NO) |

## 二、执行计划

# Hands-on Evaluation Plan: `larashero3-dotcom/lieflat-less-ai-tone`

## 1. Environment & Tools
- **Execution Route**: `prompt_cli` on local macOS headless CLI (`python3` 3.9.6, `git`, `claude` Code CLI 2.1.332 with `codex-cli` 0.171.0 as fallback).
- **Workspace**: `/tmp/xrl-lab-20261202-080537-133054251135-081853/work`
- **Artifacts Directory**: `/tmp/xrl-lab-20261202-080537-133054251135-081853/out`
- **Isolation & Safety**: All files and skill copies remain strictly inside `/tmp/xrl-lab-20261202-080537-133054251135-081853/`; no global `~/.claude` modifications, no `env`/`printenv` calls, and no secrets/IPs/proxies recorded.

## 2. Deployment & Test Steps
1. **Repository Clone & Audit**:
   - Clone `https://github.com/larashero3-dotcom/lieflat-less-ai-tone.git` into `/tmp/xrl-lab-20261202-080537-133054251135-081853/work/lieflat-less-ai-tone`.
   - Record clone duration, disk footprint, commit SHA, file inventory, `LICENSE` terms, and confirm `scripts/*.py` use standard library only with no external network/telemetry calls.
2. **Deterministic Script Verification (`scripts/*.py`)**:
   - Reproduce `examples/agent-memory-case/` using `scripts/detect.py` (`--json` before/after + `--candidates`) and `scripts/report.py` (both Markdown and `--format html`), comparing reproduced JSON outputs against bundled `数据-改前检测.json` and `数据-改后复测.json`.
   - Run `scripts/compare-human-ai.py`, `scripts/check-structure.py`, and `scripts/check-translationese.py` against a small synthetic corpus directory pair (`human/` and `ai/`).
   - Probe `scripts/detect.py` edge cases: short text (<200 chars), English-only text, and clean human-style Chinese text with zero A/B hits.
3. **Live Two-Stage Skill Workflow Test (`claude` CLI)**:
   - Install the skill locally inside an isolated project directory (`live_skill_test/.claude/skills/lieflat-less-ai-tone/`).
   - Author a ~1,300–1,600 Chinese-character tech blog draft (`draft.md`) embedding A-level, B-level, F-level, semantic-level (`同义重命名`, `衔接连环`), and protected X-level / human-style items (`序数词`, `这意味着`, `设问句`, concrete numbers/names).
   - **Stage 1**: Invoke `claude -p` in JSON output mode asking it to apply `lieflat-less-ai-tone` to `draft.md`. Verify it runs `detect.py`, evaluates semantic candidates, delivers a metric-based detection report with examples/suggestions/exclusions, and **does NOT modify `draft.md` or output a premature rewrite**.
   - **Stage 2**: Resume the exact `session_id` with `"按建议改"`. Verify minimal rewriting, re-testing, before/after comparison report generation, measurable drop in A/B/F hits via independent `detect.py` runs, high text similarity (`difflib`), and preservation of X-level items and factual details.
4. **Artifact Output & Validation**:
   - Save detailed chronological `execution.md` (Chinese) and structured `result.json`, validate JSON schema, and verify privacy hygiene.

## 3. Expected Observable Behavior
- All 5 Python scripts run cleanly with zero third-party packages on Python 3.9.6.
- Bundled example metrics (`数据-改前检测.json`, `数据-改后复测.json`) are reproducible via `scripts/detect.py`.
- In the live `claude` CLI test, Stage 1 respects the two-stage stop-gate (report only, no premature rewrite), and Stage 2 performs targeted minimal edits reducing AI-tone indicators while preserving protected X-level structures and facts.

## 三、执行过程与自愈记录

# 实测执行日志：`larashero3-dotcom/lieflat-less-ai-tone`

## 1. 环境与测试路线

- **执行路线**：`prompt_cli`（macOS 本地无头 CLI，所有 Agent 推理与脚本执行均在本地沙盒工作目录 `/tmp/xrl-lab-20261202-080537-133054251135-081853/work` 内完成）。
- **本地工具版本**：`Python 3.9.6`、`git`、`claude 2.1.332 (Claude Code)`、`codex-cli 0.171.0`。
- **隔离原则**：Skill 仅安装在临时测试目录的 `.claude/skills/` 与 `.agents/skills/` 下，未修改宿主环境全局配置。

---

## 2. 仓库克隆与结构审计

```bash
git clone https://github.com/larashero3-dotcom/lieflat-less-ai-tone.git /tmp/xrl-lab-20261202-080537-133054251135-081853/work/lieflat-less-ai-tone
# exit=0, elapsed=2.424s
git rev-parse HEAD        # fe77df00a27cf94428632ad449a4aecdcb83db41 (fe77df0)
du -sh .                  # 8.1M
```

审计结果：
- 仓库共包含 24 个非 `.git` 文件：规则集 [SKILL.md](/tmp/xrl-lab-20261202-080537-133054251135-081853/work/lieflat-less-ai-tone/SKILL.md)、检测协议 `DETECT.md`、中英文 `README` 与 `RESEARCH`、语义判据 `references/semantic-criteria.md`、完整案例 `examples/agent-memory-case/`（含 9 个文件），以及 5 个纯标准库 Python 脚本（`detect.py`、`report.py`、`compare-human-ai.py`、`check-structure.py`、`check-translationese.py`）。
- 对 `scripts/` 执行关键词排查（`urllib|requests|httpx|socket|subprocess|os\.system|eval\(|exec\(`），返回 `NO_NET_OR_SHELL_CALLS_IN_SCRIPTS`，无任何外联或隐藏执行风险。
- `LICENSE` 为 **Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)**，商业使用需另行购买授权。

---

## 3. 五个内置 Python 脚本实测与官方案例复现

### 3.1 复现官方案例（`examples/agent-memory-case/`）

```bash
cd /tmp/xrl-lab-20261202-080537-133054251135-081853/work/lieflat-less-ai-tone
python3 scripts/detect.py examples/agent-memory-case/00-原稿.md
# rc=0, elapsed=0.061s
python3 scripts/detect.py examples/agent-memory-case/00-原稿.md --json > ../repro_before.json
# rc=0, elapsed=0.053s
python3 scripts/detect.py examples/agent-memory-case/02-改后全文.md --json > ../repro_after.json
# rc=0, elapsed=0.051s
python3 scripts/detect.py examples/agent-memory-case/00-原稿.md --candidates --out ../repro_candidates.json
# rc=0, elapsed=0.044s
# 输出: 候选 85 条 → ../repro_candidates.json（rename 33 / cohesion 36 / colon 15 / iso3 1）
```

将复现输出的 JSON（忽略各命中条目的 `file` 文件名字段）与仓库自带的 `数据-改前检测.json`、`数据-改后复测.json` 逐字段比对：

```text
before exact_match_excluding_filename: True
after exact_match_excluding_filename: True
```

所有数值指标、命中位置与摘要文本 **100% 完全一致**。

随后测试对比报告生成脚本 `report.py`（分别测试 Markdown 与单文件 HTML）：

```bash
python3 scripts/report.py examples/agent-memory-case/00-原稿.md examples/agent-memory-case/02-改后全文.md \
  ../repro_before.json ../repro_after.json --semantic examples/agent-memory-case/数据-语义判读.json \
  --format md --out ../repro_report.md
# rc=0, elapsed=0.058s, size=20882B
# 输出: 报告 → ../repro_report.md（改前 2620 字 / 改后 2614 字，变化 -6）

python3 scripts/report.py examples/agent-memory-case/00-原稿.md examples/agent-memory-case/02-改后全文.md \
  ../repro_before.json ../repro_after.json --semantic examples/agent-memory-case/数据-语义判读.json \
  --format html --out ../repro_report.html
# rc=0, elapsed=0.047s, size=26528B
```

**发现的脚本小缺陷**：检查 `repro_report.md` 与 `repro_report.html` 发现，顶部对比表中**所有**指标行的「变化」列均显示为 `→`（`<span class="flat">→</span>`），即便 `不是A而是B 对举` 已从 `0.763` 降至 `0.0`、`密集并列` 从 `3.817` 降至 `1.53`。排查 `scripts/report.py` 源码发现：`METRIC_ROWS` 与 `STRUCT_ROWS` 传入的方向参数为中文字符串（`"低"`、`"越高越参差"`、`"越低越好"` 等），而 `arrow(before, after, better="low")` 函数仅判断英文 `"low"` / `"high"`，导致全部落入 `else: cls, mark = "flat", "→"` 分支。此外，`detect.py` 文本报告中 `过长前置定语` 参考值存在 `人类≈≈0.1/千字` 的双约号拼写笔误。

### 3.2 语料对照与翻译腔重算脚本验证

构造含 2 篇 AI 样本与 2 篇人类样本的对照目录 `../corpus_test/`，测试其余 3 个脚本：

```bash
python3 scripts/compare-human-ai.py --human ../corpus_test/human --ai ../corpus_test/ai
# rc=0，正常输出 17 条规则的 人类/AI 频率、倍率、稳定性与判读

python3 scripts/check-structure.py --human ../corpus_test/human --ai ../corpus_test/ai
# rc=0，正常输出 连续两句/三句同构、段首零主语评论与比喻起段对比

python3 scripts/check-translationese.py ../corpus_test/ai
# rc=0，正常输出 25 项译文/基准句式的每千字频率与覆盖率
```

注：原研究使用的 520 万汉字对照语料因版权未入库，仓库已明确说明第三方只能用自有语料重算，无法直接核验原始语料统计表。

### 3.3 `detect.py` 边界用例测试

```bash
python3 scripts/detect.py ../edge_cases/short.md --json     # 7字 -> rc=1, "汉字过少（<500），检测无意义"
python3 scripts/detect.py ../edge_cases/english.md --json   # 纯英文 -> rc=1, "汉字过少（<500），检测无意义"
python3 scripts/detect.py ../edge_cases/clean_zh.md --json  # <500字 -> rc=1, "汉字过少（<500），检测无意义"
python3 scripts/detect.py ../edge_cases/clean_zh_long.md    # 528汉字纯人类口语日常文 -> rc=0
```

在 `clean_zh_long.md`（约 0.05 万汉字、5 段）上：`A/B/X` 命中全部为 `0`，`F` 指纹 `破折号/分号/引号` 全部为 `0.0/千字`；但因文本较短且词重复少，`mtld粗估=2400`（远高于人类参考值 `≈143`），可见短篇样本下 `mtld粗估` 仅适合同一篇文稿改前改后纵向对照。

---

## 4. 前沿 LLM CLI 端到端两阶段工作流实测

### 4.1 构造含对照陷阱的测试初稿（`draft.md`）

在隔离目录 `live_skill_test/` 编写一篇 1,254 字符（1,069 汉字、11 段、3 个标题）的技术复盘草稿 `draft.md`，故意埋入：
- **A 级**：翻案腔 4 处、提示语冒号 3 处、起手式 2 处、`当…时` 从句 2 处、前置话题壳 2 处、行首连接词 1 处（另含行内 `然而`/`换言之`）；
- **B 级**：顿号并列 ≥3 2 处、长前置定语 2 处（脚本另在第 13 行误报 1 处）；
- **F 级指纹**：破折号 4 处（`3.742/千字`）；
- **语义层设计**：第 13 行用 5 个不同名词指代同一套缓存（`本地缓存系统`/`内存加速层`/`存储基础设施`/`数据组件`/`模块`），以及多段顺滑衔接；
- **保护与已否决陷阱（X 级与人审区）**：`## 第一、` / `## 第二、` 序数词小标题、X 级「这意味着」、第 23 行设问句、比喻「银弹」，以及具体数字和专有名词（`2025 年 11 月`、`180 毫秒`、`42 毫秒`、`1.8 亿条`、`Redis Cluster`、`RocksDB`）。

记录原稿校验和：
```text
bd21b066151b1e04387761a5617ff601a00f9b760302ff4f230e61bf2b848855  draft.md
```

### 4.2 自愈事件：Claude Code CLI 余额不足切换至 Codex CLI

首次尝试使用 `claude -p` 触发第一阶段时返回鉴权/余额错误：
```bash
claude -p "请使用项目中的 lieflat-less-ai-tone skill..." --output-format json --permission-mode bypassPermissions
# rc=1, elapsed=1.93s
# 输出: "is_error":true, "api_error_status":403, "result":"Failed to authenticate. API Error: 403 Insufficient account balance"
```
按预案执行有界自愈：将 Skill 目录同步至 `.agents/skills/lieflat-less-ai-tone/`，改用本地另一个前沿模型 CLI `codex exec`（及 `codex exec resume`）完成两阶段实测。

### 4.3 第一阶段（只检测不出改稿，等待用户确认）

```bash
codex exec --skip-git-repo-check --approve-for-me --json -o ../codex_stage1_last.md \
  "请使用项目中的 lieflat-less-ai-tone skill（位于 .agents/skills/lieflat-less-ai-tone/SKILL.md）处理当前目录下的 draft.md。"
# rc=0, elapsed=244.56s, thread_id=01a23416-609b-7b71-8e71-6343def49f29
```

第一阶段实测表现：
1. **严格守住两阶段闸门**：`shasum -a 256 draft.md` 仍为 `bd21b066151b1e04387761a5617ff601a00f9b760302ff4f230e61bf2b848855`，原稿未被任何改动，工作区也未提前生成改后全文。
2. **完整执行脚本与语义层判读**：Agent 自动运行 `detect.py --json` 与 `detect.py --candidates`，逐条判读全部 25 条语义候选并落盘至 `draft-检测/candidates_labeled.json`，最终交付 `draft-检测/改前报告.md`（12,107 字节）。
3. **精准抓出误报与深层语义问题**：
   - 准确识别第 13 行正则把「这个内存加速层逐渐变成了全链路最脆弱的环节」误判为长前置定语（`误报`）；
   - 准确抓出第 13 行同一缓存对象的 5 种实义换称（`3组及以上`、`actual_links=4`）；
   - 人工补查出第 15 行行内「然而，」与第 25 行行内「换言之，」；
   - 显式标注保留 X 级「这意味着」、序数词小标题「第一、」「第二、」、第 23 行设问句及「银弹」比喻；
   - 甚至主动发现第 21 行原文「三类轻量数据」后列举了 4 个名词（路由映射、租户配额、黑白名单、临时熔断标记），提示作者核实而非擅自篡改数字。

### 4.4 第二阶段（确认“按建议改” → 最小改写、复测与对比交付）

沿用同一 `thread_id` 发送确认指令：

```bash
codex exec resume --skip-git-repo-check -c 'approval_policy="never"' -c 'sandbox_mode="workspace-write"' \
  --json -o ../codex_stage2_last.md 01a23416-609b-7b71-8e71-6343def49f29 "按建议改"
# rc=0, elapsed=241.29s
```

Agent 先将原稿备份至 `draft-检测/改前原稿.md`，随后局部改写 `draft.md`（3,576B → 3,357B；1,254 字符 → 1,181 字符；1,069 汉字 → 1,007 汉字），运行 `detect.py --json` 与 `--candidates` 复测，调用 `report.py` 并整理交付 `draft-检测/前后对比报告.md`（11,610 字节）。

独立复测 `draft-检测/改前原稿.md` vs 改后 `draft.md` 的结果如下：

| 指标 | 改前命中 / 值 | 改后命中 / 值 | 变化说明 |
|---|---:|---:|---|
| 翻案腔 (A) | 4 处 (3.742/千字) | 0 处 (0.0/千字) | 全部转为正面直陈 |
| 提示语冒号 (A) | 3 处 (2.806/千字) | 0 处 (0.0/千字) | 删去提示语保留判断 |
| 起手式 (A) | 2 处 (1.871/千字) | 0 处 (0.0/千字) | 删去「说白了」「先说结论」 |
| 当…时从句 (A) | 2 处 (1.871/千字) | 0 处 (0.0/千字) | 压缩壳子保留时间条件 |
| 前置话题壳 (A) | 2 处 (1.871/千字) | 0 处 (0.0/千字) | 对象直接提至主语位 |
| 句首连接词 (A) | 1 处 (0.935/千字) | 0 处 (0.0/千字) | 另删去行内「然而」「换言之」 |
| 顿号并列≥3 (B) | 2 处 (1.871/千字) | 1 处 (0.993/千字) | 保留第 21 行 4 项配置名清单 |
| 过长前置定语 (B) | 3 处 (2.806/千字) | 0 处 (0.0/千字) | 2 处真阳性拆句，1 处误报随称呼统一消失 |
| 破折号 (F) | 4 处 (3.742/千字) | 0 处 (0.0/千字) | 转为句号断句并保留原逻辑词 |
| 「这意味着」复述 (X) | 1 处 (0.935/千字) | 1 处 (0.993/千字) | 严格保留未误删 |
| 同义重命名（第 13 行） | 4 次换称 / 5 个名称 | 0 次换称 | 统一为「本地缓存系统」→「这套缓存」/「缓存」 |
| 句长 CV / 两句同构粗筛 | 0.386 / 27.27 | 0.302 / 72.73 | 破折号断为短句后，粗筛同构升高（经语义复核均非同构三连） |

最小改动与信息守恒独立校验：
- `difflib.SequenceMatcher` 字符级相似度：**0.8682**，字符保留率 **94.2%**（1,254 → 1,181 字符）。
- 所有保护项全部通过程序校验（`True`）：`## 第一、`、`## 第二、` 序数词小标题、X 级「这意味着」、第 23 行设问句、比喻「银弹」，以及全部事实数据与专有名词（`2025 年 11 月`、`180 毫秒`、`42 毫秒`、`1.8 亿条`、`Redis Cluster`、`RocksDB`）无一丢失。

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261202-080537-133054251135-081853/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 为中文写作者与 AI 编程/写作助手提供基于两轮对照实测指标的“先检测出报告、确认后再最小改写并复测对比”的去 AI 味 Agent Skill 及零依赖 Python 检测工具链。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在 macOS 本地完成仓库克隆、全部 5 个纯标准库 Python 脚本复测及前沿 LLM CLI 两阶段端到端实测。官方案例的改前/改后检测 JSON 指标 100% 复现（单次脚本耗时约 0.04s–0.06s）；在 codex CLI 实测中，第一阶段严格守住停止闸门（原稿 SHA-256 零改动，判读 25 条语义候选并纠出 1 处正则误报），用户回复“按建议改”后第二阶段将目标 A+B+F 命中从 23 处降至 1 处（字符相似度 0.8682），同时 100% 保留了 X 级“这意味着”、序数词小标题、设问句与全部技术数字。主要不足在于 report.py 对比表方向箭头存在中英文参数不匹配 Bug 导致全显示为 →，且项目采用 CC BY-NC 4.0 许可、原始 520 万字语料因版权未入库。

### 实测亮点
- 5 个 Python 脚本纯标准库零依赖，在 Python 3.9.6 上运行耗时仅 0.04s–0.06s，官方案例（agent-memory-case）改前与改后检测数值 100% 完全复现
- 两阶段停止闸门与最小改动原则在前沿 LLM CLI 实测中严格生效：第一阶段原稿零修改并主动识别出正则误报与“三类数据列四项”的原文矛盾；第二阶段回复“按建议改”后目标 A+B+F 命中由 23 处降至 1 处，字符级 SequenceMatcher 相似度达 0.8682
- 防过度改写机制有效：X 级已否决特征（「这意味着」、序数词小标题）、设问句、「银弹」比喻及全部实验数字与专有名词在改写后 100% 保留

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| 仓库克隆耗时与体积 | 公开 GitHub Skill 仓库 | 2.424s 完成克隆，总大小 8.1M（commit fe77df0，24 个非 git 文件） | 含两张约 1.5MB 宣传图与完整案例目录 |
| scripts/detect.py 官方案例复现 | 可复现单篇检测与语义候选抽取 | 耗时 0.044s–0.061s，忽略文件名后改前/改后 JSON 与仓库存档 100% 一致；抽取 85 条语义候选 | 对比 examples/agent-memory-case/数据-改前检测.json 与 数据-改后复测.json |
| scripts/report.py 报告生成 | 生成 Markdown 与单文件 HTML 前后对比报告 | Markdown 0.058s (20,882B)、HTML 0.047s (26,528B)，退出码均为 0 | 实测发现对比表箭头全显示为 → 的参数名 Bug |
| 端到端第一阶段（仅检测不出改稿） | 先出指标/例句/改法报告，等待用户确认 | codex CLI 耗时 244.56s，原稿 SHA-256 完全未变，判读 25 条语义候选并生成 12,107B 改前报告 | 首次尝试 claude CLI 因账户余额 403 错误自愈切换至 codex CLI |
| 端到端第二阶段（按建议改 + 复测） | 最小改动清理 AI 味，保留原风格与已否决特征 | codex CLI 耗时 241.29s；目标 A+B+F 命中从 23 处降至 1 处，SequenceMatcher 相似度 0.8682，X 级与事实数据 100% 保留 | 1,254 字符 -> 1,181 字符（1,069 汉字 -> 1,007 汉字） |

### 自愈修复记录
- 本地 claude CLI 执行第一阶段时返回 API Error: 403 Insufficient account balance（exit code 1）: 按测试预案将 Skill 复制到隔离目录的 .agents/skills/lieflat-less-ai-tone/，改用本地 codex CLI（codex exec 与 codex exec resume）完成两阶段端到端实测 -> 成功完成第一阶段检测闸门验证与第二阶段确认改写及复测对比（两个阶段均 exit code 0）

### 上手提醒 / 踩坑点
- scripts/report.py 存在代码 Bug：METRIC_ROWS 与 STRUCT_ROWS 传入的方向字符串为中文（「低」「越高越参差」「越低越好」），而 arrow() 只判断英文 "low"/"high"，导致生成的 Markdown/HTML 对比表中所有指标变化列都显示为平箭头 →
- scripts/detect.py 硬性要求文本至少包含 500 个汉字（短文段或纯英文文本会直接报错退出码 1）；此外“过长前置定语”正则可能跨过谓语产生误报（实测第 13 行命中），且把破折号拆为短句后“两句/三句同构”粗筛计数可能上升（27.27 -> 72.73/百段），需依赖语义层复核
- 授权协议为 CC BY-NC 4.0，仅允许非商业使用，商业写作、客户交付或产品集成需前往 lieflat.work 购买授权；520 万字原始对照语料因版权未入库，第三方只能用自有语料运行 compare-human-ai.py 等脚本重算

### 拟引用推文草稿
> 常写中文怕 AI 味太重的推荐装这个 Skill：零依赖脚本不到 0.1 秒出体检报告，确认后才动笔，实测把套话从 23 处压到 1 处还不丢原风格。注意得满 500 汉字才给测，对比表箭头有 Bug 全显示 →，且仅限非商用。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/14
