# Hands-On Evaluation Plan: `xyong934-gif/vocaloid-denpa-mv-skill`

## Target Node & Container Environment
- **Execution Node**: `ubuntu_rtx5060` (NVIDIA GeForce RTX 5060 8GB)
- **Container Image**: `local/claude-tokyo:ubuntu24` (disposable container labeled `xrl.run_id=lab-20261201-132419-116450578694-a18d88`, `--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, mounted at `/work`)
- **Pre-installed / Self-Healed Tools**:
  - Pre-installed in image: Node.js (`v18.19.1`), Google Chrome (`157.0.8103.78`), Python 3, `curl`, `tar`, Noto CJK JP/SC fonts.
  - Self-healing inside disposable `/work`: fetch repository tarball via `curl` (image lacks `git`) and static Linux x86_64 GPL `ffmpeg`/`ffprobe` binary from `BtbN/FFmpeg-Builds` via `curl` + Python `tarfile`/`lzma` (image lacks `ffmpeg` and `xz`).

## Deployment & Verification Steps
1. **Repository & Skill Installation Check**:
   - Download and extract `xyong934-gif/vocaloid-denpa-mv-skill` into `/work/repo`.
   - Copy `skills/vocaloid-denpa-mv` to `/work/installed-skills/vocaloid-denpa-mv`.
   - Verify zero `package.json` / `node_modules` dependencies and inspect file layout.
2. **Audio Analysis & Beat-Locked Splicing (`analyze_and_splice_audio.js`)**:
   - Synthesize deterministic ground-truth stereo 44.1kHz WAV tracks: `song_156bpm.wav` (90.0s, 156.00 BPM, intro hook + verse + chorus drop + outro) and `song_15823bpm.wav` (30.0s, 158.23 BPM).
   - Run full-track BPM/spectrum/waveform analysis (`Test A`) and `158.23 BPM` precision check (`Test B` to verify actual `0.05` BPM step vs claimed `0.01` precision).
   - Run single-cut beat-locked equal-power crossfade splice (`Test C`, `0.00-4.615,27.692-83.077`, 30ms crossfade) outputting `final_audio_60s.wav` and `audio_analysis.json`, then verify duration, sample continuity around splice, and JSON schema.
3. **Browser Engine & Choreography Assembly (`denpa_sprite_engine.js`, `vocaloid_mg_engine.js`, `render.html`)**:
   - Generate a clean 800×800 chibi mascot image (`char_base.png`) on pure white background to exercise `makeCutout` (exterior BFS cutout) and `makeNeonSprite` (neon inversion).
   - Wire `render.html` implementing the HTTP protocol expected by `render_denpa_mv.js` (`/save_keyframes`, `/frames?count=`, `/done`) and choreograph all 14 distinct scenes (S00–S13), 6 typography styles, 9 dual-buffer transitions, micro-impact RGB glitch bursts, global HUD, and adaptive watermark.
4. **Storyboard & Full 1080p Rendering (`render_denpa_mv.js`)**:
   - Render 4×4 16-panel storyboard (`--keyframes` -> `storyboard_16.png`).
   - Render full 60s 1080p MP4 with GPU passthrough (`h264_nvenc` auto-detected on RTX 5060) and verify via `ffprobe` and 4-frame decoded QA image (`qa_encoded_4.png`).
   - Test CPU-only container without GPU passthrough to verify `pickEncoder` auto-detection behavior and `--encoder libx264` 5-second fallback render speed/output.
5. **Visual QA & Cleanup**:
   - Inspect `storyboard_16.png` and `qa_encoded_4.png` locally.
   - Clean up remote `/tmp/xrl-lab-20261201-132419-116450578694-a18d88` and verify no containers remain.

## Expected Observable Behavior
- Zero `npm install` needed; both Node CLI scripts and Headless Chromium canvas engines execute cleanly inside the sandbox.
- `analyze_and_splice_audio.js` produces beat-locked spliced WAV (~59.97s) with zero clipping and full 24-band Goertzel + 64-point waveform JSON.
- `render_denpa_mv.js` renders crisp `1920x1080` storyboard and full 60s `h264_nvenc` MP4, while exposing real-world setup caveats (no starter `render.html` template, BPM step quantization, and CPU-only `h264_nvenc` auto-detect issue when FFmpeg binary advertises `h264_nvenc`).
