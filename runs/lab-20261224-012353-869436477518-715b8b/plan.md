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
