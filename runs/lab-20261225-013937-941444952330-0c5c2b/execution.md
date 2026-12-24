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
