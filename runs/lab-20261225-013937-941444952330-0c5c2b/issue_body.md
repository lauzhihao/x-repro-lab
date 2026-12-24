# OxyBrush: open-source Rust 3D digital sculpting application

- **Run ID (`run_id`)**: `lab-20261225-013937-941444952330-0c5c2b`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/hsianghui/status/2135899941444952330
- **Author**: [@hsianghui](https://x.com/hsianghui)
- **Topic**: OxyBrush: open-source Rust 3D digital sculpting application
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-24T17:39:01.929Z` -> Finished `2026-12-24T18:03:19.028Z` (**24.3 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `crisprintsstuff/OxyBrush` (github_repo)
- **Verification Goal**: Clone crisprintsstuff/OxyBrush in an isolated container, build it with the specified Rust toolchain, execute available tests or headless CLI/MCP/export checks, and verify core functionality (such as WASM/native build success, mesh/print tool checks, and STL/OBJ/3MF export) without requiring GUI focus stealing.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.96 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.97 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.91 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.06 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.09 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.10 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# OxyBrush Hands-On Verification Plan

- **Run ID**: `lab-20261225-013937-941444952330-0c5c2b`
- **Target Repository**: `https://github.com/crisprintsstuff/OxyBrush` (`v5.6.1`, Rust workspace, 15 crates, `edition = "2024"`, `rust-toolchain.toml` pinned to `1.99.1`)
- **Execution Node**: `ubuntu_rtx5060` (remote Linux host) inside a disposable Docker container using `local/claude-tokyo:ubuntu24`
- **Container Isolation**: `--rm --label xrl.run_id=lab-20261225-013937-941444952330-0c5c2b --name xrl-lab-20261225-013937-941444952330-0c5c2b --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -u 0:0 -v /tmp/xrl-lab-20261225-013937-941444952330-0c5c2b:/work -w /work`

## Steps

1. **Bootstrap disposable sandbox**: Start the detached container, install Ubuntu build and headless rendering dependencies (`git`, `build-essential`, `pkg-config`, `libxkbcommon-x11-0`, `libwayland-dev`, `mesa-vulkan-drivers`, `zip`, `unzip`), and install Rust `1.99.1` via `rustup` with `rustfmt`, `clippy`, and `wasm32-unknown-unknown` target into `/work/.rustup` and `/work/.cargo`.
2. **Clone and inspect static claims**: Shallow-clone `crisprintsstuff/OxyBrush` into `/work/OxyBrush`, record commit SHA and disk size, inspect brush list (claimed 21 brushes), 3D print tools (`print3d.rs`), poly-edit/retopology modules, and run `python3 scripts/check_corpus_ip.py`.
3. **Run workspace tests**: Execute `cargo test --workspace` (throttling concurrency if `--pids-limit=256` triggers thread limits) and record pass/fail/ignored counts per crate.
4. **Build release binaries & run benchmarks**: Build `oxybrush-cli` and `oxybrush` in `--release --locked` mode, record build times and binary sizes, and execute official benchmarks (`dab_timing`, `dense_stroke -- 1m draw`, `multires_timing`, `topo_timing`).
5. **Verify headless CLI, exports & MCP server**: Test `oxybrush-cli mcp` over stdio JSON-RPC (after checking `transport.rs` framing), list and call tools, and exercise `oxybrush-cli` `info`, `convert` (STL, OBJ, 3MF, GLB with meshopt), `remesh`, and `decimate`. Validate `.3mf` OPC XML archive structure.
6. **Test Blender bridge**: Inspect `integrations/blender/README.md` and run `integrations/blender/test_bridge.py`.
7. **Build WASM web preview**: Install `wasm-bindgen-cli 0.2.130`, run `scripts/build_web_preview.sh /work/web-preview`, and record raw/gzipped `.wasm` sizes.
8. **Headless Vulkan render smoke test**: Run `oxybrush --demo --screenshot /work/oxybrush_demo.png` under `xvfb-run` with Mesa Lavapipe software Vulkan (plus `oxy-render --example mesh_capacity -- smoke` if fast), copy the PNG to local `out/screenshots/`, and verify image rendering.
9. **Cleanup & reporting**: Remove the disposable container and remote temporary directory, then write `execution.md` and `result.json` with exact observed outputs and zero sensitive data.

## Expected Observable Behavior

- Clean Rust `1.99.1` compilation of both native binaries and `wasm32-unknown-unknown` target with `unsafe_code = "forbid"`.
- Passing unit/integration tests across headless crates (`oxy-mesh`, `oxy-sculpt`, `oxy-topo`, `oxy-vdb`, `oxy-io`, `oxy-mcp`, `oxy-cli`, `oxy-plugin`).
- Valid non-empty STL, OBJ, 3MF, and GLB exports generated headlessly.
- Working stdio MCP handshake, tool discovery, and deterministic tool execution.
- Passing Blender bridge tests and non-blank rendered demo screenshot on software Vulkan.

## 3. Execution Log & Self-Healing

# OxyBrush Hands-On Execution Log

- **Run ID**: `lab-20261225-013937-941444952330-0c5c2b`
- **Repository**: `https://github.com/crisprintsstuff/OxyBrush` (`v5.6.1`, commit `7c93ca843441595e18bb5e838f27799a6496ad35`)
- **Node**: `ubuntu_rtx5060` (disposable `local/claude-tokyo:ubuntu24` container, `--cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`)
- **Date (UTC)**: `2026-12-24`

## 1. Repository Metadata & Release Assets

Queried GitHub API before building:

- Default branch: `main`, stars: `70`, GitHub repo size: `210163` KB (~205 MB full history)
- Workspace version: `5.6.1`, Rust edition `2024`, pinned toolchain `1.99.1` (`rustfmt`, `clippy`), workspace lint `unsafe_code = "forbid"`
- Crates (`15`): `oxy-app`, `oxy-cli`, `oxy-doc`, `oxy-history`, `oxy-io`, `oxy-mcp`, `oxy-mesh`, `oxy-plugin`, `oxy-render`, `oxy-sculpt`, `oxy-topo`, `oxy-update`, `oxy-vdb`, `oxy-web`, `oxy-ztl`
- Latest release (`v5.6.1`, published `2026-12-22T04:07:38Z`) assets:
  - `OxyBrush-5.6.1-blender-extension.zip`
  - `OxyBrush-5.6.1-linux-x86_64.flatpak`
  - `OxyBrush-5.6.1-linux-x86_64.tar.gz`
  - `OxyBrush-5.6.1-macos-universal.dmg`
  - `OxyBrush-5.6.1-web-wasm.zip`
  - `OxyBrush-5.6.1-windows-x86_64-portable.zip`
  - `OxyBrush-5.6.1-windows-x86_64-setup.exe`
  - `SHA256SUMS.txt`

## 2. Container Setup & Self-Healing

1. Launched disposable container with `-u 0:0` and `sleep 7200` (overriding the image's default desktop entrypoint and UID 1000).
2. **Self-healing #1 (APT permissions under `--cap-drop=ALL`)**: Default `apt-get` failed with `Permission denied` on `/var/cache/apt/archives/partial`, and writing `/work/apt` as UID 0 failed because `/work` is owned by UID 1000 while capabilities are dropped. Recreated the disposable container cleanly and directed APT cache and list paths to `/tmp/apt`:

```bash
mkdir -p /tmp/apt/archives/partial /tmp/apt/lists/partial
apt-get -o APT::Sandbox::User=root -o Dir::Cache=/tmp/apt -o Dir::Cache::archives=/tmp/apt/archives -o Dir::State::lists=/tmp/apt/lists update
DEBIAN_FRONTEND=noninteractive apt-get -o APT::Sandbox::User=root -o Dir::Cache=/tmp/apt -o Dir::Cache::archives=/tmp/apt/archives -o Dir::State::lists=/tmp/apt/lists install -y --no-install-recommends git build-essential pkg-config libxkbcommon-x11-0 libwayland-dev mesa-vulkan-drivers zip unzip
```

Installed in `23s`:
```text
git version 2.43.0
gcc (Ubuntu 13.3.0-6ubuntu2~24.04.2) 13.3.0
1.8.1
```

3. **Self-healing #2 (slow official Rust download & GitHub timeout inside container)**: The default `rustup` installer stalled for 5 minutes. Probing download speeds showed the official Rust host timed out at ~1.7 KB/s and GitHub timed out inside the container, whereas USTC Rust mirror reached ~36.5 MB/s and `rsproxy.cn` reached ~22.1 MB/s. Installed Rust `1.99.1` via the USTC mirror in `15s`, configured Cargo to use the `rsproxy-sparse` index, and shallow-cloned `crisprintsstuff/OxyBrush` locally then streamed it into the container via `tar` over SSH.

```text
rustc 1.99.1 (58cf8f9c3 2026-10-13)
cargo 1.99.1 (5f94df478 2026-08-27)
wasm32-unknown-unknown
x86_64-unknown-linux-gnu
```

Shallow clone:
```text
7c93ca843441595e18bb5e838f27799a6496ad35
49M	/tmp/xrl-lab-20261225-013937-941444952330-0c5c2b/OxyBrush
```

## 3. Static Verification of Repository Claims

- **CI corpus IP guard**:
```bash
python3 scripts/check_corpus_ip.py
```
```text
corpus IP check passed (0 registered synthetic ZBrush file(s))
```

- **Brushes (`crates/oxy-sculpt/src/lib.rs`)**: `BrushKind::ALL` lists **30** entries: 22 sculpting brushes (`Draw`, `Clay`, `ClayStrips`, `Smooth`, `Inflate`, `Flatten`, `Amplify`, `SceneProject`, `Pinch`, `Crease`, `Layer`, `Grab`, `SnakeHook`, `TopoMove`, `KelvinGrab`, `KelvinTwist`, `KelvinScale`, `CurveMove`, `Polish`, `PlanarTrim`, `Noise`, `SharpCrease`), 2 insertion tools (`InsertPrimitive`, `Tube`), 3 cutting tools (`PlaneClip`, `LineSplit`, `CutAway`), and 3 mask/paint tools (`Mask`, `Paint`, `PaintGroups`).
- **3D printing tools (`crates/oxy-topo/src/print3d.rs`)**: Confirmed public APIs `calculate_print_dimensions`, `check_watertight`, `analyze_wall_thickness`, `hollow_mesh` (with `DrainHole` and `HollowOptions`), and `split_with_keys`.
- **Blender bridge (`integrations/blender/`)**: `py_compile` passed on `oxybrush_bridge/*.py` and `test_bridge.py`. Running `test_bridge.py` requires headless Blender (`bpy` module, documented for Blender 4.2+ and tested on 4.3.2 by upstream); Blender was not installed inside the disposable container, so only static syntax compilation was executed.

## 4. Workspace Test Suite

```bash
cargo test --locked --workspace --no-fail-fast
```

Elapsed: `299s` (exit code `0`). Deduplicated results across all 15 crates:

| Target | Passed | Failed | Ignored |
|---|---:|---:|---:|
| `oxybrush` (`oxy-app`) | 774 | 0 | 4 |
| `oxybrush-cli` (`oxy-cli`) | 1 | 0 | 0 |
| `oxy-doc` | 68 | 0 | 0 |
| `oxy-history` | 24 | 0 | 0 |
| `oxy-io` | 44 | 0 | 0 |
| `oxy-mcp` | 21 | 0 | 0 |
| `oxy-mesh` | 271 | 0 | 0 |
| `oxy-plugin` | 32 | 0 | 0 |
| `oxy-render` (lib) | 37 | 0 | 4 |
| `oxy-render` (`matcap_color`) | 0 | 0 | 1 |
| `oxy-render` (`xray`) | 0 | 0 | 1 |
| `oxy-sculpt` | 123 | 0 | 0 |
| `oxy-topo` | 92 | 0 | 0 |
| `oxy-update` | 10 | 0 | 0 |
| `oxy-vdb` | 6 | 0 | 0 |
| `oxy-web` | 6 | 0 | 0 |
| `oxy-ztl` (lib + `corpus`) | 21 | 0 | 0 |
| **Total** | **1,530** | **0** | **10** |

All 10 ignored tests are GPU/window tests (`oxy-render` and `oxy-app`). All doc-tests passed (`0` failures).

## 5. Release Build & Official Benchmarks

```bash
cargo build --locked --release -p oxy-cli -p oxy-app
```

- Elapsed: `140s`
- Binary sizes (release profile uses `debug = 1`, whereas `profile.dist` strips and applies thin LTO):
  - `target/release/oxybrush`: `380M`
  - `target/release/oxybrush-cli`: `103M`

Official benchmark runs (`--locked --release`):

```text
=== BENCH: dab_timing ===
built 1310720 tris / 1280 chunks in 112 ms
update_after_move(14617 verts): 0.32 ms
chunks_in_sphere: 0.003 ms
Draw r=0.1: 120 dabs, 0.25 ms/dab (~1k verts in radius)
Draw r=0.3: 40 dabs, 0.45 ms/dab (~14k verts in radius)
Draw focal -0.5 r=0.3: 40 dabs, 0.47 ms/dab (~14k verts in radius)
Draw+alpha r=0.3: 40 dabs, 0.55 ms/dab (~14k verts in radius)
Smooth r=0.3: 40 dabs, 0.59 ms/dab (~14k verts in radius)
Clay r=0.3: 40 dabs, 0.44 ms/dab (~14k verts in radius)
Clay gravity 0.5 r=0.3: 40 dabs, 0.37 ms/dab (~14k verts in radius)
Crease r=0.3: 40 dabs, 0.37 ms/dab (~14k verts in radius)
SharpCrease r=0.3: 40 dabs, 0.44 ms/dab (~14k verts in radius)
-- with recording --
Draw r=0.1 recording: 120 dabs, 0.02 ms/dab
Draw r=0.3 recording: 40 dabs, 0.53 ms/dab

=== BENCH: dense_stroke 1m draw ===
Draw 1002252 triangles, 8 threads, 48 samples, 65 dabs, median 0.276 ms, p95 0.555 ms, digest e31270018b50948d

=== BENCH: multires_timing ===
== Triangle levels (Loop), icosphere, 81920 tris ==
add level -> 327680 tris: stack 10 ms, mesh build 12 ms
add level -> 1310720 tris: stack 39 ms, mesh build 45 ms
add level -> 5242880 tris: stack 163 ms, mesh build 224 ms
switch to level 1 (81920 tris): stack 23 ms, mesh build 14 ms
switch to level 4 (5242880 tris): stack 31 ms, mesh build 215 ms
UI-thread part of a background level change (5242880 tris): 17 ms
snapshot of the level stack: 1.5 µs
== Quad levels (Catmull–Clark), quad sphere, 80688 tris ==
add level -> 5164032 tris: stack 228 ms, mesh build 325 ms
switch to level 4 (5164032 tris): stack 41 ms, mesh build 315 ms
UI-thread part of a background level change (5164032 tris): 17 ms
snapshot of the level stack: 1.9 µs

=== BENCH: topo_timing ===
skin 35 spheres @ 72: 351064 tris in 643 ms
remesh 327680 tris @ 128: 154188 tris in 154 ms
remesh 327680 tris @ 256: 617148 tris in 383 ms
remesh 327680 tris @ 512: 2470188 tris in 1121 ms
remesh 655360 overlapping tris @ 256: 384588 tris in 775 ms
decimate 1310720 -> 131072 tris in 290 ms
```

## 6. Headless CLI, STL/OBJ/3MF/GLB Exports & Stdio MCP

### Stdio MCP Framing & Tool Execution

`crates/oxy-mcp/src/transport.rs` implements LSP-style `Content-Length` framing over stdio (and loopback HTTP POST with bearer token for live app attachment). Probed empirically against `target/release/oxybrush-cli mcp`:

- Single bare newline-delimited JSON-RPC line: exited `0` with empty stdout/stderr (silent EOF waiting for header terminator).
- Bare JSON-RPC line followed by blank line: exited `1` with `oxybrush-cli: missing Content-Length`.
- Properly framed `Content-Length` session: succeeded cleanly (`exit 0`, empty stderr), returned `serverInfo` `{"name": "oxybrush-cli", "version": "5.6.1"}`, and exposed **31 tools**:
  `add_primitive`, `changes`, `clear_viewport_image`, `decimate`, `edit_strokes`, `export`, `get_geometry`, `get_viewport_state`, `import`, `list_pieces`, `list_strokes`, `mask`, `open`, `patch_geometry`, `piece_info`, `redo`, `remesh`, `save`, `scene_info`, `scene_state`, `screenshot`, `select_brush`, `select_piece`, `set_brush`, `set_camera`, `set_geometry`, `set_symmetry`, `set_viewport_image`, `stroke`, `subdivide`, `undo`.

End-to-end tool calls:
```text
TOOL scene_info isError=False: document: unsaved, 1 piece (Sphere id 1), brush: Draw, size 50 pt, strength 0.40, symmetry: mirror x
TOOL select_brush isError=False: Brush: Clay Strips
TOOL set_brush isError=False: size 2 pt, strength 0.60   # requested size=0.4 was silently clamped to 2 pt
TOOL set_symmetry isError=False: symmetry: mirror x
TOOL stroke isError=False: Agent: Clay Strips: 284 dabs on Sphere
TOOL subdivide isError=False: Agent: Smooth subdivide: 327680 triangles
TOOL save isError=False: Saved /work/test_out/sculpted.oxb
TOOL export isError=False: Exported /work/test_out/mcp_out.stl (1 pieces, 327680 triangles)
TOOL export isError=False: Exported /work/test_out/mcp_out.obj (1 pieces, 327680 triangles)
TOOL export isError=False: Exported /work/test_out/mcp_out.3mf (1 pieces, 327680 triangles)
```

### CLI Conversions, Remesh, Decimate & 3MF Validation

```text
oxybrush-cli 5.6.1
wrote /work/test_out/cli_out.stl (1 piece(s), 327680 triangles)       # 16M
wrote /work/test_out/cli_out.obj (1 piece(s), 327680 triangles)       # 22M
wrote /work/test_out/cli_out.3mf (1 piece(s), 327680 triangles)       # 28M
wrote /work/test_out/cli_out.glb (1 piece(s), 327680 triangles)       # 1.5M (--compress meshopt)
wrote /work/test_out/remeshed.obj (1 piece(s), 38460 triangles)       # 2.5M (--resolution 64)
wrote /work/test_out/decimated.stl (1 piece(s), 81920 triangles)      # 4.0M (--keep 25)
```

3MF OPC/XML archive verification (Python `zipfile` + `xml.etree.ElementTree`):
```text
mcp_out.3mf: file=28528870B unit=millimeter verts=163842 tris=327680 infos=[('[Content_Types].xml', 0, 326, 326), ('_rels/.rels', 0, 264, 264), ('3D/3dmodel.model', 0, 28527938, 28527938)]
cli_out.3mf: file=28528870B unit=millimeter verts=163842 tris=327680 infos=[('[Content_Types].xml', 0, 326, 326), ('_rels/.rels', 0, 264, 264), ('3D/3dmodel.model', 0, 28527938, 28527938)]
```

Both 3MF exports are structurally valid OPC archives (`unit=millimeter`, exact vertex and triangle counts), stored uncompressed (`compress_type=0`, `ZIP_STORED`). All exported `.stl`, `.obj`, and `.glb` files also round-tripped cleanly through `oxybrush-cli info`.

## 7. WASM Web Preview Build

```bash
cargo install wasm-bindgen-cli --version 0.2.130 --locked
scripts/build_web_preview.sh /work/web-preview
```

- `wasm-bindgen-cli 0.2.130` install: `34s` (note: `scripts/build_web_preview.sh` enforces exact version `0.2.130`; cargo also warned that `pin-project-lite 0.2.17`, `serde 1.0.229`, `serde_derive 1.0.229`, and `serde_core 1.0.229` in `Cargo.lock` were yanked on crates-io).
- `scripts/build_web_preview.sh` (`dist` profile on `wasm32-unknown-unknown`): `16s`
- Output bundle (`/work/web-preview`):
  - `pkg/oxy_web_bg.wasm`: `1.9M` raw (`454,116` bytes gzipped)
  - `pkg/oxy_web.js`: `17K`
  - `app.js` (`18K`), `index.html` (`4.7K`), `viewport.js` (`5.5K`), `styles.css` (`5.7K`), `recovery.js` (`2.0K`), plus MIT/Apache-2.0 licenses.

## 8. Headless Vulkan Render Smoke Test

Executed `target/release/oxybrush --demo --screenshot /work/oxybrush_demo.png` under `xvfb-run -a -s "-screen 0 1600x1000x24"` using Mesa Lavapipe software Vulkan (`/usr/share/vulkan/icd.d/lvp_icd.json`):

```text
[2026-12-24T18:00:40Z INFO  oxybrush::support] OxyBrush 5.6.1 on linux x86_64
[2026-12-24T18:00:40Z INFO  oxybrush::app] GPU adapter: AdapterInfo { name: "llvmpipe (LLVM 20.1.2, 256 bits)", vendor: 65541, device: 0, device_type: Cpu, device_pci_bus_id: "", driver: "llvmpipe", driver_info: "Mesa 25.2.8-0ubuntu0.24.04.5 (LLVM 20.1.2)", backend: Vulkan, subgroup_min_size: 8, subgroup_max_size: 8, transient_saves_memory: Some(false), limit_bucket: None }
[2026-12-24T18:00:41Z INFO  oxybrush::app] exact face-group colors: true
[2026-12-24T18:00:43Z INFO  oxybrush::app] wrote screenshot /work/oxybrush_demo.png
```

- Output copied to `/tmp/xrl-lab-20261225-013937-941444952330-0c5c2b/out/screenshots/oxybrush_demo.png`
- Verified PNG dimensions: `1440x900`, size `440,736` bytes.
- Visual inspection confirmed the terracotta-shaded sculpted sphere (with a purple mask region and demo cube behind it), ground grid, left brush shelf (Draw through Grab with numeric shortcuts 1–9/0), top symmetry/level bar, living Strokes floating panel (4 recorded strokes), and right Pieces/Brush settings panel.

## 9. Cleanup

Removed the disposable Docker container and temporary remote directory:
```text
REMAINING_CONTAINERS=0
REMOTE_DIR_REMOVED
```

### Screenshots

![oxybrush_demo.png](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-013937-941444952330-0c5c2b/screenshots/oxybrush_demo.png?raw=1)

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261225-013937-941444952330-0c5c2b/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: OxyBrush is a pure-Rust (unsafe_code = forbid) open-source 3D digital sculpting desktop and WebAssembly app for artists and 3D-print makers, bundling brushes, multires subdivision, retopology, poly editing, print checks, CLI/MCP automation, and a Blender bridge.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Built OxyBrush v5.6.1 (commit 7c93ca84) cleanly from source with Rust 1.99.1 in a disposable Ubuntu 24.04 container: all 1,530 workspace tests passed (0 failed, 10 GPU/window tests ignored) in 299s, native release binaries built in 140s, the WASM preview built in 16s (454 KB gzipped), and software-Vulkan rendering produced a verified 1440x900 demo screenshot in ~3s. Headless CLI conversions (STL, OBJ, 3MF, meshopt GLB), remesh, decimate, and a 31-tool stdio MCP session all succeeded, while revealing practical integration details around MCP Content-Length framing and uncompressed 3MF exports.

### Highlights
- Fast CPU sculpting and multires benchmarks on 8 cores: 1.3M-tri Draw dab averaged 0.25 ms (~1k verts) and 0.45 ms (~14k verts), 1M-tri dense_stroke median was 0.276 ms (p95 0.555 ms), 5.24M-tri Loop subdivision built in 387 ms with 17 ms UI-thread work and 1.5 us COW snapshot, and voxel remesh (327k->154k) finished in 154 ms.
- Clean cross-target Rust architecture (15 crates, unsafe_code = forbid): 1,530/1,530 non-ignored tests passed, release binaries and WASM preview (1.9 MB raw / 454,116 B gzipped) compiled on Rust 1.99.1, and v5.6.1 ships macOS, Windows, Linux, WASM, and Blender extension artifacts.
- Complete headless pipeline: oxybrush-cli drives 31 MCP tools, converts to STL/OBJ/3MF/GLB (meshopt compressed 327k tris down to 1.5 MB vs 16 MB STL), remeshes, decimates, and passes software-Vulkan demo screenshot rendering in ~3 seconds.

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Workspace test suite (cargo test --locked --workspace) | All headless crates unit-tested | 1,530 passed, 0 failed, 10 ignored (299s) | Ignored tests are GPU/window-only in oxy-app and oxy-render |
| Native release build (oxy-cli + oxy-app) | Builds with Rust 1.99.1 | 140s (oxybrush 380M, oxybrush-cli 103M) | Release profile sets debug = 1; dist profile strips and uses thin LTO |
| Brush dab timing, 1.3M tris (~1k verts / ~14k verts) | ~0.6 ms / ~2-2.4 ms (4-core VM) | 0.25 ms / 0.45 ms (8-core container) | dab_timing Draw r=0.1 and r=0.3; Smooth r=0.3 was 0.59 ms/dab |
| Dense stroke benchmark (1,002,252 tris, Draw) | Reproducible benchmark in TESTING_GUIDE.md | median 0.276 ms, p95 0.555 ms (65 dabs, 48 samples) | 8 threads, digest e31270018b50948d |
| Subdivision level add/switch (5.24M tris, Loop) | ~2-4 s add / ~0.7 s switch / ~60 ms UI thread | 387 ms add (163 ms stack + 224 ms build) / 246 ms switch / 17 ms UI thread | Level stack COW snapshot measured 1.5 us |
| Voxel remesh (327k tris in) | ~0.3 s @128 / ~2.4 s @512 | 154 ms @128 (154k tris) / 1,121 ms @512 (2.47M tris) | Decimate 1.31M->131k tris took 290 ms (claimed ~0.7 s) |
| WASM web preview (oxy-web, dist profile) | WASM browser build | 16s build, 1.9M raw / 454,116 B gzipped | Requires exact wasm-bindgen-cli 0.2.130 (34s install) |
| Sculpt brush count (BrushKind::ALL) | 21 sculpting brushes plus mask/paint/cut/primitive tools | 30 total entries (22 sculpt brushes incl. CurveMove + 8 aux tools) | Verified in crates/oxy-sculpt/src/lib.rs |
| MCP server & export formats (327,680 tris) | MCP for AI agents; STL/OBJ/3MF export | 31 MCP tools; STL 16M, OBJ 22M, 3MF 28M, GLB (meshopt) 1.5M | 3MF validated as OPC ZIP (unit=millimeter, 163,842 verts, 327,680 tris) |
| Headless software-Vulkan demo screenshot | CI screenshot smoke test | 1440x900 PNG (440,736 B) in ~3s on Mesa llvmpipe 25.2.8 | Visually verified sculpted sphere, brush shelf, and living strokes panel |

### Self-Healing Fixes
- apt-get failed with Permission denied on /var/cache/apt/archives/partial and UID 0 could not create /work/apt because --cap-drop=ALL drops DAC override.: Recreated the disposable container and directed APT cache/lists to /tmp/apt with -o APT::Sandbox::User=root; ran Rust/Cargo/git commands as UID 1000 owning /work. -> All Ubuntu build and Mesa Lavapipe packages installed cleanly in 23s.
- Default rustup installer stalled for 5 minutes (official host ~1.7 KB/s) inside the container.: Switched rustup download host to the USTC mirror (~36.5 MB/s) and configured Cargo to use the rsproxy-sparse index in /work/.cargo/config.toml. -> Rust 1.99.1 with rustfmt, clippy, and wasm32-unknown-unknown installed in 15s.
- Direct GitHub HTTPS clone timed out inside the disposable container.: Shallow-cloned crisprintsstuff/OxyBrush (--depth 1) locally (49 MB) and streamed the checkout into the container via tar over SSH. -> Exact commit 7c93ca843441595e18bb5e838f27799a6496ad35 staged cleanly in /work/OxyBrush.

### Setup Caveats & Gotchas
- oxybrush-cli mcp requires LSP-style Content-Length stdio framing instead of bare newline-delimited JSON-RPC: a single bare JSON line exits 0 silently at EOF, and JSON followed by a blank line exits 1 with 'missing Content-Length'.
- 3MF exports (via both CLI and MCP) are stored uncompressed in ZIP (compress_type=0, 28.5 MB for 327k tris), compared to 4.0 MB for .oxb and 1.5 MB for meshopt-compressed .glb.
- MCP set_brush size is in logical viewport points rather than world units and silently clamped a requested size of 0.4 to 2 pt.
- The default Cargo release profile keeps debug = 1, producing large binaries (380 MB oxybrush, 103 MB oxybrush-cli); use the dist profile for stripped LTO binaries.
- scripts/build_web_preview.sh requires exact wasm-bindgen-cli 0.2.130, and Cargo.lock pins several dependencies (pin-project-lite 0.2.17, serde 1.0.229, serde_derive 1.0.229, serde_core 1.0.229) flagged as yanked on crates-io.
- integrations/blender/test_bridge.py requires bpy inside headless Blender (4.2+), so it could only be syntax-checked with py_compile in the container without Blender installed.

### Quote Tweet Draft
> OxyBrush gives artists and 3D-print makers a pure-Rust sculpting app on desktop and web. Brush dabs hit 0.25 ms at 1.3M tris and WASM is 454 KB gzipped, though MCP needs Content-Length framing.
> 
> Full hands-on test log & gotchas in the reply below.
