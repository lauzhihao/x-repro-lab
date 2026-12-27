# blood-html: HTML parser and compile-time templates for Blood

- **Run ID (`run_id`)**: `lab-20261228-002621-640603410653-671bdd`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/JamesWard/status/2137184640603410653
- **Author**: [@JamesWard](https://x.com/JamesWard)
- **Topic**: blood-html: HTML parser and compile-time templates for Blood
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-27T16:25:23.976Z` -> Finished `2026-12-27T16:42:15.867Z` (**16.9 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `jamesward/blood-html` (github_repo)
- **Verification Goal**: Clone jamesward/blood-html, set up the pre-alpha Blood toolchain in an isolated Ubuntu container, compile the `whatwg` package, and run tests covering HTML tree parsing, CSS selector queries, `innerText` extraction (`whatwg.text`/`whatwg.line`), `@derive(whatwg.Extract)` typed queries, and compile-time template rendering/checking.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.97 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.90 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.07 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.05 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.14 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.03 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# Evaluation Plan: `jamesward/blood-html`

- **Run ID:** `lab-20261228-002621-640603410653-671bdd`
- **Target Repository:** `https://github.com/jamesward/blood-html` (`whatwg` v0.1.0, pins Blood toolchain `0.0.25`)
- **Upstream Toolchain:** `https://github.com/anomalyco/blood` (`v0.0.25`, prebuilt `linux-x86_64` archive verified with SHA-256)
- **Execution Node & Isolation:** Remote `ubuntu_rtx5060` (`ubuntu-rtx5060`), inside a disposable Docker container (`local/claude-tokyo:ubuntu24`) with `--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, `--cpus=8`, mounted strictly at `/tmp/xrl-lab-20261228-002621-640603410653-671bdd:/work`.

## Planned Steps
1. Launch the disposable container on `ubuntu-rtx5060` as root with a custom apt cache directory (`/tmp/apt`) so package installation works under `--cap-drop=ALL`.
2. Install `git`, `clang`, `lld`, and `ca-certificates` inside the container; verify versions.
3. Install Blood `0.0.25` via `anomalyco/blood`'s official `tools/install/install.sh` (using a `0700` owned temp directory) and verify `blood --version`.
4. Clone `jamesward/blood-html`, record commit metadata, file/line counts, and inspect non-test `.blood` files to verify the "Pure Blood, no I/O" claim.
5. Run the CI workflow (`blood pkg fetch`, `blood check` cold & warm, `blood lint`, `blood test` cold & warm) and record wall-clock timings and test counts.
6. Run independent hands-on probes (preferring a separate consumer package depending on `whatwg`, falling back to a temporary test file if path dependencies differ):
   - Positive runtime tests: messy HTML parsing (implied end tags, foster parenting, SVG case, void elements, CRLF), CSS selectors and invalid selector diagnostics, `whatwg.text`/`whatwg.line`, `@derive(whatwg.Extract)`, `whatwg.clean` + `whatwg.check`, and `@derive(whatwg.Template)` XSS escaping + lens round-trip.
   - Negative compile-time refusal checks (`blood check` expected to fail): illegal nesting (`<p><div>...</div></p>`), self-closed non-void tag (`<div/>`), unsafe iframe sandbox combo, unknown field hole, and invalid selector in `@derive(whatwg.Extract)`.
   - Simple throughput micro-benchmark loop (100 iterations of parse + text extraction + template render/extract) if supported cleanly.
7. Remove the remote container and `/tmp/xrl-lab-20261228-002621-640603410653-671bdd` directory and verify cleanup.
8. Write `plan.md`, `execution.md`, and `result.json` with privacy/hygiene checks.

## Expected Observable Behavior
- Blood `0.0.25` installs cleanly and compiles `whatwg` with zero lint findings.
- Official `blood test` suite passes across all test files including `corpus_tests.blood`, `template_refusal_tests.blood`, `extract_refusal_tests.blood`, `lens_tests.blood`, and `readme_tests.blood`.
- Warm `blood check` and `blood test` runs show substantial incremental caching speedup over cold runs.
- All positive probes pass and all 5 negative compile-time probes are rejected by the compiler with clear diagnostics.

## 3. Execution Log & Self-Healing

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

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261228-002621-640603410653-671bdd/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: Pure Blood HTML library (package `whatwg`) providing spec-driven HTML tree parsing, CSS selector queries, `innerText` extraction, policy-based sanitization, typed `@derive(whatwg.Extract)` scraping, and compile-time-checked HTML templates that act as bidirectional lenses.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Cloned jamesward/blood-html (f50af8f, pinned to pre-alpha Blood 0.0.25) inside an isolated Ubuntu 24.04 container with clang 18.1.3 and lld 18.1.3, fetched its single `html` dependency in 8s, and passed all checks (`blood check` 2.010s cold / 0.010s warm, `blood lint` 0 findings in 0.109s, `blood test` 79/79 passed in 24.873s cold / 0.891s warm). A separate downstream consumer workspace passed 7/7 custom runtime probes, rejected 5/5 invalid template/selector compile-time probes with clear diagnostics, and compiled to a 459 KB native release binary averaging 28.1 us per full parse+select+text+render+extract round-trip (35,554 iters/s).

### Highlights
- Incremental DX is fast on Blood 0.0.25: `blood check` dropped from 2.010s cold to 0.010s warm (201x), and `blood test` dropped from 24.873s cold to 0.891s warm (27.9x) with 77/79 pure tests cached.
- Compile-time HTML and security checks work as advertised: all 5 negative probes (illegal `<p><div>` nesting, `<div/>`, unsafe `iframe sandbox` combination, unknown field hole, and malformed `@whatwg.Extract` selector) failed at macro expansion with exact line numbers and plain-English reasons.
- Small, fast native output: `blood build --release` compiled a standalone 459 KB x86_64 binary in 2.441s that executed 1,000 full parse + CSS select + `innerText` + template render + lens extract iterations in 28.126 ms (28.1 us/iter).
- Confirmed zero I/O capabilities (`needs` clauses or `std.sys`/`std.net`/`std.io`/`std.fs` calls) across all 11 non-test source files (5,832 lines).

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Codebase size | Pure Blood package `whatwg`, no I/O | 5,832 src lines (11 files), 1,500 test lines (13 files), 79 tests, 23 corpus fixtures, 0 I/O capability clauses | Commit f50af8f6169c9f3c591a02aefc1dfc85ca2d75ea (2026-12-27) |
| Blood 0.0.25 toolchain footprint | Pre-alpha prebuilt linux-x86_64 release | 140 MB archive / 258 MB installed, 2s offline install via install.sh, 349 MB cache after tests | Verified SHA-256 against official SHA256SUMS.txt |
| blood pkg fetch | Single locked dep (`html` from anomalyco/blood v0.0.25) | 8s (`pkg: 1 verified dependencies`) | Executed cleanly inside container |
| blood check (cold / warm) | Incremental checks | 2.010s cold / 0.010s warm (ok) | 201x warm speedup |
| blood lint | Lint-clean package | 0.109s (0 lint findings) | Exit code 0 |
| blood test (cold / warm) | Full test suite including corpus & refusal tests | 24.873s cold (79/79 passed) / 0.891s warm (77 cached, 2 HostEffectful re-executed) | Re-executed tests are clean_tests check and corpus_tests |
| Custom downstream probes | Tree parsing, selectors, innerText, Extract, clean/check, templates, lenses | 7/7 positive runtime tests passed; 5/5 compile-time refusal probes rejected (rc=1) | Tested via separate workspace member package `probe` |
| Release build & throughput | Native compiled performance | 2.441s build, 459 KB binary, 1,000 iters in 28.126 ms (28.1 us/iter, ~35.6k iters/s) | Each iter runs parse + select + text + template render + lens extract; 4.4x faster than --dev (125 us/iter) |

### Self-Healing Fixes
- Under `--cap-drop=ALL`, `apt-get` failed on `/var/cache/apt/archives/partial` and `git clone` into `/work` failed with permission denied (missing override capabilities).: Passed `-u 0`, `-o APT::Sandbox::User=root -o Dir::Cache::Archives=/tmp/apt` to `apt-get`, and set `chmod 777` on the host-mounted run directory. -> Installed git 2.43.0, clang 18.1.3, lld 18.1.3 in 34s and cloned `blood-html` cleanly.
- Blood's installer timed out downloading from `release-assets.githubusercontent.com` inside the remote container.: Downloaded the public `blood-0.0.25-linux-x86_64.tar.gz` archive and `SHA256SUMS.txt` on local macOS, verified SHA-256, copied them into the container bind mount, ran official `install.sh --archive --checksums`, and deleted the staged files. -> Installed Blood 0.0.25 cleanly in 2s with verified checksum integrity.
- Downstream consumer probe package initially failed dependency resolution for `.Path` outside a workspace and rejected `toolchain` inside a member manifest.: Created `/work/probe-ws/workspace.blood` listing both `probe` and a copy of `blood-html`, moved `toolchain: "0.0.25"` to `workspace.blood`, and copied `package.lock`. -> Resolved `whatwg` cleanly and passed `blood check` plus 7/7 probe tests.
- Host `rm -rf` hit permission denied on root-owned files created by the container in the bind mount.: Ran a one-shot disposable isolated container as uid 0 to delete `/work/blood-html` and `/work/probe-ws`, then removed the empty host directory. -> Remote container and temporary host directory verified completely removed.

### Setup Caveats & Gotchas
- Pre-alpha toolchain pinning: `blood-html` pins exact Blood `0.0.25` and requires `clang` (16+) and `lld` on Ubuntu 24.04; expect rapid breaking changes before 1.0.
- Workspace manifest rules: downstream local dependencies declared with `.Path` must share a common workspace ancestor (`workspace.blood`), and `toolchain` is root-only (rejected inside member `package.blood` files).
- Two tests (`whatwg.clean: the result passes whatwg.check` and `whatwg.corpus`) are classified as `HostEffectful`, so they re-execute even on unchanged warm `blood test` runs.
- `dbg()` calls are stripped in `--release` builds (with a compiler warning); use `std.sys.Stdio.write_out(std.bytes.of_str(msg).view_of())?` for release output.

### Quote Tweet Draft
> For Blood devs parsing HTML, blood-html catches bad markup at compile time and builds a 459 KB binary at 28.1 us per round-trip. It pins Blood 0.0.25 and requires clang 16+ and lld.
> 
> Full test log & gotchas: https://github.com/lauzhihao/x-repro-lab/issues/58
