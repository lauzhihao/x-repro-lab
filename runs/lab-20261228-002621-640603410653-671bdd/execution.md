# Execution Log: `jamesward/blood-html`

- **Run ID:** `lab-20261228-002621-640603410653-671bdd`
- **Target:** `https://github.com/jamesward/blood-html` (commit `f50af8f6169c9f3c591a02aefc1dfc85ca2d75ea`, 2026-12-27, "Blood 0.0.25")
- **Node:** Remote `ubuntu_rtx5060` (`ubuntu-rtx5060`), kernel `Linux 7.0.0-44-generic x86_64`, `glibc 2.39`, inside a disposable `local/claude-tokyo:ubuntu24` Docker container (`--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`).

## 1. Environment & Toolchain Setup

### Build prerequisites inside the disposable container
Because `--cap-drop=ALL` drops file-permission override capabilities, apt installation required running as uid 0 with a writable archive cache directory (`/tmp/apt`).

```sh
mkdir -p /tmp/apt/partial
apt-get -o APT::Sandbox::User=root -o Dir::Cache::Archives=/tmp/apt update -qq
apt-get -o APT::Sandbox::User=root -o Dir::Cache::Archives=/tmp/apt install -y -qq --no-install-recommends git clang lld ca-certificates
```

Observed output (exit 0, `apt_seconds=34`):
```text
git version 2.43.0
Ubuntu clang version 18.1.3 (1ubuntu1)
Target: x86_64-pc-linux-gnu
Ubuntu LLD 18.1.3 (compatible with GNU linkers)
```

### Blood v0.0.25 installation (self-healed via staged offline archive)
Running the official `anomalyco/blood` installer directly inside the container timed out connecting to GitHub's release asset CDN (`curl: (28) Failed to connect to release-assets.githubusercontent.com port 443 after 30001 ms: Timeout was reached`), even though `github.com` itself responded with HTTP 302.

Self-healing step: downloaded the public release archive (`blood-0.0.25-linux-x86_64.tar.gz`, 140,098,080 bytes) and `SHA256SUMS.txt` on local macOS (`local_dl_seconds=86`), verified SHA-256 (`0c5e90877eda2a174500dbe02f37b35b0c5e771a7e60919b3eb42cb517fd7e84`), transferred both to the remote bind directory (`scp_seconds=23`), ran the official installer in offline archive mode with a `0700` temp directory, and deleted the staged archive files immediately afterward.

```sh
sh /root/tmp/install.sh --version 0.0.25 --root /root/.blood --archive /work/blood-0.0.25-linux-x86_64.tar.gz --checksums /work/SHA256SUMS.txt
rm -f /work/blood-0.0.25-linux-x86_64.tar.gz /work/SHA256SUMS.txt
/root/.blood/bin/blood --version
du -sh /root/.blood/toolchains/v0.0.25
```

Observed output (exit 0, `blood_install_seconds=2`):
```text
Installed blood 0.0.25 to /root/.blood/toolchains/v0.0.25
Set default toolchain to 0.0.25 (/root/.blood/bin/blood)
blood 0.0.25 (store vintage #e480e909)
258M	/root/.blood/toolchains/v0.0.25
```

## 2. Clone & Codebase Footprint

Cloning into `/work/blood-html` initially failed with `Permission denied` under `--cap-drop=ALL` because the host bind directory was not writable by uid 0 without override capabilities. After `chmod 777` on the host run directory, `git clone` succeeded cleanly (exit 0).

```sh
git clone https://github.com/jamesward/blood-html.git /work/blood-html
git -C /work/blood-html log -n 5 --format="%h %ad %s" --date=short
```

Observed output:
```text
f50af8f 2026-12-27 Blood 0.0.25
44dcc9d 2026-12-27 Only add to Blood's pkg/html
07fa736 2026-12-27 Character references from Blood's pkg/html
dd6cd1c 2026-12-27 Blood 0.0.24
f4854fd 2026-12-25 Blood 0.0.23; package and namespace whatwg
```

