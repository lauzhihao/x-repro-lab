# Godot Engine: Open-Source 2D and 3D Game Engine

- **Run ID (`run_id`)**: `lab-20261224-012353-869436477518-715b8b`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/0xmurasame/status/2135780869436477518
- **Author**: [@0xmurasame](https://x.com/0xmurasame)
- **Topic**: Godot Engine: Open-Source 2D and 3D Game Engine
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-23T17:23:02.151Z` -> Finished `2026-12-23T17:34:19.188Z` (**11.3 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `godotengine/godot` (github_repo)
- **Verification Goal**: Run Godot Engine locally (via official Linux binary or source build) in a headless container and verify execution of a scriptable 2D or 3D scene from a sample or demo project.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.91 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.88 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.06 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.07 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.10 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.05 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# Evaluation Plan: `godotengine/godot` (`lab-20261224-012353-869436477518-715b8b`)

## Target Repository
- **Primary Repo**: `godotengine/godot` (latest stable release `4.8-stable`, published `2026-12-10T19:16:23Z`, 122,784 GitHub stars, MIT license)
- **Companion Repo**: `godotengine/godot-demo-projects` (official 2D and 3D sample projects)
- **Official Binary Artifact**: `Godot_v4.8-stable_linux.x86_64.zip` (66,987,858 bytes)

## Execution Environment
- **Node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`, NVIDIA GeForce RTX 5060 8,151 MiB)
- **Isolation**: Disposable Docker container using `local/claude-tokyo:ubuntu24` (`User=1000:1000`, overriding default entrypoint with `bash -lc`)
- **Container Flags**:
  `--rm --name xrl-lab-20261224-012353-869436477518-715b8b --label xrl.run_id=lab-20261224-012353-869436477518-715b8b --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -v /tmp/xrl-lab-20261224-012353-869436477518-715b8b:/work -w /work` (with `--gpus all` for GPU/render verification if compatible)
- **Workspace**: `/tmp/xrl-lab-20261224-012353-869436477518-715b8b` (cleaned up before exit)

## Verification Steps
1. **Toolchain Probe & Binary Download**: Check available container tools (network, archive, git, X11/GL/Vulkan, build tools), download and extract `Godot_v4.8-stable_linux.x86_64.zip`, inspect shared library linkage (`ldd`), verify `--version`, and benchmark cold/warm `--headless --quit` startup latency.
2. **Source Repository Footprint & Build Prerequisites**: Shallow-clone `godotengine/godot` (`--depth=1`), measure disk usage, inspect top-level structure and `SConstruct`, and record available C++/SCons build tooling.
3. **Custom Scriptable 3D + 2D Scene Verification**: Author a text-format `.tscn` scene combining a 3D physics world (floor, falling sphere, tilted crate, sky/environment, directional light, camera) and a `CanvasLayer`/`Node2D` HUD subtree with an attached GDScript (`main_3d.gd`) using signals and `_physics_process`. Run headlessly with `--fixed-fps 60`, measure wall-clock time and peak RSS, verify gravity drop, collision/signal firing, and clean exit. Also test a standalone `SceneTree` script via `--headless --script`.
4. **Official Demo Projects**: Sparse-checkout one canonical 2D demo and one canonical 3D demo from `godotengine/godot-demo-projects`, inspect `project.godot` version metadata, run `--headless --import` and `--headless --quit-after 60`, and record timings, warnings, and exit codes.
5. **Offscreen 3D Render Capture**: Attempt offscreen frame rendering via Xvfb (OpenGL3 and/or Vulkan if libraries and ICDs are available in the container), save a rendered PNG screenshot, and validate its dimensions and pixel content.

## Expected Observable Behavior & Metrics
- Download time, zip size, extracted binary size, shared-library readiness
- Cold and warm headless startup times (ms)
- Shallow source clone size and build prerequisites
- Physics drop accuracy (`y=5.0` sphere settling near `y≈0.6`), custom signal dispatch, wall time, and peak RSS
- Official 2D/3D demo import time, 60-frame headless execution time, warnings/compatibility notes, and exit codes
- Optional offscreen rendered PNG artifact from the 3D test scene

