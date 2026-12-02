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
