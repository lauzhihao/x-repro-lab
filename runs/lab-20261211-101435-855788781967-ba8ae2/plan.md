# Evaluation Plan: `deusyu/translate-book`

## Target & Provenance
- **Repository**: `https://github.com/deusyu/translate-book` (`SKILL.md` Agent Skill for parallel whole-book translation)
- **Claimed Features**: Input conversion (EPUB/PDF/DOCX/Markdown via Calibre `ebook-convert` + Pandoc), chunking with `manifest.json` SHA-256 tracking, 8-way parallel subagent translation with glossary & neighbor context, cross-batch meta-merging, resumable/selective re-translation (`run_state.py`), shell-safe file-based CLI inputs, and multi-format output (`book.html`, `book_bilingual.html`, `book.docx`, `book.epub`, `book.pdf`).

## Execution Architecture
- **Deterministic Runtime (`ubuntu_rtx5060`)**: Disposable Docker container `xrl-lab-20261211-101435-855788781967-ba8ae2` running `local/claude-tokyo:ubuntu24` (`--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`) mounted at `/work`. Hosts `translate-book`, portable Pandoc, and portable Calibre (`ebook-convert`). No AI credentials, sessions, or keys ever enter the remote host/container.
- **Parallel AI Translation (Local macOS)**: Chunks are synced to local workspace `/tmp/xrl-lab-20261211-101435-855788781967-ba8ae2/work/sleepy-hollow_temp` and translated locally via parallel batches of 8 concurrent `invoke_subagent` workers, then synced back to the container for deterministic `run_state`, `merge_meta`, and `merge_and_build` execution.

## Test Phases
1. **Environment Bootstrap & Unit Tests**: Install portable Pandoc 3.14 & Calibre 9.20.0 in `/work/.local`, fetch `deusyu/translate-book`, run `compileall` and `unittest discover`.
2. **Full End-to-End Pipeline (`sleepy-hollow.epub` Smoke Baseline)**:
   - Run `convert.py` with `bilingual: true`, `target_lang: "zh"`.
   - Build initial `glossary.json` (v2) and run `glossary.py count-frequencies` + `run_state.py plan`.
   - Translate all chunks in batches of 8 parallel subagents, performing `run_state.py record` and `merge_meta.py` (`prepare-merge` / `apply-merge`) after each batch. Verify alias consolidation (`Headless Horseman` / `Galloping Hessian`).
   - Run Step 5 verification (`--headings`, `merge_meta.py status`, `run_state.py status`) and Step 7 `merge_and_build.py` to generate HTML, bilingual HTML, DOCX, EPUB, and PDF.
3. **Edge Cases & Multi-Format Input Checks**:
   - Manifest SHA-256 tamper detection.
   - Selective glossary re-translation (`run_state.py plan` after modifying one entity target).
   - DOCX input, PDF input, and Markdown input with shell-metacharacter filename (`$(touch ...)`).
4. **Cleanup & Final Artifacts**: Remove remote container/temp directory and write `execution.md` and `result.json`.

## Expected Observable Behavior
- Unit test suite compiles and passes (noting any skipped tests due to optional dependencies like `zsh`, `python-markdown`, or `bs4`).
- `sleepy-hollow.epub` splits into ~21 chunks, translates across 3 parallel batches (8 + 8 + remainder), consolidates entities in `glossary.json`, and builds multi-format outputs (with exact observation of whether headless Linux Calibre succeeds or encounters QtWebEngine/GL constraints on `book.pdf`).
- Tampered manifest blocks build; glossary edit triggers selective re-translation only on affected chunks; shell-metacharacter filename executes no injected command.