## 3. Execution Log & Self-Healing

# Execution Log: `godotengine/godot` (`lab-20261224-012353-869436477518-715b8b`)

- **Target Repo**: `godotengine/godot` (latest stable release `4.8-stable`, published `2026-12-10T19:16:23Z`, 122,784 stars, MIT license)
- **Companion Repo**: `godotengine/godot-demo-projects` (`master`, `2d/dodge_the_creeps`, `3d/squash_the_creeps`, `3d/kinematic_character`)
- **Node & Container**: `ubuntu_rtx5060` (`ubuntu-rtx5060`, NVIDIA GeForce RTX 5060, driver `580.159.03`, `8151 MiB`), disposable Docker container `local/claude-tokyo:ubuntu24` (`--rm --gpus all --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`)

---

## 1. Host & Release Metadata Check

Queried GitHub API for latest release and repo metadata:

```text
NVIDIA GeForce RTX 5060, 8151 MiB
LATEST_TAG: 4.8-stable
published: 2026-12-10T19:16:23Z
Godot_v4.8-stable_linux.x86_64.zip 66987858
godot stars: 122784 license: MIT
demos default_branch: master size_kb: 436312
```

Inspected `local/claude-tokyo:ubuntu24` image metadata (`User=1000:1000`, `Cmd=[/usr/local/bin/chrome-entrypoint]`), so all commands overrode the default command via `bash -lc`.

---

## 2. Container Probe & Official Binary Download (with Self-Healing)

Confirmed `--gpus all` works cleanly alongside `--cap-drop=ALL --security-opt=no-new-privileges`:

```text
GPU_TEST_OK
NVIDIA GeForce RTX 5060, 580.159.03, 8151 MiB
GPU_MODE=with_gpu
Linux cba74ab7240a 7.0.0-44-generic #44~24.04.1-Ubuntu SMP PREEMPT_DYNAMIC Tue Nov 10 [REDACTED_IP] UTC 2 x86_64 x86_64 x86_64 GNU/Linux
curl: /usr/bin/curl
wget: /usr/bin/wget
unzip: MISSING
git: MISSING
python3: /usr/bin/python3
xvfb-run: /usr/bin/xvfb-run
Xvfb: /usr/bin/Xvfb
glxinfo: MISSING
vulkaninfo: MISSING
ldd: /usr/bin/ldd
/usr/bin/time: MISSING
nvidia-smi: /usr/bin/nvidia-smi
scons: MISSING
g++: MISSING
clang++: MISSING
```

**Self-healing #1 (download stall inside container)**: Downloading `Godot_v4.8-stable_linux.x86_64.zip` directly inside `local/claude-tokyo:ubuntu24` stalled at `704,512` bytes after 180 seconds; a follow-up 2 MB range probe returned `tokyo_http=302 size=0` and timed out after 10 seconds. Cancelled the stalled container, downloaded the official zip on local macOS in `13.468s`, and transferred it via `scp` into `/work/godot_bin/`.

```text
http=200 size=66987858 speed_bps=4981527
wall_s=13.468 bytes=66987858
```

**Self-healing #2 (missing `unzip` and `git` inside container)**: Extracted the zip using Python's built-in `zipfile` module (`0.477s`), and performed source/demo `git` clones locally before transferring the demo subsets to `/work/godot-demos`.

---

## 3. Binary Verification, Linkage & Headless Startup Latency

