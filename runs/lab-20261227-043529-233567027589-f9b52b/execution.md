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
