# openWakeWord open-source audio wake word detection framework

- **Run ID (`run_id`)**: `lab-20261229-014712-772199112955-ff9b33`
- **Final Status**: `timed_out` (verdict: `timed_out`)
- **Original Post**: https://x.com/0x_meden/status/2137559772199112955
- **Author**: [@0x_meden](https://x.com/0x_meden)
- **Topic**: openWakeWord open-source audio wake word detection framework
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-28T17:46:21.966Z` -> Finished `2026-12-28T19:38:23.812Z` (**112 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `dscripka/openWakeWord` (github_repo)
- **Verification Goal**: Install openwakeword inside an isolated container, download pre-trained wake word models, run model.predict_clip() and bulk_predict() against sample 16-bit 16kHz PCM WAV files, and verify prediction outputs and latency.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.95 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.05 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.04 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.04 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.03 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# Verification Plan: dscripka/openWakeWord

- **Run ID**: `lab-20261229-014712-772199112955-ff9b33`
- **Target Repository**: `https://github.com/dscripka/openWakeWord`
- **Goal**: Install `openwakeword` inside an isolated disposable Docker container, download pre-trained wake word models, run `Model().predict(frame)`, `model.predict_clip()`, and `openwakeword.utils.bulk_predict()` against 16-bit 16kHz PCM WAV files, and verify prediction outputs, latency, memory footprint, and setup caveats.

## Execution Environment
- **Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`, 16 CPU cores, 31 GiB RAM, RTX 5060 8 GiB; CPU-only workload expected for `openwakeword` ONNX/TFLite runtime)
- **Isolation**: Disposable Docker container labeled `xrl.run_id=lab-20261229-014712-772199112955-ff9b33` with `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8` and workspace bind-mounted at `/work`
- **Container Image**: `local/claude-tokyo:ubuntu24` (or `python:3.12-slim` as comparison/fallback if needed for clean Python testing)

## Deployment & Verification Steps
1. Probe container tooling (`python3`, `pip`, `git`, `curl`, `uv`) and inspect Ubuntu/Python version.
2. Clone `dscripka/openWakeWord` (`--depth 1`) into `/work/openWakeWord` and inspect package metadata (`setup.py` / `pyproject.toml`), `openwakeword/model.py`, `openwakeword/utils.py`, `tests/`, and `examples/`.
3. Create an isolated virtual environment (or install inside the ephemeral container) and run `pip install openwakeword` — capturing exact resolved dependencies (`onnxruntime`, `tflite-runtime`, `numpy`, `scipy`, `scikit-learn`, `tqdm`, `requests`). Record any Python 3.12 / Linux wheel compatibility issues and apply bounded self-healing if required.
4. Run `openwakeword.utils.download_models()` to fetch the pre-trained wake word and feature-extraction models (`.onnx` and/or `.tflite`), measuring wall-clock download time and total disk usage.
5. Prepare 16-bit 16kHz PCM mono WAV test inputs (any repo-bundled clips plus deterministic synthetic controls: silence, 440 Hz tone, and TTS-generated wake-word phrases if an open-source offline/free CLI tool is available).
6. Benchmark and verify:
   - `Model(inference_framework=...)` load time and loaded model list
   - Frame-by-frame streaming `model.predict(frame)` on 80 ms (1280-sample) chunks: output keys, score ranges, mean/p50/p95/max latency, and real-time factor (RTF)
   - `model.predict_clip(wav_path)` output structure, peak scores on wake-word vs non-wake-word controls, and wall-clock time
   - `openwakeword.utils.bulk_predict(file_paths=..., wakeword_models=..., ncpu=2)` output structure, accuracy vs `predict_clip`, and multiprocessing throughput
   - Peak RSS memory during inference
   - Run the repository's own test suite (`pytest`) if present and runnable offline/in-container
7. Test clean removal of the temporary remote container and workspace directory (after copying any logs/results back if needed).

## Expected Observable Behavior
- `pip install openwakeword` succeeds with `onnxruntime` (and `tflite-runtime` if supported on the container's Python version).
- `openwakeword.utils.download_models()` downloads pre-trained wake word models (e.g., `alexa`, `hey_jarvis`, `hey_mycroft`, `hey_rhasspy`, `timer`, `weather`) plus shared melspectrogram/embedding models without requiring accounts or API keys.
- Streaming `predict()` on 80 ms frames runs significantly faster than real-time on CPU (<< 80 ms/frame).
- `predict_clip()` and `bulk_predict()` return per-frame wake-word probability dicts in `[0.0, 1.0]`, with low false-positive scores on silence/tone controls and elevated scores on matching spoken wake-word clips.

## 3. Execution Log & Self-Healing

(Run ended before a full execution log was written; see replay trace)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261229-014712-772199112955-ff9b33/events.jsonl)

## 4. Results & Benchmarks

- Run ended with status `timed_out` (reason: `exceeded_120min_sla`); sandbox cleaned with zero residue.