```text
zip_entries= ['Godot_v4.8-stable_linux.x86_64']
extract_wall_s=0.477
total 197M
-rwxr-xr-x 1 claude claude 133M Dec 23 17:30 Godot_v4.8-stable_linux.x86_64
-rw-r--r-- 1 claude claude  64M Dec 23 17:30 Godot_v4.8-stable_linux.x86_64.zip
=== VERSION ===
4.8.stable.official.6b1d9928d
=== LDD ===
	linux-vdso.so.1 (0x00007cb28f501000)
	libm.so.6 => /lib/x86_64-linux-gnu/libm.so.6 (0x00007cb28f40b000)
	libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x00007cb2869ed000)
	/lib64/ld-linux-x86-64.so.2 (0x00007cb28f503000)
=== LDD MISSING ===
NONE
=== STARTUP BENCH ===
cold: rc=0 wall_ms=450.9 stdout='Godot Engine v4.8.stable.official.6b1d9928d - https://godotengine.org' stderr=''
warm1: rc=0 wall_ms=431.9 stdout='Godot Engine v4.8.stable.official.6b1d9928d - https://godotengine.org' stderr=''
warm2: rc=0 wall_ms=444.3 stdout='Godot Engine v4.8.stable.official.6b1d9928d - https://godotengine.org' stderr=''
warm3: rc=0 wall_ms=433.5 stdout='Godot Engine v4.8.stable.official.6b1d9928d - https://godotengine.org' stderr=''
children_max_rss_kb=229700
```

Only `libm.so.6` and `libc.so.6` are dynamically linked at load time (`NONE` missing); rendering/audio backends are loaded dynamically as needed.

---

## 4. Source Repository Footprint & Build Prerequisites

Shallow-cloned `godotengine/godot` (`--depth=1`) on local macOS:

```text
godot_clone rc=0 wall_s=26.96
525M	godot-src
tracked_file_count_approx= 14500
```

From `version.py` on `master`, development is already at `4.9.0-dev`. `SConstruct` enforces:

```python
EnsureSConsVersion(4, 4)
EnsurePythonVersion(3, 10)
```

Top-level modules include `gdscript`, `godot_physics_2d`, `godot_physics_3d`, `jolt_physics`, `gltf`, `fbx`, `lightmapper_rd`, `navigation_2d`, `navigation_3d`, `multiplayer`, `openxr`, `webrtc`, `websocket`, `mono`, and others. Source compilation was skipped because `scons`/`g++` are absent in the disposable container and official prebuilt binaries are the primary release artifact.

---

## 5. Custom Scriptable Unified 3D + 2D Scene Verification

Authored a plain-text Godot 4.8 project (`/work/custom_scene_test/`) with `project.godot`, `main_3d.tscn`, and `main_3d.gd`:
- 3D world: `WorldEnvironment` (procedural sky), shadow-casting `DirectionalLight3D`, `Camera3D`, `StaticBody3D` ground (`12x0.5x12` at `y=-0.25`), bouncy cyan `RigidBody3D` sphere (radius `0.6`, initial `y=5.0`, `contact_monitor=true`), and tilted orange `RigidBody3D` crate (`1x1x1`, initial `y=3.2`).
- 2D overlay in the same scene tree: `CanvasLayer` → `Hud2D` (`Node2D`) → `StatusLabel` (`Label`).
- GDScript defines custom `signal impact_detected(body_name: String, tick: int, y_pos: float)`, connects `body_entered` signals, tracks drop/bounce metrics over 120 physics ticks (`2.000s` simulated time at 60 Hz), and exits cleanly with code `0`.

### Headless run WITH `--fixed-fps 60` (uncapped simulation speed)

```text
rc=0 wall_ms=194.8 max_rss_kb=137320
Godot Engine v4.8.stable.official.6b1d9928d - https://godotengine.org

READY physics_3d_engine=DEFAULT node_count=17 hud_2d_valid=true sphere_y0=5.000 crate_y0=3.200
SIGNAL impact_detected body=crate<-Ground tick=44 y=0.688
SIGNAL impact_detected body=Ground tick=59 y=0.652
SUMMARY status=VERIFICATION_PASS ticks=120 sim_s=2.000 wall_ms=4.84 sphere_y0=5.000 sphere_min_y=0.486 sphere_final_y=0.556 crate_y0=3.200 crate_min_y=0.488 crate_final_y=0.495 sphere_contacts=1 crate_contacts=1 signal_fired=2 first_impact_tick=59 first_impact_y=0.652 node_count=17
```

### Headless run WITHOUT `--fixed-fps 60` (real-time pacing observed)

When invoked without `--fixed-fps 60` (during a probe call with an unrecognized `--eval` flag), Godot ran the main scene paced to real time:

