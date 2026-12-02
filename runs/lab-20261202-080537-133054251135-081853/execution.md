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