Repository metrics:
- Source `.blood` files (11 modules): `5,832` lines (`template.blood`: 1,754; `spec.blood`: 1,226; `lens.blood`: 620; `parse.blood`: 552; `extract.blood`: 419; `whatwg.blood`: 342; `select.blood`: 331; `text.blood`: 189; `clean.blood`: 169; `write.blood`: 130; `check.blood`: 100)
- Test `.blood` files (13 files): `1,500` lines, `79` test blocks
- Manifest (`package.blood`): `6` lines (pins `toolchain: "0.0.25"`, single dep `html` from `.Blood`)
- Corpus fixtures: `23` HTML files in `fixtures/corpus` and `23` reviewed outputs in `fixtures/expected`
- Pure-Blood / zero-I/O check: grep for capability clauses and `std.sys`/`std.net`/`std.io`/`std.fs` across all 11 non-test `.blood` files returned only English prose uses of the word "needs" in comments and error messages — zero I/O or capability declarations.

## 3. Official CI Workflow (`blood pkg fetch`, `check`, `lint`, `test`)

```sh
cd /work/blood-html
blood pkg fetch
blood check          # cold
blood check          # warm
blood lint
blood test           # cold
blood test           # warm
```

Observed results and wall-clock timings (all exit 0):
```text
pkg: 1 verified dependencies
pkg_fetch_seconds=8

ok: check
TIME check_cold: 2.010s

ok: check
TIME check_warm: 0.010s

ok: 0 lint findings
TIME lint: 0.109s

ok listed=0 picked=79 executed=79 passed=79 failed=0 skipped=0 refused=0
TIME test_cold: 24.873s

ok listed=0 picked=79 executed=2 passed=79 failed=0 skipped=0 refused=0 cached=77
TIME test_warm: 0.891s

349M	/root/.cache/blood
```

Inspecting `blood test --format=json` on the warm run confirmed why 2 of 79 tests re-executed instead of hitting the verdict cache: both are marked `tier: HostEffectful`:
- `whatwg.clean: the result passes whatwg.check`
- `whatwg.corpus: whatwg.text of real feed content and pages is what was reviewed` (`process: true`)

All 77 pure tests were served from the verdict cache (`27.9x` faster warm test run; `201x` faster warm `blood check`).

## 4. Independent Downstream Consumer Probes

To test real downstream usability without modifying `/work/blood-html`, we built a separate consumer package under `/work/probe-ws/probe` depending on `whatwg`.

Self-healing workspace adjustments observed from Blood CLI diagnostics:
1. Initial `.Path { path: "../../blood-html" }` failed with: `dependency 'whatwg' at '../../blood-html' does not resolve to a workspace member; declare both packages in a workspace at their common ancestor`.
2. After creating `/work/probe-ws/workspace.blood` and copying `blood-html` into `/work/probe-ws/blood-html`, `blood check` rejected member-level toolchain pins with: `field 'toolchain' is root-only and must be declared in workspace.blood, not in a member package.blood`.
3. Moving `toolchain: "0.0.25"` to `workspace.blood` and removing it from member `package.blood` files resolved both errors cleanly (`pkg: 1 verified dependencies`, `ok: check`).

### Positive runtime probe suite (7/7 passed)
Ran `blood test probe --show-output` covering:
1. Messy HTML parsing: implied end tags (`<p>` closed by `<div>`, `<li>` closed by `<li>`), table foster parenting (`<p>Moved</p>` moved before `<table>`), SVG camelCase preservation (`linearGradient`), void elements, CRLF stripping, and `inner_html` / `outer_html` / `parent`.
2. CSS selectors: descendant, `>`, `+`, `~`, attribute matchers (`^=`, `$=`, `*=`), pseudo-classes (`:empty`, `:first-child`, `:last-child`, `:nth-child(2)`), and `whatwg.Selector.parse("div >> [bad")` returning an error.
3. `whatwg.text` and `whatwg.line`: `<pre>` whitespace preservation, HTML entity decoding, and omission of `<title>`, `<style>`, `<script>`, `hidden`, and closed `<details>` body while keeping `<summary>`.
4. `@derive(whatwg.Extract)` with nested structs (`probe.Article` containing `Vec<probe.Comment>`, `Option<str>`, and `Option<html.Url>`).
5. `@derive(Copy, whatwg.Policy)` + `whatwg.clean` stripping `onclick`, `javascript:` href, `<script>`, and `<iframe>`, verified with `whatwg.check(s).is_none()`.
6. `@derive(whatwg.Template)` auto-escaping (`<script>alert(1)</script>` escaped to `&lt;script&gt;...`) and bidirectional lens round-trip (`whatwg.render` -> `whatwg.extract`) restoring fields identically.
7. Micro-benchmark (200 iterations in `--dev` mode) of `parse + select + text + render + extract`.