```text
SUMMARY status=VERIFICATION_PASS ticks=120 sim_s=2.000 wall_ms=1994.77 sphere_y0=5.000 sphere_min_y=0.486 sphere_final_y=0.556 crate_y0=3.200 crate_min_y=0.488 crate_final_y=0.495 sphere_contacts=1 crate_contacts=1 signal_fired=2 first_impact_tick=59 first_impact_y=0.652 node_count=17
```

Same deterministic simulation result (`4.84 ms` uncapped with `--fixed-fps 60` vs `1994.77 ms` real-time paced — ~412x faster when uncapped).

### Standalone `SceneTree` script (`--headless --script /work/standalone_check.gd`)

```text
rc=0 wall_ms=434.5 max_rss_kb=230928
STANDALONE_SCRIPT_PASS {"engine":"4.8-stable (official)","rotated_x":3.0,"rotated_z":-1.0} elapsed_us=23
```

### Physics default probe (`physics_probe.gd` & `sphere_y_check.gd`)

```text
DEFAULT_PHYSICS_3D_SETTING=DEFAULT
PHYSICS_SERVER_3D_CLASS=PhysicsServer3D
JOLT_PROP_EXISTS=true
sphere_pos=(-0.4, 5.0, 0.0) shape_radius=0.60000002384186 margin=0.03999999910593
ground_pos=(0.0, -0.25, 0.0) box_size=(12.0, 0.5, 12.0) margin=0.03999999910593
```

Exit teardown from `sphere_y_check.gd` (which instantiated the scene without freeing it) listed `P11GodotBody3D` and `P12GodotShape3D` RIDs, confirming `DEFAULT` resolves to `GodotPhysics3D` even though `jolt_physics` is compiled in and exposes `physics/jolt_physics_3d/simulation/velocity_steps`.

---

## 6. Official Demo Projects (`godotengine/godot-demo-projects`)

Sparse-cloned (`--depth=1 --filter=blob:none --sparse`) locally in `5.90s` + `4.63s` checkout (`2d/dodge_the_creeps` `2.2M`, `3d/squash_the_creeps` `2.2M`, `3d/kinematic_character` `684K`), then transferred into the container and tested both **before** and **after** `--headless --import`:

| Demo | `features` | Pre-import `--quit-after 10` | `--headless --import` | Post-import `--quit-after 60` |
|---|---|---|---|---|
| `2d/dodge_the_creeps` | `4.7` (`gl_compatibility`) | `rc=0`, `283.3 ms`, `150` stderr lines (`invalid UID` warnings) | `rc=0`, `2845.9 ms`, `0` stderr lines | `rc=0`, `612.0 ms`, `0` stderr lines |
| `3d/squash_the_creeps` | `4.7` (`default`) | `rc=0`, `243.2 ms`, `68` stderr lines (missing `.oggvorbisstr` import) | `rc=0`, `1940.7 ms`, `0` stderr lines | `rc=0`, `613.4 ms`, `4` stderr lines (`4 ObjectDB instances` leaked at exit) |
| `3d/kinematic_character` | `4.7` (`default`) | `rc=1`, `145.6 ms`, `136` stderr lines (`invalid UID` warnings) | `rc=0`, `1948.1 ms`, `6` stderr lines (old surface format upgrade notice) | `rc=0`, `611.6 ms`, `6` stderr lines (same upgrade notice) |

Running `--headless --import` prior to headless execution eliminates missing-resource failures and reduces noisy UID warnings dramatically.

---

## 7. Offscreen 3D Visual Render Capture (Xvfb: Vulkan Forward+ RTX 5060 & OpenGL3)

Container graphics libraries confirmed present: `libvulkan.so.1`, `libGL.so.1`, `libX11.so.6`, `libXrandr.so.2`, `libXinerama.so.1`, `libXi.so.6`, `libXcursor.so.1`, and `nvidia_icd.json`.

Added `capture_frame.gd` / `render_capture.tscn` to capture frame 52 at `1280x720` via `RenderingServer.frame_post_draw` and `save_png()`.

Initial runs without `--audio-driver Dummy` succeeded on both drivers but emitted PulseAudio/ALSA errors (`libpulse.so.0: cannot open shared object file`, `ALSA lib ... cannot find card '0'`) before falling back to the dummy audio driver. Passing `--audio-driver Dummy` eliminated **all** stderr output:

