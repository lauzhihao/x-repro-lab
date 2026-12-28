# Hands-On Evaluation Plan: `Feanor-Labs/kirinki`

## Run Metadata
- **Run ID**: `lab-20261229-044319-597719527784-c0093b`
- **Repository**: `https://github.com/Feanor-Labs/kirinki`
- **Models Evaluated**:
  - `FeanorLabs/Kirinki-Global` (portable `.kbin` v1 + Hugging Face Safetensors via `transformers >= 5.27.0`)
  - `FeanorLabs/Kirinki-110M` + `Kirinki-Edit-14M` + `OfflineITNFormatter` (portable `.kbin` v1)

## Environment & Isolation
- **Execution node**: `ubuntu_rtx5060` (Intel Core i5-14400F 16-core x86_64 host, NVIDIA GeForce RTX 5060 8 GB)
- **Container image**: `local/claude-tokyo:ubuntu24` (disposable container labeled `xrl.run_id=lab-20261229-044319-597719527784-c0093b`, `--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, `--gpus all`, mounted only at `/work`)
- **User-space toolchain inside `/work`**:
  - `micromamba` + conda-forge environment (`cxx-compiler`, `c-compiler`, `cmake`, `make`, `git`) for compiling `cpp/`
  - `uv` + Python 3.12 virtualenv for installing `kirinki[transformers,dev]` and running `pytest` / GPU inference
- **Local audio prep**: headless macOS CLI `say` + `ffmpeg` to generate 16 kHz mono PCM16 WAV clips (zero GUI), plus real human speech sample `jfk.wav` fetched from `ggml-org/whisper.cpp`.

## Deployment & Verification Steps
1. **Clone & inspect**: Clone `Feanor-Labs/kirinki` into `/work/kirinki` and record commit SHA and date.
2. **Build & test C++20 `.kbin` runtime (`cpp/`)**: Configure/build with CMake Release mode (`-j 4`), run `ctest --output-on-failure`, inspect binary sizes, and print host CPU/ISA info (`--isa`).
3. **Download & verify portable weights**: Fetch `portable/kirinki-global-v1.zip` and `portable/kirinki-110m-v1.zip` from Hugging Face, verify exact byte sizes and SHA-256 digests against `python/kirinki/registry.py`, and extract `.kbin` files.
4. **Test C++20 `.kbin` inference**: Run `kirinki_cli --verify-sha256 --json --repeats 3` across:
   - `Kirinki-Global` (`--profile 15s` and `--profile 5s`): `jfk.wav`, `en_disfluent.wav`, `en_self_correct.wav`, `en_long_18s.wav`, `zh_sample.wav`, `es_sample.wav`, `ja_sample.wav` (`verbatim` vs `clean`, auto-LID).
   - `Kirinki-110M + Edit-14M + ITN`: English clips (`verbatim` vs `clean`, measuring self-correction and Edit-14M latency).
   - Standalone `--model edit` and `--model itn`.
5. **Test Python SDK, pytest, and `transformers >= 5.27.0` CUDA backend**:
   - Install `kirinki[transformers,dev]` in `/work/.venv`, verify RTX 5060 (`sm_120`) CUDA support (switching to `cu128` PyTorch wheels if needed).
   - Run `pytest python/tests -v`.
   - Test `kirinki models`, `kirinki transcribe --backend transformers`, and a benchmark script across English + multilingual clips measuring warm RTFx and peak CUDA VRAM.
   - Check Linux behavior of Core ML-only CLI paths (`kirinki edit`, `kirinki transcribe --model 110m`).
6. **Cleanup & report**: Destroy disposable container and remote scratch dir, write `execution.md` and `result.json`.

## Expected Observable Metrics
- Clean C++20 build and passing `ctest` suite (`test_kernels`, `test_models`).
- Exact byte-size and SHA-256 matches for both `.kbin` ZIP archives and unpacked `.kbin` files.
- Single-pass filler removal (`clean` vs `verbatim`) on `Kirinki-Global`, zero-hallucination self-correction (`4.2 -> 4.3`) on `Kirinki-110M + Edit-14M + ITN`, and accurate auto-LID transcription on Chinese, Spanish, and Japanese clips.
- Measured warm RTFx, `mmap`/scratch/dirty/total RSS memory for C++ `.kbin` (`15s` vs `5s` profile), and warm RTFx + peak VRAM for `transformers` FP16 on RTX 5060.
