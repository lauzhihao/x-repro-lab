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
