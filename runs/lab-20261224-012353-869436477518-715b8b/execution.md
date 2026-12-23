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
