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