Observed output (exit 0):
```text
ok listed=0 picked=7 executed=7 passed=7 failed=0 skipped=0 refused=0
probe/probe_tests.blood:140: (bench_200_ms, 25, checksum, 12200)
```
In unoptimized `--dev` mode: `25 ms` for 200 iterations (`125 µs/iter`).

### Negative compile-time refusal probes (5/5 rejected as expected)
Each probe was written temporarily to `probe/refuse_tmp.blood` and checked with `blood check probe`:

```text
--- 1_illegal_nesting (rc=1) ---
[expand] rejected derive_attr: template line 1: <div> can't stand here: this holds phrasing content (Template_for_BadNest)
--- 2_self_closed_non_void (rc=1) ---
[expand] rejected derive_attr: template line 1: <div/> doesn't close it in HTML: write <div></div> (Template_for_BadSelfClose)
--- 3_unsafe_iframe_sandbox (rc=1) ---
[expand] rejected derive_attr: template line 1: <iframe sandbox="allow-scripts allow-same-origin">: `allow-scripts` with `allow-same-origin` lets the frame remove its own sandbox (Template_for_BadIframe)
--- 4_unknown_field_hole (rc=1) ---
[expand] rejected derive_attr: template line 1: `{{nonexistent}}`: the struct has no field `nonexistent` (Template_for_BadField)
--- 5_invalid_extract_selector (rc=1) ---
[expand] rejected derive_attr: heading: `heading`: `div >> [bad`: a combinator with nothing before it (Extract_for_BadSelect)
```

## 5. Standalone `--release` Binary & Throughput Benchmark

Running `blood test probe --release --show-output -k micro-benchmark` passed in `2.381s` cold, and emitted a helpful warning that `dbg` calls are stripped in release builds. To measure exact release throughput, we built a standalone native `main()` binary using `blood build --release probe.main -o /work/probe-ws/bench_bin` running 1,000 iterations of `whatwg.parse` + `d.select("li")` + `whatwg.text` + `whatwg.render` + `whatwg.extract`.

Note: initial draft failed with `unbound_name: std.sys.Stdout` and a dot-call hint on `str` (Blood uses `std.sys.Stdio.write_out(std.bytes.of_str(msg).view_of())?`). After fixing the two lines, the build and run succeeded cleanly:

```text
ok: built probe.main -> /work/probe-ws/bench_bin
TIME build_release: 2.441s
-rwxr-xr-x 1 root root 459K Dec 27 16:40 /work/probe-ws/bench_bin
iters=1000 elapsed_us=28126 checksum=61000
```

Release performance summary:
- Standalone native binary size: `459 KB`
- 1,000 full parse + select + innerText + template render + lens extract iterations: `28.126 ms` (`28.1 µs/iter`, ~`35,554 iters/s` single-threaded) — `4.4x` faster than unoptimized `--dev` mode (`125 µs/iter`).

## 6. Verification & Cleanup

- Verified `git -C /work/blood-html status --short` returned empty (no repo files modified).
- Removed the running container (`docker rm -f xrl-lab-20261228-002621-640603410653-671bdd`).
- Because files written inside the container were owned by uid 0, host `rm -rf` hit permission denied; ran a one-shot isolated container as uid 0 to remove `/work/blood-html` and `/work/probe-ws`, then removed `/tmp/xrl-lab-20261228-002621-640603410653-671bdd` on the host and verified zero leftover containers or temp directories.
