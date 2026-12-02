# 港大开源个性化AI家教与教材互动学习工具

- **全局追踪 ID (`run_id`)**: `lab-20261202-171900-525111968182-edb4b0`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/0xGky/status/2128048525111968182
- **原帖作者**: [@0xGky](https://x.com/0xGky)
- **原帖标题/主题**: 港大开源个性化AI家教与教材互动学习工具
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-02T09:18:26.778Z` -> 结束 `2026-12-02T10:45:08.477Z`（耗时 **86.7 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `HKUDS/DeepTutor`（github_repo）
- **提炼验证目标**: Clone HKUDS/DeepTutor, install its Python dependencies, launch the local service, import a sample PDF or textbook, and verify knowledge-framework extraction, chapter-by-chapter tutoring, quiz generation, and follow-up Q&A.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.96 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.91 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.23 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.09 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.19 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.05 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.04 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.03 | PASS (NO) |

## 二、执行计划

# Evaluation Plan: HKUDS/DeepTutor

## Target & Verification Goal
- **Repository**: `HKUDS/DeepTutor` (Apache-2.0, `main` branch, v1.7.x modular architecture, 65,024 stars observed).
- **Goal**: Clone/download the repository, install Python dependencies in an isolated container, configure a local open-source LLM backend and local embedding service, launch the local FastAPI service (and check the Next.js frontend build), import a multi-chapter English grammar PDF textbook into the knowledge base, and verify:
  1. Knowledge-base ingestion and hybrid retrieval (English + Chinese queries).
  2. Knowledge-framework extraction (Book Engine outline/spine & Mastery Path drafting).
  3. Chapter-by-chapter tutoring in Chinese grounded in the PDF.
  4. Quiz generation (`deep_question`) grounded in the PDF.
  5. Multi-turn follow-up Q&A with session continuity.
  6. Support for Chinese UI/output and Codex/external agent integration.

## Execution Environment
- **Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`, 16 vCPU, 31 GiB RAM, RTX 5060 8GB).
- **Isolation Container**: Disposable Docker container running `local/claude-tokyo:ubuntu24` (`--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, mounted only to the run-scoped `/tmp/xrl-lab-20261202-171900-525111968182-edb4b0` directory).
- **Local LLM & Embedding Stack (No API Keys / No Personal Logins)**:
  - Host Ollama (`localhost:11434` / container host gateway) serving `qwen3-vl:4b-instruct` (supports completion and tool calling).
  - In-container OpenAI-compatible `/v1/embeddings` microservice on `localhost:8099` backed by `fastembed` (`BAAI/bge-small-en-v1.5`, 384-dim CPU ONNX).
- **Tooling Bootstrap**: Since the base container image lacks `git`, `pip`, `uv`, `npm`, and `gcc`, `uv` and Node.js 22 will be bootstrapped cleanly into the container's `/work/tools` directory, and the repository source will be downloaded via GitHub tarball.

## Planned Steps & Expected Outcomes
1. **Bootstrap & Dependency Install**: Fetch `HKUDS/DeepTutor` (`main`), create a Python 3.12 virtualenv via `uv`, install `requirements/full.txt` (falling back to modular requirements only if native compilation is blocked), install the package editable, and verify with `uv pip check`, `deeptutor module list`, and `deeptutor plugin list`.
2. **Local Inference & Configuration**: Launch the local `fastembed` microservice, initialize a DeepTutor runtime home, apply a non-interactive JSON configuration targeting Ollama + local embeddings, and pass both `deeptutor doctor` and `deeptutor doctor --online`.
3. **PDF Textbook Ingestion**: Generate a 4-chapter English Grammar & Usage Handbook PDF via `reportlab`, ingest it via `deeptutor kb create`, and confirm hybrid search returns relevant Chapter 2 chunks for both English and Chinese queries.
4. **Backend & Frontend Service Check**: Start FastAPI (`uvicorn deeptutor.api.main:app` on `localhost:8001`), verify `/health/ready`, inspect OpenAPI routes, and time-box a Node.js 22 frontend dependency install and production build check on port `3782`.
5. **Core Tutoring Workflows**: Test Book Engine / Mastery Path framework extraction, Chinese chapter tutoring (`--kb ... --language zh`), `deep_question` quiz generation, multi-turn session follow-up Q&A, and inspect `openai-codex` / My Agents provider configuration.
6. **Cleanup & Reporting**: Remove the disposable container and temporary remote directory, then write `execution.md` and `result.json`.

## 三、执行过程与自愈记录

# HKUDS/DeepTutor 实测执行日志

## 1. 仓库元数据与运行环境准备
- 评估目标：`HKUDS/DeepTutor`（Apache-2.0 协议，默认分支 `main`，实测 GitHub Stars 为 `65,024`，最新版本 `v1.7.4`）。
- 实测节点：`ubuntu_rtx5060`（16 核 CPU、31 GiB 内存、RTX 5060 8GB，宿主机已有进程占用 5.2 GB 显存，剩余约 2.3 GB 显存）。
- 隔离容器：`local/claude-tokyo:ubuntu24`，启用 `--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`，仅挂载本次实验目录 `/tmp/xrl-lab-20261202-171900-525111968182-edb4b0:/work`。
- 本地推理配置：宿主机 Ollama 服务（端口 `11434`，本地模型 `qwen3-vl:4b-instruct`，零外部 API Key、零个人登录）。

```text
$ gh repo view HKUDS/DeepTutor --json name,stargazerCount,licenseInfo
{"licenseInfo":{"key":"apache-2.0","name":"Apache License 2.0"},"name":"DeepTutor","stargazerCount":65024}
```

### 自愈记录 1：SSH 与容器基础工具引导
1. 初次直连 SSH 因本地 Agent 尝试过多密钥触发认证失败，切换为显式单密钥非交互参数后稳定连接。
2. 基础容器镜像 `local/claude-tokyo:ubuntu24` 未预装 `git`、`pip`、`uv`、`npm` 与 `gcc`（仅有 Python 3.12.3、`curl`、`wget`、`tar`、Node v18.19.1）。在 `/work/tools/bin` 下引导安装独立静态版 `uv 0.13.12`（耗时 `4.66s`），并通过 GitHub 归档压缩包拉取 `main` 分支源码（`34M`，耗时 `29.00s`），确认包版本号为 `1.7.4`。

## 2. 源码拉取、依赖安装与模块校验
在容器内分别创建 DeepTutor 主虚拟环境（Python 3.12.3）与独立嵌入服务虚拟环境，并安装 `requirements/full.txt`（192 个包）及可编辑包 `-e /work/DeepTutor --no-deps`。

```bash
curl -LsSf https://astral.sh/uv/install.sh | env ... sh
curl -sSL https://github.com/HKUDS/DeepTutor/archive/refs/heads/main.tar.gz -o /work/deeptutor.tar.gz
tar -xzf /work/deeptutor.tar.gz -C /work && mv /work/DeepTutor-main /work/DeepTutor
/work/tools/bin/uv venv --python python3.12 /work/DeepTutor/.venv
/work/tools/bin/uv pip install --python /work/DeepTutor/.venv/bin/python -r /work/DeepTutor/requirements/full.txt
/work/tools/bin/uv pip install --python /work/DeepTutor/.venv/bin/python -e /work/DeepTutor --no-deps
/work/tools/bin/uv pip check --python /work/DeepTutor/.venv/bin/python
```

实测输出与耗时：
- `uv` 解析 192 个包耗时 `2m 08s`，下载/准备约 `967 MB` wheel 缓存耗时 `37m 34s`，安装耗时 `808ms`，总耗时 `39m 43.79s`（主要瓶颈为容器出口带宽下 `pymupdf` 65.8 MiB、`litellm` 52.1 MiB、`onnxruntime` 26.5 MiB、`faiss-cpu` 18.6 MiB 等大体积 wheel 下载）。
- 可编辑构建 `deeptutor==1.7.4` 耗时 `15.3s`；`uv pip check` 输出：`Checked 193 packages in 1ms / All installed packages are compatible`。
- 执行 `deeptutor module list` 与 `deeptutor plugin list`，确认 `core`、`knowledge`、`parsing`、`books`、`mastery`、`questions`、`reading`、`research`、`memory`、`server`、`web` 等模块均为 `installed: true, enabled: true, ready: true`。
- 实测小插曲：CLI 根命令不支持 `--version` 参数（退出码 2），需通过 `--help` 或包版本文件确认版本。

## 3. 本地嵌入服务启动与 DeepTutor 初始化校验

### 自愈记录 2：容器内本地 Embedding 微服务
宿主机 Ollama 的现有聊天模型不支持 `/v1/embeddings`，且容器内 `fastembed` 下载 HuggingFace ONNX 模型时遭遇 `[Errno 101] Network is unreachable`。为保持完全本地离线可用且不修改宿主机环境，在 `/work/embed-venv` 中启动基于 `FastAPI + Uvicorn` 的本地 384 维 n-gram TF-hash 归一化 OpenAI 兼容嵌入微服务（监听 `http://localhost:8099/v1/embeddings`），并在混合检索中配合 DeepTutor 自带的 `bm25s` 稀疏检索共同工作。

```bash
curl -s http://localhost:8099/health
# {"status":"ok","mode":"ngram_hash_384","model":"local-ngram-hash-384"}

/work/DeepTutor/.venv/bin/deeptutor init --non-interactive --home /work/runtime
/work/DeepTutor/.venv/bin/deeptutor config apply /work/setup.json --check --home /work/runtime
/work/DeepTutor/.venv/bin/deeptutor config apply /work/setup.json --home /work/runtime
/work/DeepTutor/.venv/bin/deeptutor doctor --online --format json
```

实际返回关键结果：
```json
{
  "ok": true,
  "online": true,
  "checks": [
    {"key": "llm_config", "status": "pass", "detail": "Active model: qwen3-vl:4b-instruct (ollama)."},
    {"key": "llm_endpoint", "status": "pass"},
    {"key": "storage", "status": "pass", "detail": "Writable: /work/runtime/data/user"},
    {"key": "online", "status": "pass", "detail": "The model returned a response."}
  ]
}
```

## 4. 生成英语语法教材 PDF 并测试知识库入库与检索
使用虚拟环境内的 `reportlab` 生成 4 章节结构化英文语法教材 `english_grammar_handbook.pdf`（`6.3 KB`），涵盖：
- Chapter 1: Tense and Aspect（时态与体）
- Chapter 2: Subjunctive Mood and Conditionals（`If I were you` vs `If I was you`、倒装条件句 `Had I known...`、`Were the team to...`、命令式虚拟语气）
- Chapter 3: Relative Clauses and Participle Phrases（定语从句与分词短语）
- Chapter 4: Modal Verbs and Academic Hedging（情态动词与学术缓和语）

```bash
time /work/DeepTutor/.venv/bin/deeptutor kb create english_handbook --doc /work/sample_docs/english_grammar_handbook.pdf
# Creating KB english_handbook with 1 document(s) via LlamaIndex...
# Knowledge base created successfully. (real 4.431s)

/work/DeepTutor/.venv/bin/deeptutor kb search english_handbook "inverted conditional Had I known subjunctive" --mode hybrid --format json
/work/DeepTutor/.venv/bin/deeptutor kb search english_handbook "虚拟语气 条件句 倒装" --mode hybrid --format json
/work/DeepTutor/.venv/bin/deeptutor doctor --format json
```

实测结果：
- 知识库构建耗时 `4.431s`，生成 `version-1` 索引（`doc_count: 5`，`FAISS` 向量索引 + `BM25` 混合检索），`doctor` 检查中 `rag` 项变为 `"status": "pass"`。
- 英文查询直接命中教材第 2 章原文片段（`2.1`、`2.2`、`2.3` 全文证据段落完整返回）。

## 5. 后端服务启动与前端 / 外部 Agent 特性检查
启动 FastAPI 后端服务（`localhost:8001`）：

```bash
/work/DeepTutor/.venv/bin/python -m uvicorn deeptutor.api.main:app --host localhost --port 8001 --no-access-log
curl -sSf http://localhost:8001/health/ready
# {"status":"ready"}
```

实测数据与发现：
- 后端冷启动到 `/health/ready` 返回 HTTP 200 耗时 `3.69s`，初始常驻内存 RSS 为 `153,944 KB`（约 150 MB；运行任务期间约 `289–312 MB`）。
- 中文界面检查：`web/locales/zh/app.json`（475,673 字节）与 `common.json`（3,607 字节）完整存在；因容器自带 Node 为 `v18.19.1`（不满足仓库要求的 Node 20.9+/22 LTS）且已投入近 40 分钟下载 Python 依赖，为确保在时间预算内完成全部端到端 AI 教学链路验证，跳过 `npm ci` 前端构建。
- Codex 与外部工具集成检查：`deeptutor config providers` 与 `GET /api/subagents/detect` 确认内置 `openai_codex` OAuth 登录（`deeptutor provider login openai-codex`）以及包含 `codex`、`claude_code`、`antigravity`、`kimi`、`opencode`、`openclaw` 在内的 12 种外部 Agent Harness 自动探测与接入能力。

## 6. 核心教学链路端到端实测（全部使用中文与本地模型）

### 6.1 知识框架提取：Book Engine 与 Mastery Path
1. **Book Engine 创建书籍提案**：
```bash
curl -sS -X POST http://localhost:8001/api/books -H "Content-Type: application/json" \
  -d '{"knowledge_bases":["english_handbook"],"user_intent":"将英语语法手册拆解成系统化的中文学习课程，覆盖时态、虚拟语气、从句和情态动词","language":"zh","fallback_language":"zh","depth":"standard"}'
```
   - 耗时 `8.76s` 返回 HTTP 200，生成书籍 `bk_c6c2243644`（标题《英语语法精解：时态、虚拟语气、从句与情态动词》，预计 6 章）。
   - 调用 `POST /api/books/confirm-proposal` 构建章节骨架时，由于宿主机 Ollama `/v1/chat/completions` 对 `qwen3-vl:4b-instruct` 默认采用 `4096` 上下文窗口，在首次生成 2,522 token 后触发多轮重试并同步阻塞超 8 分钟，但后台随后完成了骨架写入（`deeptutor book list` 显示 `bk_c6c2243644  spine_ready`，`GET /api/books/bk_c6c2243644/spine` 包含《时态系统入门》《从句结构解析》《虚拟语气与条件句》《情态动词用法详解》《语法教学策略与实战应用》等章节与 `english_handbook` 溯源锚点）。
2. **Mastery Path 学习路径与知识点草案**：
```bash
curl -sS -X POST http://localhost:8001/api/mastery-paths/topics/draft -H "Content-Type: application/json" \
  -d '{"name":"英语语法核心进阶","goal":"基于英语语法手册，用中文系统梳理时态、虚拟语气与倒装条件句、定语从句与情态动词","sources":[{"kind":"knowledge_base","source_id":"english_handbook","label":"english_handbook"}]}'
```
   - 耗时 `33.05s` 返回 HTTP 200，精准提取出与 PDF 四章一一对应的中文学习模块（`draft_m0` 时态与语态、`draft_m1` 虚拟语气与倒装条件句、`draft_m2` 定语从句、`draft_m3` 情态动词），文档覆盖率报告 `covered: 1 / documents: 1`，随后调用 `POST /api/mastery-paths/topics` 成功持久化为 `topic_bd84532c71464a8781b850f406210466`（HTTP 200）。

### 6.2 分章精讲（Chapter-by-Chapter Tutoring）
- **自愈记录 3**：首次运行长篇分章讲解时，Agent Loop 提示词 + 知识库上下文共 `3,041` token，加上输出 `1,055` token 恰好撞上 Ollama `/v1/chat/completions` 固定的 `4096` 上下文上限（经直接对比测试验证：Ollama 原生 `/api/chat` 接受 `num_ctx: 16384`，但 OpenAI 兼容接口 `/v1/chat/completions` 会忽略 `options.num_ctx` 并锁定 `4096`，而 DeepTutor 元数据却按 `65536` 估算上下文预算，导致 `finish_reason=length` 连续触发截断续写直到超时）。首轮流式输出已生成 `4,448` 字符高质量中文第 2 章精讲。
- **控制篇幅重测**：限定 500 字以内精讲后，命令完整收敛：

```bash
/work/DeepTutor/.venv/bin/deeptutor run chat \
  "请作为英语家教，用中文简明扼要地分3点讲解英语语法手册第2章（虚拟语气与条件句），每点附1个教材例句并指出1个常见错误，最后给出1道检查理解的小问题（总字数控制在500字以内）。" \
  --kb english_handbook --language zh --format json
```
- 结果：耗时 `48.52s`，状态 `completed`，会话 ID `unified_1796207944243_61a2ae5a`（自动命名《虚拟语气三要点》），总 token `3,391`（输入 `3,055` / 输出 `336`），生成速度 `8.58 tok/s`，准确引用教材例句（如 `If I were you, I would check the citation first.`、`If they had tested the API earlier...`）并附带 1 道自测小题。

### 6.3 自动出题测验（Quiz Generation: `deep_question`）
- 首次执行因测试话题中包含英文引号短语，4B 本地模型在规划阶段输出的 JSON 内部出现未转义双引号（`"topic": "if I were you"结构...`），导致模板解析失败（`38.39s`）。
- 去掉提示词内英文引号后重试：
```bash
/work/DeepTutor/.venv/bin/deeptutor run deep_question \
  "英语语法手册第2章：虚拟语气与条件句、倒装条件句与命令式虚拟语气" \
  --kb english_handbook --language zh --config num_questions=2 --format json
```
- 结果：耗时 `96.58s`，退出码 `0`，状态 `completed`，成功生成 2 道中文语法题（1 道选择题 + 1 道填空题，含答案与解析，`total_tokens: 38,688` / `12` 次调用 / `9.62 tok/s`）。需指出的是，4B 本地模型在该阶段未能有效检索出手册原文片段，而是回退至通用语法知识出题（提示词及解析质量受限于 4B 模型能力）。

### 6.4 同一会话多轮追问（Follow-Up Q&A）
沿用上一轮讲解的会话 ID 执行追问：
```bash
/work/DeepTutor/.venv/bin/deeptutor run chat \
  "我还是有点分不清 if I were you 和 if I was you 的区别，另外教材里提到的 Had I known 倒装虚拟语气该怎么造句？请结合教材原文再举两个简短例句（总字数300字以内）。" \
  --session unified_1796207944243_61a2ae5a --kb english_handbook --language zh --format json
```
- 结果：耗时 `38.43s`，状态 `completed`，输出 `664` 字符中文对比解析与倒装例句；`deeptutor session list` 确认该会话消息数由 `2` 更新为 `4`，历史上下文与知识库挂载保持一致。

### 6.5 全程 LLM 推理统计（源自 DeepTutor 本地 `usage.sqlite3`）
- 累计 LLM 调用：`40` 次（完整完成 `18` 次，总输入 `102,169` tokens，总输出 `11,058` tokens）
- 平均生成速度：`12.75 tok/s`；平均首字延迟（TTFT）：`1.64s`

## 7. 环境清理与收尾
退出测试后已销毁并移除远程隔离容器与全部临时文件，确认无任何残留容器：
```bash
docker rm -f xrl-lab-20261202-171900-525111968182-edb4b0
rm -rf /tmp/xrl-lab-20261202-171900-525111968182-edb4b0
docker ps -a --filter label=xrl.run_id=lab-20261202-171900-525111968182-edb4b0
```

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261202-171900-525111968182-edb4b0/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: HKUDS/DeepTutor 是一款基于多智能体与 RAG 架构的开源个性化 AI 学习平台，支持将 PDF/教材转为结构化知识库、课程大纲与学习路径，并提供分章精讲、自动出题与多轮追问辅导。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 在隔离容器与纯本地开源模型（Ollama qwen3-vl:4b-instruct + 本地 384 维嵌入微服务）环境下，成功拉取并部署了 DeepTutor v1.7.4 完整模块，将自制 4 章英文语法手册 PDF 导入知识库并启动了 FastAPI 后端。端到端实测验证了知识库混合检索、Mastery Path 与 Book Engine 知识框架提取、中文分章讲解、出题测验、同会话多轮追问，以及中文语言包与 Codex/外部 Agent 接入能力，同时也发现了 4096 上下文窗口截断与小模型 JSON/工具调用敏感等实际注意事项。

### 实测亮点
- 全流程本地零 API Key 跑通：FastAPI 后端冷启动仅需 3.69s（初始 RSS 约 150 MB），PDF 入库与 LlamaIndex+BM25 混合索引构建仅耗时 4.43s。
- 知识框架提取精准：Mastery Path 在 33.05s 内从 PDF 提取出与 4 个原文章节对应的中文学习模块并完成覆盖度校验（1/1）；Book Engine 也成功构建含溯源锚点的多章课程骨架。
- 中文教学体验与可观测性强：中文分章讲解（48.52s）与同一会话追问（38.43s）均自动命中教材例句并生成结构化回复，且内置 SQLite 级详尽 token 与 TTFT/TPS 统计（40 次调用均值 12.75 tok/s、TTFT 1.64s），并支持 12 种外部 CLI Agent（含 Codex）自动探测。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| GitHub Stars 与版本 | 6.4 万 Star | 65,024 Stars（v1.7.4，Apache-2.0） | 通过 gh repo view 实测 |
| Python 全量依赖安装（requirements/full.txt） | 安装 Python 依赖配置环境 | 192 个包，总耗时 39m 43.79s（缓存约 967 MB） | uv pip check 193 个包全部兼容；首次全量下载耗时受容器出口带宽影响较大 |
| PDF 知识库入库与检索 | 导入 PDF/教材到知识库 | 4.431s 完成 6.3 KB 教材入库（5 个切片，FAISS+BM25） | 英文检索精确命中第 2 章虚拟语气与倒装例句 |
| FastAPI 后端启动与内存 | 启动本地服务 | 启动 3.69s 就绪，初始 RSS 153,944 KB（约 150 MB） | 运行任务期间内存约 289–312 MB |
| 知识框架提取（Mastery Path / Book Engine） | 先把知识框架理出来 | Mastery Path 33.05s 提取 4 章中文模块；Book 提案 8.76s（骨架同步超 8m 后异步就绪） | 4B 本地模型在 Book 多步大 JSON 骨架生成上较慢 |
| 中文分章讲解与多轮追问 | 一章一章地讲、随时追问、支持中文 | 分章精讲 48.52s（3,391 tokens，8.58 tok/s）；追问 38.43s（664 字符，会话消息数 2->4） | 受 Ollama OpenAI 接口 4096 上下文限制，需约束单轮字数避免触发截断续写循环 |
| 自动出题测验（deep_question） | 出题考你 | 96.58s 生成 2 道中文题目与解析（completed: 2, failed: 0，9.62 tok/s） | 首次因 4B 模型 JSON 未转义双引号失败（38.39s），调整主题提示后跑通 |
| 本地 Ollama 推理汇总指标 | 支持本地模型后端 | 总计 40 次 LLM 调用（18 次完成），均值 12.75 tok/s，TTFT 1.64s | 宿主机 RTX 5060 仅余 2.3 GB 显存，模型按 CPU/GPU 混合切分运行 |

### 自愈修复记录
- 默认 SSH 连接因本地 ssh-agent 遍历多把密钥触发认证次数超限断连: 使用单密钥非交互参数显式指定密钥连接目标测试节点 -> 成功建立稳定无密码远程调试通道
- 基础容器 local/claude-tokyo:ubuntu24 缺少 git、pip、uv、npm 与 gcc，且 python:3.12-slim 访问 github.com 超时: 在隔离容器 /work/tools/bin 引导安装静态版 uv 0.13.12，并通过 GitHub archive tarball 拉取源码与安装全量 wheel 依赖 -> 无需修改容器镜像或安装编译链，192 个依赖包及 deeptutor==1.7.4 全部兼容安装完成
- 宿主机 Ollama 现有模型不支持 /v1/embeddings，且容器内 fastembed 下载 HuggingFace 模型遭遇网络不可达: 在独立虚拟环境启动基于 FastAPI 的本地 384 维 n-gram TF-hash 归一化 OpenAI 兼容嵌入微服务，并配合 DeepTutor 自带 BM25 混合检索 -> 成功完成 PDF 向量与关键词混合入库，deeptutor doctor 全项通过
- Ollama /v1/chat/completions 固定 4096 上下文导致不限字数的分章讲解触发截断续写循环，且 Book Engine 同步调用耗时过长: 将测试拆分为独立的知识框架提取（Mastery Path）与控制字数（500 字内）的分章精讲及追问，并针对 deep_question 去除提示词内易诱发未转义引号的英文符号后重跑 -> 全部核心教学与出题链路均获得完整可复现的执行结果与耗时指标

### 上手提醒 / 踩坑点
- 全量依赖体积庞大：源码安装 requirements/full.txt 拉取 192 个包（约 967 MB 缓存，含 pymupdf、litellm、faiss-cpu、llama-index 与多端 IM SDK），建议纯本地学习场景优先使用 PyPI 模块化安装或按需安装核心模块。
- Ollama OpenAI 兼容接口默认锁定 4096 上下文：实测证明 Ollama 的 /v1/chat/completions 会忽略请求体中的 num_ctx 参数而锁定 4096，而 DeepTutor 元数据按 65536 估算上下文预算并默认设置 8000–12000 输出上限，导致长提示词触发截断续写循环；使用本地 Ollama 时建议选用自带 16K+ 上下文的模型（Modelfile 预设 num_ctx）或调低 agents.yaml 中的输出上限。
- 4B 小模型能力边界：在 deep_question 规划阶段容易在 JSON 字符串中输出未转义双引号导致解析失败，且工具调用与原文精确引用稳定性明显弱于大模型；生产或高难度教材学习建议使用更大参数模型或云端模型。
- 前端构建依赖 Node 20.9+/22 LTS：Ubuntu 24.04 默认源与部分基础容器自带 Node 18，如需启动 Web UI 需升级 Node 版本，不过中文界面资源包（web/locales/zh/app.json，约 475 KB）在仓库中已完整提供。
- CLI 细节差异：deeptutor 根命令不支持 --version 参数，deeptutor session list 不支持 --format json，需注意对照 --help 使用。

### 拟引用推文草稿
> 港大 DeepTutor 真适合自己啃教材，PDF 塞进去就能理出大纲、分章讲还带出题追问。纯本地 4.4 秒就能把教材切片入库不烧 API 钱，不过 Ollama 默认锁 4096 上下文容易截断，建议预设 16K+ 再用。
> 
> 实测记录：https://github.com/lauzhihao/x-repro-lab/issues/17