```text
driver=vulkan rc=0 wall_ms=5853.0 stderr_lines=0
  Vulkan 1.4.312 - Forward+ - Using Device #0: NVIDIA - NVIDIA GeForce RTX 5060
  RENDER_ADAPTER name=NVIDIA GeForce RTX 5060 api=1.4.312 vendor=NVIDIA
  PHYSICS_SERVER_CLASS=PhysicsServer3D PHYSICS_SETTING=DEFAULT
  CAPTURE_RESULT err=0 size=1280x720 sphere_y=1.489 crate_y=0.512
driver=opengl3 rc=0 wall_ms=3431.7 stderr_lines=0
  OpenGL API 4.5 (Core Profile) Mesa 25.2.8-0ubuntu0.24.04.5 - Compatibility - Using Device: Mesa - llvmpipe (LLVM 20.1.2, 256 bits)
  RENDER_ADAPTER name=llvmpipe (LLVM 20.1.2, 256 bits) api=4.5 (Core Profile) Mesa 25.2.8-0ubuntu0.24.04.5 vendor=Mesa
  PHYSICS_SERVER_CLASS=PhysicsServer3D PHYSICS_SETTING=DEFAULT
  CAPTURE_RESULT err=0 size=1280x720 sphere_y=1.489 crate_y=0.512
```

Saved and visually verified screenshot:
- `/tmp/xrl-lab-20261224-012353-869436477518-715b8b/out/screenshots/godot_3d_scene_vulkan_rtx5060.png` (`199,662` bytes, `1280x720`, 8-bit RGB) — shows procedural sky, dark horizon, slate ground plane, glossy cyan falling sphere casting shadow mid-bounce, settled orange crate with shadow, and crisp top-left 2D `CanvasLayer` label.

An attempted 120-frame capture of `3d/squash_the_creeps` with an injected autoload script hit the 45-second timeout after initializing Vulkan Forward+ on the RTX 5060 and was not saved.

---

## 8. Cleanup

Removed `/tmp/xrl-lab-20261224-012353-869436477518-715b8b` on `ubuntu-rtx5060` and verified no containers labeled `xrl.run_id=lab-20261224-012353-869436477518-715b8b` remained running or exited.

### Screenshots

