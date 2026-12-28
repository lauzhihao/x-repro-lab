# Compact on-device speech-to-text and disfluency cleanup SDK

- **Run ID (`run_id`)**: `lab-20261229-044319-597719527784-c0093b`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/max_grev/status/2137625597719527784
- **Author**: [@max_grev](https://x.com/max_grev)
- **Topic**: Compact on-device speech-to-text and disfluency cleanup SDK
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-28T20:42:37.395Z` -> Finished `2026-12-28T21:02:24.265Z` (**19.8 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `Feanor-Labs/kirinki` (github_repo)
- **Verification Goal**: Clone Feanor-Labs/kirinki locally, download the Kirinki-Global weights (~133-135 MB) or Kirinki-110M weights (~74-76 MB) from Hugging Face, and run local speech-to-text inference and filler-removal verification using the Python/C++20/ONNX or Safetensors runtime on sample audio clips to measure transcription output, speed, and peak RAM.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.97 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.94 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.08 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.11 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.05 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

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

## 3. Execution Log & Self-Healing

# Execution Log: `Feanor-Labs/kirinki`

- **Run ID**: `lab-20261229-044319-597719527784-c0093b`
- **Node**: `ubuntu_rtx5060` (Intel Core i5-14400F, 16 CPUs, NVIDIA GeForce RTX 5060 8 GB, driver 580.159.03)
- **Container**: `local/claude-tokyo:ubuntu24` (disposable, non-root uid 1000, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, `--gpus all`, mounted only at `/work`)
- **Repository Commit**: `ce75215bc6523349849b7a239e8759f66dda9e6b` (`2026-12-25 [REDACTED_IP] -0800 Release v0.2.0: Portable C++20/ARM64 NEON runtime (.kbin v1) and Android Kotlin/JNI SDK`)

## 1. Test Audio Preparation
Synthesized 6 controlled 16 kHz mono PCM16 WAV clips via headless macOS `say` + `ffmpeg` (English Samantha, Chinese Tingting, Spanish Mónica, Japanese Kyoko) and downloaded real human speech `jfk.wav` (`11.000s`, 352,078 bytes) from `ggml-org/whisper.cpp`:

```text
en_disfluent.wav:    7.647125s (244786 bytes)
en_self_correct.wav: 8.633938s (276364 bytes)
en_long_18s.wav:     23.930250s (765846 bytes)
zh_sample.wav:       8.329563s (266624 bytes)
es_sample.wav:       4.130000s (132238 bytes)
ja_sample.wav:       6.258688s (200356 bytes)
jfk.wav:             11.000s (352078 bytes)
```

## 2. Container Bootstrap & Repository Clone
Because the disposable image lacks `gcc`/`g++`/`cmake`/`git`/`pip`, installed user-space `micromamba` 2.10.0 and `uv` 0.14.0 into `/work/bin`, created `/work/mamba-env` from `conda-forge` (`gcc 15.3.0`, `g++ 15.3.0`, `cmake 4.5.1`, `make 4.4.1`, `git 2.56.1`), and cloned `Feanor-Labs/kirinki` at commit `ce75215bc6523349849b7a239e8759f66dda9e6b`.

## 3. Portable C++20 `.kbin` Build & Self-Healing
1. **First build attempt** failed linking static `libkirinki.a` because `conda-forge` provides `gcc-ar`/`gcc-ranlib` instead of unprefixed `ar`/`ranlib` (`Error running link command: no such file or directory` after all 12 object files compiled cleanly and `libkirinki.so` linked).
   - **Fix**: Re-ran CMake passing the conda-forge `gcc-ar` and `gcc-ranlib` paths via CMake cache options.
2. **Second build attempt** failed compiling `cpp/tools/kirinki_cli.cpp` under GCC 15.3.0 with `-Werror`:
   ```text
   /work/kirinki/cpp/tools/kirinki_cli.cpp:281:42: error: enumerated and non-enumerated type in conditional expression [-Werror=extra]
     281 |     cfg.isa_override_mask = force_scalar ? KIRINKI_ISA_FORCE_SCALAR : 0u;
   ```
   - **Fix**: Reconfigured with `-DKIRINKI_ENABLE_WERROR=OFF`; build succeeded cleanly with that single warning.

### Unit Tests & Binary Sizes
```text
Test project /work/kirinki/cpp/build
    Start 1: test_kernels
1/2 Test #1: test_kernels .....................   Passed    0.04 sec
    Start 2: test_models
2/2 Test #2: test_models ......................   Passed    0.03 sec

100% tests passed out of 2
Total Test time (real) =   0.07 sec

-rwxr-xr-x 1 claude claude 748K kirinki_cli
-rw-r--r-- 1 claude claude 921K libkirinki.a
-rwxr-xr-x 1 claude claude 713K libkirinki.so.1.0.0
```

### Host CPU / ISA Detection (x86_64)
```text
kirinki_cli --isa
kirinki v1.0.0 | isa=scalar | compiled=0x0 detected=0x300 active=0x0 | cores=16 (perf=12)
```
On x86_64 Linux (`Intel Core i5-14400F`), the runtime detects CPU SIMD capabilities (`detected=0x300`) but compiles and executes with `isa=scalar` (`compiled=0x0 active=0x0`) because optimized SIMD kernels are currently ARM64 NEON-only.

## 4. Portable `.kbin` Weight Download & SHA-256 Verification
Direct connections to `huggingface.co` timed out inside the remote container (`curl: (28) Failed to connect`), while `github.com`, `pypi.org`, `conda.anaconda.org`, and a Hugging Face mirror responded immediately. Downloaded both portable ZIP archives locally, uploaded to `/work/models/`, extracted `.kbin` files via `python3 -m zipfile -e`, and verified exact byte counts and SHA-256 digests against `python/kirinki/registry.py`:

```text
kirinki-global-v1.zip:  133233274 bytes  sha256=ac0e9efac7337aac28cd6973a9b3bb8741a36a7e578417e9153ed451063d39e9  (MATCH)
kirinki-global-v1.kbin: 138551104 bytes  sha256=d306e155b15787e1377e360eee16c978c4688ed9dd666cf6cd9229a87d32049e  (MATCH)
kirinki-110m-v1.zip:    75714552 bytes   sha256=ab428781de62b1b1b1d3d89bf346b00ecfe84feb676c09b0463ac37585b02ae2   (MATCH)
kirinki-110m-v1.kbin:   82320960 bytes   sha256=002f59e7f70b7f970915b3ac0edcd9d33153d6462461b77675101d97cfdbad87   (MATCH)
```
Both models also passed runtime `--verify-sha256` checks via `kirinki_cli`.

## 5. C++20 `.kbin` Inference Results (x86_64 Scalar)

### Initial Full Matrix (note: `global` and `110m` batches overlapped on 8 CPUs; see uncontended timings below)
**Kirinki-Global (`--profile 15s`)**:
- `jfk.wav` (`verbatim` & `clean`, `auto`/`en`): `"And so, my fellow Americans, ask not what your country can do for you, ask what you can do for your country."` (`--verify-sha256` OK)
- `en_disfluent.wav` (`verbatim`): `"Um, uh, well, not that much, just, uh, I mean, I wasn't a great asset to them or anything, you know?"`
- `en_disfluent.wav` (`clean`): `"Well, not that much, just, I wasn't a great asset to them or anything."` (stripped all 5 fillers: `Um`, `uh`, `uh`, `I mean`, `you know`)
- `en_self_correct.wav` (`verbatim`): `"Um, meet me at 7, actually 8 30 on version 4.2, wait, no, 4.3, account 882014."`
- `en_self_correct.wav` (`clean`): `"Meet me at 7, actually 8 30 on version 4.2, wait, no, 4.3, account 882014."` (stripped `Um` only; preserved self-correction phrasing as expected for Global)
- `en_long_18s.wav` (`23.930s`, `2 chunks`, `clean`): `"...after the warm up pass. We planned to ship. Warm up pass. We plan to ship the, multilingual version next Tuesday at 3 30 p.m., with full support for English, Spanish, Chinese, and Japanese."` (**overlap duplication** at chunk boundary)
- `zh_sample.wav` (`auto`, `clean`): `"今天下午3点半我们在会议室讨论新版本的上限计划,请大家提前准备好测试报告。"` (1 homophone substitution: `上限` instead of `上线`)
- `es_sample.wav` (`auto`, `clean`): `"Buenos días, por favor envíame el informe financiero antes de las 5 de la tarde."` (`1.93–1.94×` RTFx, uncontended tail)
- `ja_sample.wav` (`auto`, `clean`): `"明日の午前10時に新しい音声認識モデルのベンチマーク結果を確認しましょう。"` (`2.15–2.16×` RTFx, uncontended tail)

**Kirinki-Global (`--profile 5s` keyboard-resident, `en_long_18s.wav`, `clean`, uncontended, `--verify-sha256`)**:
```json
{"wav":"/work/audio/en_long_18s.wav","text":"So, yesterday morning we tested the offline speech model on our laptop. and, it ran surprisingly fast without any cloud connection. Actually, wait, no, it was even faster after the. warm up pass, we plan to ship the, multilingual. version next Tuesday at 3 30 p.m. with full support for English. Spanish, Chinese, and Japanese.","language":"en","mode":"clean","audio_sec":23.930,"mel_ms":46.02,"encoder_ms":12284.37,"decoder_ms":931.79,"total_ms":13262.27,"rtfx":1.80,"num_chunks":6,"mapped_mib":132.13,"scratch_mib":28.59,"peak_scratch_mib":28.59,"proc_rss_mib":168.26,"proc_dirty_mib":31.92}
```
Runs 2–3: `13324.71 ms` (`1.80×`), `13288.08 ms` (`1.80×`), `proc_dirty_mib=31.92`, `proc_rss_mib=168.31`. No duplicated phrase across 6 chunks, though 5s chunking introduced choppy mid-sentence periods.

**Kirinki-110M + Edit-14M + ITN**:
- `jfk.wav` (`verbatim`): `"And so my fellow Americans, ask not what your country can do for you, ask what you can do for your country."`
- `jfk.wav` (`clean`): `"And so my fellow Americans, ask not what your country can do ask what you can do for your country."` (**false-positive deletion** of `"for you,"` by Edit-14M)
- `en_disfluent.wav` (`verbatim`): `"Um, ah, well, not that much, just ah, I mean, I wasn't a great asset to them or anything, you know?"`
- `en_disfluent.wav` (`clean`): `"ah, well, not that much, just ah I mean, I wasn't a great asset to them or anything"` (stripped `Um` and `you know?`, left `ah` and `I mean`)
- `en_self_correct.wav` (`verbatim` -> `clean`):
  - `raw_text`: `"Um, meet me at seven. Actually eight thirty on version four point two. Wait, no, four point three. Account eight two one four."`
  - `text`: `"meet me at 8:30 on version point 4.3. Account 8214."` (successfully applied self-corrections `7 -> 8:30` and `4.2 -> 4.3`, left stray `"point"`, and ASR missed one `"eight"` in `882014`)
- `en_long_18s.wav` (`verbatim`): duplicated `"We, we"` at the 2-chunk boundary; (`clean`): stripped `"um,"`, `"Actually, wait, no,"`, `"you know,"`, and duplicate `"We"`, producing lowercase sentence starts (`"it was"`, `"we plan"`).
- Standalone Edit-14M: `{"text":"meet me at 8:30 on v4.2.","edit_ms":94.868,"itn_ms":0.034,"num_chunks":1,"guard_reverted":0}` (uncontended)
- Standalone ITN: `"account eight eight two oh one four at eight thirty"` -> `"account 882014 at 8:30"`

### Uncontended C++20 Scalar x86_64 Timings (`--repeats 3`)
```json
// Global 15s (jfk.wav, 11.000s, clean)
{"total_ms":4913.72,"rtfx":2.24,"mapped_mib":132.13,"scratch_mib":73.32,"proc_rss_mib":211.87,"proc_dirty_mib":75.43}
{"total_ms":4892.88,"rtfx":2.25,"mapped_mib":132.13,"scratch_mib":73.32,"proc_rss_mib":212.06,"proc_dirty_mib":75.55}
{"total_ms":4914.46,"rtfx":2.24,"mapped_mib":132.13,"scratch_mib":73.32,"proc_rss_mib":212.06,"proc_dirty_mib":75.55}

// 110M + Edit-14M + ITN (jfk.wav, 11.000s, clean)
{"total_ms":3030.63,"edit_ms":52.67,"itn_ms":0.05,"rtfx":3.63,"mapped_mib":78.51,"scratch_mib":40.90,"proc_rss_mib":123.54,"proc_dirty_mib":42.52}
{"total_ms":3031.73,"edit_ms":55.70,"itn_ms":0.04,"rtfx":3.63,"mapped_mib":78.51,"scratch_mib":40.90,"proc_rss_mib":123.73,"proc_dirty_mib":42.65}
{"total_ms":3004.80,"edit_ms":56.83,"itn_ms":0.05,"rtfx":3.66,"mapped_mib":78.51,"scratch_mib":40.90,"proc_rss_mib":123.73,"proc_dirty_mib":42.65}

// 110M + Edit-14M + ITN (en_disfluent.wav, 7.647s, clean)
{"total_ms":2178.53,"edit_ms":67.64,"itn_ms":0.04,"rtfx":3.51,"mapped_mib":78.51,"scratch_mib":40.90,"proc_rss_mib":123.50,"proc_dirty_mib":42.32}
{"total_ms":2187.09,"edit_ms":63.64,"itn_ms":0.04,"rtfx":3.50,"mapped_mib":78.51,"scratch_mib":40.90,"proc_rss_mib":123.56,"proc_dirty_mib":42.32}
{"total_ms":2132.25,"edit_ms":67.78,"itn_ms":0.04,"rtfx":3.59,"mapped_mib":78.51,"scratch_mib":40.90,"proc_rss_mib":123.56,"proc_dirty_mib":42.32}
```

## 6. Python SDK, Pytest & RTX 5060 GPU (`transformers==5.27.1`)
Installed `/work/kirinki[transformers,dev]` into a Python 3.12 virtualenv via `uv` (`66` packages: `torch==2.16.0+cu132`, `transformers==5.27.1`, `numpy==2.6.0`, `soundfile==0.14.0`, `pytest==9.2.0`).

### CUDA Blackwell Smoke Test & Pytest
```text
torch: 2.16.0+cu132 cuda_available: True cuda_ver: 13.2
transformers: 5.27.1
numpy: 2.6.0
gpu: NVIDIA GeForce RTX 5060 cap: (12, 0)
cuda_matmul_ok: torch.Size([8, 8])

13 passed in 0.73s
```

### Linux CLI Checks
- `kirinki models`: lists both `110m` and `global` with sizes, licenses, languages, and HF repos.
- `kirinki edit --itn-only "account eight eight two oh one four at eight thirty on version four point two"` -> `account 882014 at 8:30 on version 4.2` (0 MB, offline).
- `kirinki edit "..."` (without `--itn-only`): attempted to download `kirinki-110m-coreml.zip` from Hugging Face on Linux instead of failing fast with a platform message.
- `kirinki transcribe ... --model 110m --backend transformers`: exited with `Kirinki-110M CLI currently supports --backend coreml (macOS Apple Silicon).`

### `Kirinki-Global` Safetensors Snapshot & RTX 5060 FP16 Benchmark
Downloaded the Safetensors snapshot (`model.safetensors` 846 MiB + configs/tokenizer, excluding `coreml/*`, `portable/*`, `assets/*`) in `10s` via a Hugging Face mirror endpoint.

When loading `CohereAsrV2ForConditionalGeneration`, `transformers==5.27.1` reported `15` `MISSING` `alignment_head.*` keys (newly initialized because absent from the checkpoint) and emitted two warnings during inference (`Kwargs passed to processor.__call__ have to be in processor_kwargs dict` and `Both max_new_tokens (=256) and max_length(=512) seem to have been set`).

CLI single-shot timings (including model load):
- `en_disfluent.wav` (`verbatim`): `1871.97 ms` (`4.1×` RTFx)
- `en_disfluent.wav` (`clean`): `1288.21 ms` (`5.9×` RTFx)

Warm FP16 CUDA benchmark (`load_s: 2.952`, `vram_allocated_after_load_mib: 900.83`, `peak_allocated_mib: 978.59`, `peak_reserved_mib: 1044.0`):
```json
{"wav": "jfk.wav", "lang_arg": "en", "mode": "verbatim", "audio_sec": 11.0, "run1_ms": 223.28, "run2_ms": 460.55, "avg_ms": 341.91, "avg_rtfx": 32.17, "best_rtfx": 49.27}
{"wav": "jfk.wav", "lang_arg": "en", "mode": "clean", "audio_sec": 11.0, "run1_ms": 253.8, "run2_ms": 219.93, "avg_ms": 236.87, "avg_rtfx": 46.44, "best_rtfx": 50.02}
{"wav": "en_disfluent.wav", "lang_arg": "auto", "mode": "verbatim", "audio_sec": 7.647, "run1_ms": 199.1, "run2_ms": 220.01, "avg_ms": 209.55, "avg_rtfx": 36.49, "best_rtfx": 38.41}
{"wav": "en_disfluent.wav", "lang_arg": "auto", "mode": "clean", "audio_sec": 7.647, "run1_ms": 289.33, "run2_ms": 210.58, "avg_ms": 249.96, "avg_rtfx": 30.59, "best_rtfx": 36.31}
{"wav": "en_self_correct.wav", "lang_arg": "auto", "mode": "verbatim", "audio_sec": 8.634, "run1_ms": 236.42, "run2_ms": 166.92, "avg_ms": 201.67, "avg_rtfx": 42.81, "best_rtfx": 51.72}
{"wav": "en_self_correct.wav", "lang_arg": "auto", "mode": "clean", "audio_sec": 8.634, "run1_ms": 509.59, "run2_ms": 364.41, "avg_ms": 437.0, "avg_rtfx": 19.76, "best_rtfx": 23.69}
{"wav": "en_long_18s.wav", "lang_arg": "auto", "mode": "verbatim", "audio_sec": 23.93, "run1_ms": 1115.62, "run2_ms": 626.97, "avg_ms": 871.29, "avg_rtfx": 27.47, "best_rtfx": 38.17}
{"wav": "en_long_18s.wav", "lang_arg": "auto", "mode": "clean", "audio_sec": 23.93, "run1_ms": 944.28, "run2_ms": 541.21, "avg_ms": 742.74, "avg_rtfx": 32.22, "best_rtfx": 44.22}
{"wav": "zh_sample.wav", "lang_arg": "auto", "mode": "clean", "audio_sec": 8.33, "run1_ms": 577.35, "run2_ms": 420.34, "avg_ms": 498.84, "avg_rtfx": 16.7, "best_rtfx": 19.82}
{"wav": "es_sample.wav", "lang_arg": "auto", "mode": "clean", "audio_sec": 4.13, "run1_ms": 252.25, "run2_ms": 190.81, "avg_ms": 221.53, "avg_rtfx": 18.64, "best_rtfx": 21.64}
{"wav": "ja_sample.wav", "lang_arg": "auto", "mode": "clean", "audio_sec": 6.259, "run1_ms": 197.91, "run2_ms": 557.14, "avg_ms": 377.53, "avg_rtfx": 16.58, "best_rtfx": 31.62}
```
Unlike the 2-chunk C++ 15s run, `transformers` transcribed `en_long_18s.wav` (`23.93s`) in a single pass with zero duplicated phrases, while matching the C++ `.kbin` transcripts on all single-chunk clips (`jfk.wav`, `en_disfluent.wav`, `en_self_correct.wav`, `zh_sample.wav`, `es_sample.wav`, `ja_sample.wav`).

## 7. Cleanup
Removed disposable Docker container `xrl-lab-20261229-044319-597719527784-c0093b` and remote directory `/tmp/xrl-lab-20261229-044319-597719527784-c0093b`, confirming zero remaining containers matching the run label.

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261229-044319-597719527784-c0093b/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Compact open-source on-device speech-to-text and dictation-cleanup SDK shipping 12-language Kirinki-Global (133 MB .kbin / 846 MiB Safetensors) and English Kirinki-110M + Edit-14M + ITN (76 MB .kbin) across Swift/Core ML, zero-dependency C++20, Android, and Transformers.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Cloned Feanor-Labs/kirinki (v0.2.0, commit ce75215b) in a disposable Linux container, built and tested both the portable C++20 .kbin runtime (2/2 ctest) and Python SDK (13/13 pytest), and verified SHA-256 checksums for both Hugging Face .kbin bundles. Both models matched README memory footprints verbatim (132.13 MiB mmap / 73.32 MiB scratch for Global 15s, 28.59 MiB scratch for 5s keyboard, 78.51 MiB / 40.90 MiB for 110M) and ran accurately across English, Chinese, Spanish, and Japanese clips. On x86_64 CPU the C++20 engine runs in scalar fallback (1.80-3.66x uncontended RTFx), while Kirinki-Global FP16 CUDA via transformers 5.27.1 reached 16.6-51.7x RTFx at 978.6 MiB peak allocated VRAM on an RTX 5060.

### Highlights
- Exact weight integrity and tiny memory footprint: both portable .kbin ZIPs and extracted files matched registry.py byte counts and SHA-256 digests verbatim, and Global 5s keyboard profile cut dirty RSS by 58% (75.55 MiB down to 31.92 MiB) and scratch heap by 61% (73.32 MiB down to 28.59 MiB).
- Zero-hallucination cleanup and auto-LID work offline as claimed: Kirinki-Global clean mode stripped all 5 fillers ('Um', 'uh', 'uh', 'I mean', 'you know') on a disfluent English clip while keeping JFK's 'for you,' intact and auto-detecting Chinese, Spanish, and Japanese cleanly; Kirinki-110M + Edit-14M + ITN executed self-corrections ('7 -> 8:30', '4.2 -> 4.3') offline.
- Strong RTX 5060 GPU DX and fast unit tests: kirinki[transformers,dev] installed cleanly with torch 2.16.0+cu132 and transformers 5.27.1 (Blackwell sm_120 worked out of the box), pytest passed 13/13 in 0.73s, and ctest passed 2/2 in 0.07s with libkirinki.so at 713 KB unstripped.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Kirinki-Global .kbin ZIP / .kbin size | 133 MB ZIP / 139 MB .kbin (133,233,274 / 138,551,104 B) | 133,233,274 B ZIP / 138,551,104 B .kbin (exact SHA-256 match) | Verified against python/kirinki/registry.py and --verify-sha256. |
| Kirinki-110M .kbin ZIP / .kbin size | 76 MB ZIP / 82 MB .kbin (75,714,552 / 82,320,960 B) | 75,714,552 B ZIP / 82,320,960 B .kbin (exact SHA-256 match) | Verified against python/kirinki/registry.py and --verify-sha256. |
| Global 15s C++20 memory (mmap / scratch / dirty / RSS) | 132.1 MiB mmap / 73.3 MiB scratch / 82.0 MiB dirty (ARM64 ref) | 132.13 MiB mmap / 73.32 MiB scratch / 75.43-75.55 MiB dirty / 211.87-212.06 MiB RSS | Measured on x86_64 Linux via /proc/self/status. |
| Global 5s keyboard C++20 memory (mmap / scratch / dirty / RSS) | 132.1 MiB mmap / 28.6 MiB scratch / 33.5 MiB dirty (ARM64 ref) | 132.13 MiB mmap / 28.59 MiB scratch / 31.92 MiB dirty / 168.26-168.31 MiB RSS | 58% lower dirty RSS and 61% lower scratch vs 15s profile. |
| 110M + Edit-14M + ITN C++20 memory | 78.5 MiB mmap / 40.9 MiB scratch / 48.1 MiB dirty (ARM64 ref) | 78.51 MiB mmap / 40.90 MiB scratch / 42.32-42.65 MiB dirty / 123.50-123.73 MiB RSS | Uncontended jfk.wav and en_disfluent.wav runs. |
| C++20 .kbin speed on x86_64 (uncontended scalar) | ARM64 NEON: 42.64x Global 15s / 35.13x Global 5s / 158.30x 110M (no x86 claim) | Global 15s: 2.24-2.25x (jfk), 1.93-1.94x (es), 2.15-2.16x (ja); Global 5s: 1.80x (23.93s); 110M: 3.50-3.66x (Edit-14M 52.7-67.8 ms, standalone 94.9 ms) | Runs isa=scalar on x86_64 (no AVX2/x86 SIMD kernels yet). |
| Kirinki-Global transformers 5.27.1 FP16 on RTX 5060 | Supports transformers >= 5.27.0 (model.safetensors 887 MB) | Load 2.952 s; 16.58-46.44x avg (up to 51.72x best) RTFx; 900.83 MiB post-load / 978.59 MiB peak alloc / 1044.0 MiB peak reserved VRAM | 11 warm runs across English, Chinese, Spanish, and Japanese clips. |
| Unit test suites & native binary sizes | ctest & pytest suites included; compact native library | ctest 2/2 passed (0.07s); pytest 13/13 passed (0.73s); libkirinki.so.1.0.0 713 KB, libkirinki.a 921 KB, kirinki_cli 748 KB (unstripped) | Built with GCC 15.3.0 Release mode. |

### Self-Healing Fixes
- Static archive link step for libkirinki.a failed in conda-forge toolchain because unprefixed ar/ranlib were absent.: Re-ran CMake pointing archiver and ranlib cache flags to conda-forge's gcc-ar and gcc-ranlib binaries. -> libkirinki.a, libkirinki.so.1.0.0, kirinki_cli, and tests linked successfully.
- GCC 15.3.0 rejected cpp/tools/kirinki_cli.cpp:281 under default -Werror (-Werror=extra enum/uint ternary mismatch).: Reconfigured CMake with -DKIRINKI_ENABLE_WERROR=OFF. -> Full C++20 build completed with one warning and 2/2 ctest passed.
- Direct requests to huggingface.co timed out inside the disposable container.: Transferred the two portable .kbin ZIPs after downloading them externally and fetched the Safetensors snapshot via a Hugging Face mirror endpoint. -> All weights verified with exact byte counts and SHA-256 digests against registry.py.

### Setup Caveats & Gotchas
- GCC 15.3.0 fails default CMake build with -Werror=extra at cpp/tools/kirinki_cli.cpp:281 (enum vs unsigned literal in ternary); pass -DKIRINKI_ENABLE_WERROR=OFF on GCC.
- Portable C++20 runtime runs isa=scalar on x86_64 Linux (detected=0x300, compiled=0x0, active=0x0) because SIMD kernels are ARM64 NEON-only, limiting CPU speed to ~1.8-3.7x RTFx on Intel Core i5-14400F.
- On Linux, Python CLI 'kirinki transcribe --model 110m' is Core ML-only and 'kirinki edit' without '--itn-only' attempts to download the Core ML ZIP instead of failing fast; use '--itn-only' for 0 MB offline ITN or the C++20 CLI for 110M/Edit-14M on Linux.
- 2-chunk boundary stitching in C++ 15s mode on a 23.93s English clip duplicated 'Warm up pass. We plan to ship' in Global and 'We, we' in 110M verbatim; Global 5s (6 chunks) avoided duplication but inserted choppy mid-sentence periods, while transformers decoded the 23.93s clip in one pass cleanly.
- Kirinki-110M Edit-14M produced a false-positive deletion of 'for you,' on jfk.wav in clean mode ('ask not what your country can do ask what you can do for your country.'), left a stray 'point' in 'version point 4.3', and missed one 'eight' in '882014' (which Global transcribed accurately).
- Loading FeanorLabs/Kirinki-Global in transformers 5.27.1 prints 15 MISSING alignment_head.* keys (newly initialized) and two processor/generation kwargs warnings, though transcription output matches C++ .kbin on single-chunk clips.
