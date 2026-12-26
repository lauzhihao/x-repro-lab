# Cinetic Studio motion design skill for coding agents

- **Run ID (`run_id`)**: `lab-20261227-043529-233567027589-f9b52b`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/LexnLin/status/2136901233567027589
- **Author**: [@LexnLin](https://x.com/LexnLin)
- **Topic**: Cinetic Studio motion design skill for coding agents
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-26T20:34:51.857Z` -> Finished `2026-12-26T20:54:38.788Z` (**19.8 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `Leonxlnx/cinetic` (github_repo)
- **Verification Goal**: Clone Leonxlnx/cinetic, install the cinetic-studio skill and its local Python/FFmpeg rendering dependencies in an isolated container, verify the bundled drawing/audio/review tools execute cleanly, test the phrasing.html timing editor, and run the skill on a short sample launch brief to confirm code generation and local video export with ffprobe.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.99 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.91 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.09 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.09 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.12 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.05 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# Hands-On Evaluation Plan: `Leonxlnx/cinetic` (Cinetic Studio 3.1)

## Target
- Repository: `Leonxlnx/cinetic` (`skills/cinetic-studio`)
- Claim: Open-source motion design skill for coding agents (Cinetic Studio 3.1) with bundled Python/FFmpeg drawing, lettering, audio, and review tools plus browser-based interactive tools (`phrasing.html`, `studies.html`).

## Environment & Routing
- **Primary build/test/render node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), inside a disposable Docker container running `local/claude-tokyo:ubuntu24` with `--rm --name xrl-lab-20261227-043529-233567027589-f9b52b --label xrl.run_id=lab-20261227-043529-233567027589-f9b52b --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -v /tmp/xrl-lab-20261227-043529-233567027589-f9b52b:/work -w /work`.
- **Userspace provisioning** (container runs non-root with `--cap-drop=ALL`, so `apt-get install` is skipped):
  - `uv` -> `/work/.bin/uv` and Python 3.12 seeded venv -> `/work/.venv`
  - Pip dependencies: `numpy scipy skia-python uharfbuzz opencv-python-headless`
  - Static Linux x86_64 GPL FFmpeg & ffprobe (with `libx264`) -> `/work/.bin/`
  - Userspace `libegl1` / `libegl-mesa0` extraction into `/work/.sysroot` only if `import skia` requires `libEGL.so.1`
- **Browser verification node**: `ego_web_sandbox` on local macOS using blank profile (`Profile 1`) and TaskSpace `xrl-lab-20261227-043529-233567027589-f9b52b`.
- **Safety & Privacy**: All AI reasoning stays local on macOS. No credentials, tokens, or personal agent state are mounted into remote containers. No IPs, tokens, or env var names are written to outputs.

## Verification Steps
1. Clone `Leonxlnx/cinetic` locally (`--depth 1`), record commit SHA, version, and `skills/cinetic-studio` contents; test direct-copy skill installation and inspect `npx skills` CLI behavior in an isolated temp home directory.
2. Fetch `Leonxlnx/cinetic` tarball into remote `/work/cinetic`, provision Python deps (`numpy`, `scipy`, `skia-python`, `uharfbuzz`, `opencv-python-headless`) and static GPL FFmpeg/ffprobe, and verify imports and `libx264`.
3. Execute `evals/studio.py --pack /work/verified.zip`, `python -m unittest discover -s evals`, and `evals/release.py --package-only` checksum comparison.
4. Run bundled CLI tools (`sound.py`, `review.py --plan`, `examples/jump/ink.py` still frame + 5s 1080p60 render, `ffprobe`, and `review.py` on exported MP4).
5. Build and render an original 4-second 1920x1080@60fps launch film brief (*"Pulse — Build once. Ship zero-drift."*) using Studio's `stage`, `kinetic`, and `graphic` modules plus synthesized 48 kHz stereo audio; inspect with `ffprobe` and `review.py --launch --strict-cadence`, and export keyframe screenshots.
6. Test `phrasing.html` (load local font + synthetic WAV waveform, edit phrase, adjust word start timing, verify Python export code) and `studies.html#stagger` in `ego_web_sandbox`, capturing screenshots.
7. Clean up remote container/directory and write `execution.md` and `result.json`.

## Expected Observable Behavior
- Clean skill packaging and passing `evals/studio.py` and unit tests.
- Working `sound.py`, `review.py`, and `examples/jump/ink.py` outputting a valid 1920x1080@60fps H.264 MP4 verified by `ffprobe`.
- Sample launch film renders cleanly with audio/video sync and passes `review.py --strict-cadence`.
- `phrasing.html` and `studies.html` operate offline in Chromium with live waveform/timing editing and Python code generation.

## 3. Execution Log & Self-Healing

# Execution Log: `Leonxlnx/cinetic` (Cinetic Studio 3.1)

Run ID: `lab-20261227-043529-233567027589-f9b52b`  
Environment: `ubuntu_rtx5060` disposable Docker container (`local/claude-tokyo:ubuntu24`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`) + `ego_web_sandbox` (`Profile 1`, TaskSpace `xrl-lab-20261227-043529-233567027589-f9b52b`) for offline HTML tools.

## 1. Repository Clone & Skill Install Verification

Cloned `Leonxlnx/cinetic` locally (`--depth 1`) and verified direct-copy installation of `skills/cinetic-studio`:

```sh
git clone --depth 1 https://github.com/Leonxlnx/cinetic.git cinetic
cp -R cinetic/skills/cinetic-studio installed-skills/cinetic-studio
```

Observed results:
- Clone duration: `4s`
- Commit SHA: `07e41b240ad41e3831732b2257e491882b6c4ef3`
- Plugin version (`.claude-plugin/plugin.json`): `3.1.0`
- Repository size: `9.8M`
- `skills/cinetic-studio` size: `1.0M`, `37` files (`LICENSE.txt`, `SKILL.md`, 1 `agents/` file, 8 `assets/` HTML tools, 8 `references/` files, 18 `scripts/` Python modules)
- `SKILL.md` frontmatter validated (`name: cinetic-studio`, `license: MIT`).

Isolated `npx` skill installer discovery check (run in a temporary directory with redirected home and stdin closed):

```sh
npx --yes skills add Leonxlnx/cinetic --skill cinetic-studio --list
```

Observed output (`EXIT: 0`, `12s`):
```text
Found 2 skills
Available Skills:
  cinetic
  cinetic-studio
```

## 2. Remote Workspace & Dependency Provisioning

Transferred the cloned repository (`9.8M`) into the remote bind mount after a direct GitHub archive download timed out from the remote container (`curl: (28) Operation timed out after 60002 milliseconds`).

Inside the disposable `local/claude-tokyo:ubuntu24` container (non-root user, `--cap-drop=ALL`):
- Installed `uv 0.14.0` into `/work/.bin` and created a seeded Python `3.12.3` virtual environment at `/work/.venv`.
- Ran the README's exact pip command:

```sh
/work/.venv/bin/python -m pip install --no-cache-dir numpy scipy skia-python uharfbuzz opencv-python-headless
```

Observed (`PIP_SECONDS=117`):
```text
numpy==2.5.5
opencv-python-headless==[REDACTED_IP]
pybind11-3.1.0
scipy==1.18.1
skia-python==144.1
uharfbuzz==0.57.0
```

- First FFmpeg download attempt (BtbN GitHub release) timed out after `135196 ms` trying to reach GitHub releases from the container. Switched to the official static Linux x86_64 FFmpeg release archive (`johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz`), which downloaded in `5s` (`41,888,096` bytes) and extracted into `/work/.bin`:
  - `ffmpeg version 7.0.2-static` (confirmed `V....D libx264` and `libx264rgb`)
  - `ffprobe version 7.0.2-static`

- First import check failed as expected on minimal Ubuntu without EGL:

```text
ImportError: libEGL.so.1: cannot open shared object file: No such file or directory
```

- Userspace self-heal: downloaded `libegl1` (`28.7 kB`) and `libegl-mesa0` (`117 kB`) via `apt-get download` into `/work/.apt` (without modifying system directories) and extracted them with `dpkg-deb -x` into `/work/.sysroot`. Re-tested with the userspace library path:

```text
IMPORTS_OK
```

## 3. Official Eval Suite, Unit Tests & Release Packaging

1. First run of `python evals/studio.py --pack /work/verified.zip` failed in `1s` because `example_font(None)` checks only `DejaVuSans.ttf`, `Arial.ttf`, or Windows `arial.ttf`, and the container provides `LiberationSans-Regular.ttf`:
   ```text
   RuntimeError: Pass --font with a local sans TTF or OTF.
   ```
2. Re-ran with `--font /usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf`:
   ```text
   Checking the motion meter across presentation rates and a protected tail
   Checking coverage, registration, transparent edges and seeded transfers
   Checking a collection against a protected line
   Drawing the silent graphic study from the extracted skill
   Drawing the launch from the extracted skill
   Checking shaped title motion, matched pixels and script intervals
   Checking the placement and changing emphasis of a single reading line
   Checking the offline catalog and the lettering tools
   Checking kinetic type, shape landmarks, leading edges and final centering
   Checking the encoded movie and frame player
   Checking a delayed mechanical response to the selected frequency band
   Checking matched-level playback against a shared picture
   Checked 120 progressive frames, stereo AAC and the local player.
   /work/verified.zip 02002d7b93f9a4eee246006b34746c491c5410167f2be2ded55e5d8ae8942e74
   STUDIO_EVAL_EXIT=0 STUDIO_EVAL_SECONDS=5
   ```
3. Ran `python -m unittest discover -s evals`:
   - `Ran 105 tests in 4.401s` — `100` passed, `5` errors (`test_comparison_preserves_same_ink`, `test_ink_proof_on_the_actual_face`, `RewriteTests`, `Typesetting`, `ConversationTests`), all caused by the same `example_font(None)` missing `DejaVuSans.ttf` check.
4. Ran `python evals/release.py --tag v3.1.0 --out /work/package --package-only`:
   - `RELEASE_EXIT=0`
   - `cinetic-studio.skill: OK` and `cinetic-studio.zip: OK`
   - SHA-256 `02002d7b93f9a4eee246006b34746c491c5410167f2be2ded55e5d8ae8942e74`
   - Byte-identical comparison against `/work/verified.zip`: `ARCHIVE_BYTE_IDENTICAL_OK`.

## 4. Bundled CLI Tools & `examples/jump/ink.py`

- `sound.py suggest music --prefer "harp winds cinematic" --shortlist 4` and `sound.py suggest fx --prefer "mechanical paper" --shortlist 3`: returned curated offline entries with license, artist, credit text, and editing notes (e.g., *Awakening* by Scott Buckley, CC BY 4.0).
- `review.py --plan examples/launch/edit.json --name "Cinetic v3" --fps 60 --seconds 60 --html --out /work/out_timing`: exited `0`, generated standalone `index.html` (`43,028` bytes).
- `examples/jump/ink.py --ink Coral --frame 270 --output /work/Coral-270.png`: rendered `1.7M` PNG cleanly (saved locally to `out/screenshots/Coral-270.png`).
- `examples/jump/ink.py --ink Coral --output /work/Jump-Coral.mp4`:
  - Wall time: `31s` for `300` frames at `1920x1080@60fps` (`9.68 fps`, with adaptive 1x–10x motion-blur shutter sampling).
  - File size: `5,817,134` bytes (`5.6M`), bitrate `9.31 Mbps`, H.264 High@L4.2, `yuv420p`, `bt709` (`tv` range), exact `60/1` fps, `5.000000s`.
  - `review.py --fps 60 --seconds 5 --size 1920x1080 --web --strict-cadence`: exited `1` with only `"No audio stream. Use --silent for intentional silence."`.
  - Re-ran with `--silent`: exited `0`, `errors: []`, `irregular_timestamps: []`, `possible_doubled_frames: []`.

## 5. End-to-End Sample Launch Brief (`Pulse`)

Authored a 4-second `1920x1080@60fps` launch film script (`sample_launch.py`) and beat map (`sample_edit.json`) for *"Pulse — Build once. Ship zero-drift."* using Studio's `kt.title`, `kt.Phrase.read`, `g.expose` directional motion-blur shutter, `g.Wipe` edge transition with 3× shutter supersampling, synthesized 48 kHz stereo pad WAV + transient click WAV, `stage.Cue`, `stage.render`, and `stage.finish`.

- First attempt failed on Studio's built-in font-weight guard in `lettering.py:546` when passing `LiberationSans-Bold.ttf`:
  ```text
  ValueError: Liberation Sans at 700. Use regular or medium for new copy.
  ```
- Switched all `kt.title` calls to `LiberationSans-Regular.ttf` (weight 400) and re-ran:
  - Picture render: `240` frames in `2.85s` (`84.21` effective FPS)
  - Total run (audio synth + render + two-pass loudnorm + AAC mux): `4s`
  - `stage.finish()` mastering: `{"true_peak_dbtp": -4.9, "trim_db": 0.0, "attempts": 1}`
  - Final MP4: `365,617` bytes (`358K`), `4.000000s`, H.264 High@L4.2 `1920x1080` `60/1` fps `yuv420p` `bt709` (`tv` range) + stereo AAC `48000 Hz` (`342 kbps`)
  - `review.py --fps 60 --seconds 4 --size 1920x1080 --web --strict-cadence --launch --edit /work/sample_edit.json --html`:
    - `SAMPLE_REVIEW_EXIT=0`, `errors: []`, `irregular_timestamps: []`, `possible_doubled_frames: []`, `0 review questions`
    - Audio metrics: `integrated_lufs: -14.6` (target `-14.5`), `true_peak_dbtp: -4.9`, `offset_ms: 0.0`
- Captured screenshots:
  - `out/screenshots/sample-frame-mid.png` (frame 108, phrase arrival)
  - `out/screenshots/sample-frame-wipe.png` (frame 148, diagonal wipe with 3× shutter)
  - `out/screenshots/sample-frame-lockup.png` (frame 210, clean dark lockup)
  - `out/screenshots/overview.png` (`review.py` 6×6 contact sheet)

## 6. Offline Browser Tools (`ego_web_sandbox`)

Tested in `ego-browser` using blank profile (`Profile 1`) and TaskSpace `xrl-lab-20261227-043529-233567027589-f9b52b` (closed cleanly afterward with `task.finish({ keep: [] })`).

- **`skills/cinetic-studio/assets/phrasing.html`**:
  - Loaded local sans TTF (`Sans.ttf`) and a synthetic 2.5s 48 kHz mono WAV (`test-voice.wav`) with 3 tone bursts.
  - Entered `"Build | once. | Ship zero-drift."` and nudged `#start1` with `ArrowRight`.
  - Verified: `starts: [4, 24, 41]`, `valid: true`, `partsCount: 3`, `hasRecording: true`, `#soundRow` visible, `#html` and `#copy` buttons enabled, live waveform rendered, and generated Python snippet matched `kt.Phrase.read(...)`.
  - Screenshot: `out/screenshots/phrasing-editor.png`.
- **`skills/cinetic-studio/assets/studies.html#stagger`**:
  - Loaded study `"stagger"` (`Everybody jump.`), verified frame stepping via `#prev`/`#next` controls. Note: the study auto-played on load (`running: true`) when reduced motion was not requested.
  - Screenshot: `out/screenshots/studies-stagger.png`.

## 7. Self-Healing Events

1. **Remote container GitHub tarball/release downloads timed out**: Transferred the already-cloned local repo tarball via SSH and pulled static Linux FFmpeg 7.0.2 from `johnvansickle.com` (`5s` download).
2. **`ImportError: libEGL.so.1` when importing `skia-python` on minimal Ubuntu**: Extracted `libegl1` and `libegl-mesa0` into `/work/.sysroot` in userspace with `apt-get download` + `dpkg-deb -x` and set `LD_LIBRARY_PATH`.
3. **`evals/studio.py` missing `DejaVuSans.ttf`**: Passed `--font /usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf` (passed all checks in `5s`).
4. **`sample_launch.py` rejected bold weight (`700`)**: Switched `kt.title` calls from `LiberationSans-Bold.ttf` to `LiberationSans-Regular.ttf` (`400`) to satisfy `lettering.py`'s weight policy.

## 8. Cleanup

Removed the remote temporary workspace and confirmed zero leftover containers labeled `xrl.run_id=lab-20261227-043529-233567027589-f9b52b`.

### Screenshots

![Coral-270.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-043529-233567027589-f9b52b/screenshots/Coral-270.png?raw=1)
![overview.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-043529-233567027589-f9b52b/screenshots/overview.png?raw=1)
![phrasing-editor.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-043529-233567027589-f9b52b/screenshots/phrasing-editor.png?raw=1)
![sample-frame-lockup.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-043529-233567027589-f9b52b/screenshots/sample-frame-lockup.png?raw=1)
![sample-frame-mid.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-043529-233567027589-f9b52b/screenshots/sample-frame-mid.png?raw=1)
![sample-frame-wipe.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-043529-233567027589-f9b52b/screenshots/sample-frame-wipe.png?raw=1)
![studies-stagger.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-043529-233567027589-f9b52b/screenshots/studies-stagger.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261227-043529-233567027589-f9b52b/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Cinetic Studio 3.1 is an MIT-licensed motion design skill for coding agents that bundles Python/Skia/FFmpeg animation, sound-mastering, and review utilities alongside offline HTML timing and study tools to produce editable 1080p60 launch videos.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Cloned Leonxlnx/cinetic v3.1.0 (37 files, 1.0M skill folder), verified both direct-copy and npx skills CLI discovery, installed the Python/FFmpeg stack in an isolated Ubuntu 24.04 container, and passed the full evals/studio.py check in 5s plus byte-identical release archive verification. Rendered the bundled 5s 1080p60 Jump Coral example in 31s (9.68 fps, 5.6M) and built an original 4s 1080p60 launch brief with synthesized 48 kHz stereo audio in 2.85s (84.21 fps, -14.6 LUFS, 0 review errors). Both offline browser tools (phrasing.html and studies.html) worked cleanly in Chromium with live font loading, WAV waveform scrubbing, and Python code generation.

### Highlights
- Fast deterministic local rendering: original 4s 1920x1080@60fps launch brief rendered in 2.85s (84.21 effective fps) and bundled 5s Jump Coral demo with up to 10x shutter sampling rendered in 31s (9.68 fps).
- Built-in broadcast-grade QA and mastering: stage.finish() hit -14.6 LUFS integrated and -4.9 dBTP true peak on the first attempt, and review.py --strict-cadence validated exact 60/1 fps, bt709 tv range, 0.0 ms A/V offset, and auto-generated contact sheets.
- Reproducible, self-contained packaging: evals/studio.py and evals/release.py produced byte-identical cinetic-studio.zip and cinetic-studio.skill archives (identical SHA-256), and npx skills add --list cleanly discovered both cinetic and cinetic-studio.
- Polished offline browser workflow: phrasing.html loaded a local TTF font and 48 kHz WAV waveform offline, updated word-start frames via keyboard nudging, and emitted valid kinetic.Phrase Python code.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Skill folder size & files | Portable standalone folder | 1.0M (37 files; 18 scripts, 8 HTML assets, 8 references) | Repo shallow clone took 4s (9.8M total, v3.1.0). |
| Python pip dependency install | numpy, scipy, skia-python, uharfbuzz, opencv-python-headless | 117s (numpy 2.5.5, scipy 1.18.1, skia-python 144.1, uharfbuzz 0.57.0, opencv-python-headless [REDACTED_IP]) | Installed into Python 3.12.3 venv using uv. |
| Official eval suite (evals/studio.py) | Passes offline packaging, lettering, encode, and review checks | EXIT 0 in 5s (with --font LiberationSans-Regular.ttf) | Verified 120 progressive frames, stereo AAC, and byte-identical archive SHA-256. |
| Unit tests (unittest discover -s evals) | Test suite passes | 100/105 passed in 4.401s (5 errors from missing DejaVuSans.ttf) | All 5 errors came from example_font(None) not finding DejaVuSans.ttf or Arial.ttf. |
| Bundled 5s 1080p60 render (examples/jump/ink.py --ink Coral) | 300 silent frames at 1920x1080, 60 fps | 31s wall time (9.68 fps), 5.6M (9.31 Mbps), H.264 yuv420p bt709 | Adaptive 1x-10x shutter sampling; passed review.py --strict-cadence --silent with 0 errors. |
| Sample 4s 1080p60 launch brief (Pulse) | Code generation + local video export with ffprobe | 2.85s render (84.21 fps), 4s total, 358K, -14.6 LUFS, -4.9 dBTP, 0.0 ms A/V offset | Uses Phrase.read, g.expose, g.Wipe (3x shutter), stereo 48 kHz AAC; passed review.py --launch --strict-cadence. |

### Self-Healing Fixes
- GitHub archive tarball and BtbN FFmpeg release downloads timed out from inside the remote container.: Transferred the locally cloned repository tarball over SSH and installed static Linux FFmpeg 7.0.2 (with libx264 and ffprobe) from johnvansickle.com in 5s. -> Resolved; repo and FFmpeg/ffprobe 7.0.2 verified cleanly.
- skia-python failed to import due to missing libEGL.so.1 in the minimal Ubuntu container without root apt install permissions.: Downloaded libegl1 and libegl-mesa0 with apt-get download and extracted them via dpkg-deb -x into a userspace /work/.sysroot directory added to LD_LIBRARY_PATH. -> Resolved; all 5 Python dependencies imported cleanly.
- evals/studio.py raised RuntimeError requesting a local sans font because DejaVuSans.ttf was not installed.: Passed --font /usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf. -> Resolved; evals/studio.py exited 0 in 5s with byte-identical archive match.
- sample_launch.py hit ValueError in lettering.py when passing LiberationSans-Bold.ttf (weight 700) to kt.title.: Switched kt.title calls to LiberationSans-Regular.ttf (weight 400). -> Resolved; rendered 4s 1080p60 MP4 cleanly with 0 review errors.

### Setup Caveats & Gotchas
- Minimal Ubuntu containers require libegl1/libegl-mesa0 (noted in docs/studio.md); importing skia-python fails with ImportError: libEGL.so.1 until installed or extracted into LD_LIBRARY_PATH.
- evals/studio.py and 5 unit tests in evals/ look only for DejaVuSans.ttf, Arial.ttf, or Windows arial.ttf when --font is omitted; hosts with only Liberation Sans must pass --font explicitly to evals/studio.py.
- lettering.py enforces a strict regular/medium weight policy and rejects bold fonts (e.g., LiberationSans-Bold.ttf raises ValueError: Liberation Sans at 700. Use regular or medium for new copy.).
- review.py treats missing audio as an error by default; pass --silent when reviewing intentionally silent renders such as examples/jump/ink.py.

### Quote Tweet Draft
> Cinetic 3.1 gives coding-agent devs a local way to code 1080p60 launch videos. My 4s clip with audio rendered in 2.85s (84.21 fps) at -14.6 LUFS; just add libegl1 on minimal Ubuntu.
> 
> Full test log & gotchas: https://github.com/lauzhihao/x-repro-lab/issues/55