![godot_3d_scene_vulkan_rtx5060.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261224-012353-869436477518-715b8b/screenshots/godot_3d_scene_vulkan_rtx5060.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261224-012353-869436477518-715b8b/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Godot Engine is a free MIT-licensed cross-platform 2D and 3D game engine with human-readable text scenes, GDScript scripting, built-in physics, and headless CLI execution for developers and automated simulation pipelines.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Downloaded official Godot 4.8-stable Linux x86_64 binary (64 MB zip, 133 MB single executable) and ran it inside a locked-down GPU container on ubuntu_rtx5060. Verified custom unified 3D+2D physics scenes headlessly (120 ticks / 2.0s sim in 4.84 ms uncapped), sparse-cloned and ran three official 2D/3D demo projects cleanly after --import, and rendered a 1280x720 Vulkan 1.4.312 Forward+ 3D frame on the NVIDIA GeForce RTX 5060 with zero stderr errors.

### Highlights
- Self-contained 133 MB Linux binary (64 MB zip) links only libm and libc at load time, starts headlessly in 431.9-450.9 ms, and passes standalone GDScript execution in 434.5 ms (23 us script logic).
- Custom unified 3D+2D physics scene (.tscn + GDScript signals) simulated 120 ticks (2.0s at 60 Hz) in 4.84 ms wall time (~412x real-time) with --fixed-fps 60 and 134 MiB peak RSS.
- Offscreen Xvfb rendering succeeded cleanly on both Vulkan 1.4.312 Forward+ (NVIDIA GeForce RTX 5060, 5853.0 ms, 0 stderr) and OpenGL3 Compatibility (Mesa llvmpipe, 3431.7 ms, 0 stderr) when paired with --audio-driver Dummy.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Official Linux binary size (4.8-stable) | Official binary download | 66,987,858 bytes zipped (64 MB); 133 MB extracted | Extracts in 0.477s; only libm.so.6 and libc.so.6 required via ldd |
| Headless startup latency (--headless --quit) | Scriptable headless engine | 450.9 ms cold; 431.9-444.3 ms warm | Peak child RSS 229,700 KB; zero stderr |
| Custom 3D+2D physics simulation (120 ticks / 2.0s) | Scriptable 2D and 3D scenes | 4.84 ms internal wall time (194.8 ms total process) with --fixed-fps 60; 1994.77 ms without | Sphere dropped y=5.000 -> 0.556 (first impact tick 59); crate y=3.200 -> 0.495; 2 signals fired; peak RSS 137,320 KB |
| Official demo import and 60-frame headless run | Run official demo projects | dodge_the_creeps (2D): 2845.9 ms import / 612.0 ms run (0 stderr); squash_the_creeps (3D): 1940.7 ms / 613.4 ms; kinematic_character (3D): 1948.1 ms / 611.6 ms | All 3 demos exit rc=0 after --headless --import; demo repo features tag is 4.7 |
| Offscreen 1280x720 3D render (52 frames, Xvfb) | 3D rendering engine | Vulkan 1.4.312 Forward+ (RTX 5060): 5853.0 ms, 0 stderr; OpenGL3 (llvmpipe): 3431.7 ms, 0 stderr | Identical physics state at frame 52 (sphere_y=1.489, crate_y=0.512) with --audio-driver Dummy |
| Source repo shallow clone (master 4.9.0-dev) | Clone and compile from source | 525 MB disk, ~14,500 files, 26.96s clone | SConstruct requires SCons >= 4.4 and Python >= 3.10; source build skipped |

### Self-Healing Fixes
- Downloading Godot_v4.8-stable_linux.x86_64.zip inside local/claude-tokyo:ubuntu24 stalled at 704 KB after 180s and a range probe timed out after HTTP 302.: Cancelled the stalled container, downloaded the official release archive locally (13.468s at 4.98 MB/s), and transferred it into the remote /work directory via scp. -> Resolved; archive extracted and verified cleanly inside the GPU container.
- Container image local/claude-tokyo:ubuntu24 lacks `unzip` and `git` (and `--cap-drop=ALL` non-root prevents installing packages).: Extracted the binary archive using Python's `zipfile` module and performed shallow/sparse git clones locally before streaming the selected demo folders into /work. -> Resolved; all binary, source inspection, and demo tests completed without modifying the image.
- Initial Xvfb rendering runs emitted PulseAudio/ALSA missing-device errors before falling back to dummy audio.: Added `--audio-driver Dummy` to Godot render invocations. -> Resolved; both Vulkan Forward+ and OpenGL3 renders exited rc=0 with 0 stderr lines.

### Setup Caveats & Gotchas
- Running freshly cloned official demos headlessly before `--headless --import` triggers 68-150 stderr warnings/errors (missing `.godot/imported` assets and invalid UIDs) and causes `3d/kinematic_character` to exit with rc=1.
- Windowed/Xvfb runs inside minimal Linux containers without PulseAudio/ALSA emit audio init errors unless `--audio-driver Dummy` is passed.
- In Godot 4.8-stable, `--headless` without `--fixed-fps` paces physics to wall real-time (~1995 ms for 2.0s sim), whereas adding `--fixed-fps 60` runs uncapped (~4.8 ms for 2.0s sim); also `physics/3d/physics_engine=DEFAULT` still resolves to GodotPhysics3D unless explicitly switched to Jolt Physics.
- Official `godot-demo-projects` master branch still declares `features=4.7`; `3d/kinematic_character` emits old mesh surface upgrade warnings and `3d/squash_the_creeps` logs 4 leaked ObjectDB instances at exit on 4.8-stable.

### Quote Tweet Draft
> Godot 4.8 lets game devs and sim builders run scriptable 2D/3D scenes from one 133 MB binary. Pass --fixed-fps 60 in headless mode, or a 2s physics sim paces to ~1995 ms instead of 4.84 ms.
> 
> Full hands-on test log & gotchas in the reply below.
