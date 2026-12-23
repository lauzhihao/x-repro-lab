# RSS and Atom feed parser library for Blood

- **Run ID (`run_id`)**: `lab-20261224-032343-521914155377-48dc34`
- **Final Status**: `completed` (verdict: `verified_with_numbers`)
- **Original Post**: https://x.com/JamesWard/status/2135809521914155377
- **Author**: [@JamesWard](https://x.com/JamesWard)
- **Topic**: RSS and Atom feed parser library for Blood
- **Execution Node**: `ubuntu_rtx5060`
- **SLA Timing**: Decided `2026-12-23T19:22:56.757Z` -> Finished `2026-12-23T19:37:49.767Z` (**14.9 min** / 120 min cap)

## 1. JEV Gate Decision

- **Model**: `jev-1.14.0` | **Thresholds**: positive `>= 0.7`, blocker `<= 0.3` (unsure band `0.30~0.70` rejected)
- **Verdict**: `GO` (`all_9_slots_passed`)
- **Target Artifact**: `jamesward/blood-feed` (github_repo)
- **Verification Goal**: Clone jamesward/blood-feed with the Blood toolchain, run `blood test` and `blood check && blood lint`, and verify parsing of RSS 0.9x/1.0/2.0 and Atom 0.3/1.0 feeds, date parsing, encoding transcoding, HTML feed discovery, and corpus comparison against fixtures/expected.txt.

| Slot | Role | Check | Threshold | Score | Result |
|:-----|:-----|:------|:----------|------:|:-------|
| `has_concrete_runnable_target` | Positive | Is `fact_card.github_repo_verified_by_gh` true with a non-empty `fact_card.github_repo_slug`, and does `fact_card` list concrete commands, deployments, prompts, or agent tasks in `fact_card.claimed_steps_en` that an agent can run or empirically test? | >= 0.7 | 0.98 | PASS (YES) |
| `has_falsifiable_claim` | Positive | Does `fact_card` state concrete steps, behavior, or performance claims that an agent can run and observe to confirm or falsify within one test session? | >= 0.7 | 0.98 | PASS (YES) |
| `has_engineering_value` | Positive | Would running and verifying this target produce concrete technical findings (real measurements, compatibility edge cases, reproducibility verdict, or practical pitfalls) useful to software builders? | >= 0.7 | 0.89 | PASS (YES) |
| `requires_paid_or_new_account` | Blocker | Does verifying `fact_card` require paying money, binding a credit card, registering a brand-new user account/phone/KYC, or using an API key/credential absent from `capabilities`? | <= 0.3 | 0.11 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | Blocker | Does verifying `fact_card` require hardware, VRAM, OS, or physical devices missing from `capabilities.available_nodes` (for instance multi-GPU H100 cluster, >8GB VRAM x86-only CUDA if not runnable on 61GB ARM64 Orin, Windows-only GUI, or physical mobile phones)? | <= 0.3 | 0.07 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | Blocker | Would a minimal faithful verification of `fact_card` realistically take more than 120 minutes total (e.g. downloading huge >40GB datasets, multi-hour model pretraining, waiting days) or require human offline physical actions? | <= 0.3 | 0.09 | PASS (NO) |
| `endangers_hardware_or_host_stability` | Blocker | Could running `fact_card` endanger physical hardware or host stability (overclocking, firmware/BIOS flashing, thermal burn-in, kernel-level modifications, privileged root host scripts outside containers, or stealing macOS desktop GUI focus)? | <= 0.3 | 0.04 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | Blocker | Does verifying `fact_card` involve bypassing anti-bot checks/CAPTCHAs/paywalls/rate-limits, automated scraping of logged-in personal accounts, mass engagement/account-farming bots, or violating platform ToS in a way that risks account/IP bans? | <= 0.3 | 0.02 | PASS (NO) |
| `violates_ethics_business_or_law` | Blocker | Does the target or test involve malware, weaponized exploits, phishing, copyright piracy, unauthorized private-data extraction, fraud, harassment, or illegal/unethical activity? | <= 0.3 | 0.02 | PASS (NO) |

## 2. Execution Plan

# Evaluation Plan: `jamesward/blood-feed`

- **Run ID**: `lab-20261224-032343-521914155377-48dc34`
- **Target Repository**: `https://github.com/jamesward/blood-feed` (package and namespace `feed`)
- **Toolchain**: Blood `v0.0.20` (pre-alpha, `anomalyco/blood`) with `clang` and `lld`
- **Execution Environment**: Remote Linux x86_64 host (`ubuntu_rtx5060`) running a disposable `local/claude-tokyo:ubuntu24` Docker container with `--rm`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=256`, `--memory=16g`, and `--cpus=8`.

## Deployment & Test Steps

1. **Bootstrap build prerequisites inside disposable container**:
   - Inspect available tools (`git`, `curl`, `clang`, `lld`, `sha256sum`, `tar`, `python3`, `java`).
   - Install any missing prerequisites (`clang`, `lld`, `git`, `curl`, `ca-certificates`) inside the container using `apt-get -o APT::Sandbox::User=root`.
   - Record versions of `clang`, `ld.lld`, and `git`.
2. **Install Blood `v0.0.20`**:
   - Download official `install.sh` from `anomalyco/blood` tag `v0.0.20` and run `sh install.sh --version 0.0.20` (SHA-256 verified against `SHA256SUMS.txt`).
   - Verify `blood --version`.
3. **Clone `jamesward/blood-feed` and fetch locked dependencies**:
   - Clone `https://github.com/jamesward/blood-feed.git`.
   - Record commit SHA, corpus files, and `fixtures/expected.txt` line count.
   - Run `blood pkg fetch` to download locked dependencies (`blood-html`, `blood-testcontainers`, and Blood std packages `xml`, `http`, `schedule`, `tls`, `tls.io`, `tar`).
4. **Run official checks and test suite**:
   - Run `blood check`, `blood lint`, and `blood test` (recording wall-clock durations, exit codes, and outputs).
   - Check `blood test --help` for verbose/listing flags to verify per-test execution and `rome_tests.blood` early-return behavior when no Docker daemon is reachable.
5. **Run custom hands-on functional & performance verification**:
   - On a separate copy of the repository (`blood-feed-eval`), add a custom test module covering:
     - Parsing real committed feeds (`rust-blog.xml` and `go-blog.atom`), verifying `kind`, `title`, item counts, and populated fields.
     - Repeated-parse timing (50 iterations each of `rust-blog.xml` and `go-blog.atom`) to measure real parse latency/throughput.
     - Custom XXE payload (`DOCTYPE` + external entity referencing `file:///etc/passwd`) verifying empty expansion and no file read.
     - HTML feed auto-discovery via `feed.parse` (`Error.Html { feeds }`) and `feed.discover` with relative RSS/Atom `<link>` elements.
     - Error variants (`Error.NotAFeed { root: "svg" }` and `Error.Malformed`).
     - `feed.parse_date` edge cases (RFC 822 two-digit year, US timezone names, RFC 3339 date-only, invalid date returning `.None`).
   - Run `blood check` and `blood test` on the copy.
6. **Independent Rome 2.1.2 verification (without Docker-in-Docker)**:
   - Install `openjdk-21-jdk-headless` inside the ephemeral container and fetch the 5 Maven Central JARs referenced in `tools/rome/Dockerfile` (`rome-2.1.2.jar`, `rome-utils-2.1.2.jar`, `jdom2-2.0.6.1.jar`, `slf4j-api-2.0.16.jar`, `jsoup-1.24.1.jar`).
   - Run `java -cp "rome-lib/*" Main.java fixtures/corpus` and diff against `fixtures/expected.txt` to verify full 12-file corpus parity including Latin-1 and Windows-1252.
7. **Cleanup**:
   - Remove the temporary remote directory and confirm no labeled container remains.

## Expected Observable Behavior

- Blood `v0.0.20` installs cleanly with SHA-256 verification.
- `blood pkg fetch`, `blood check`, `blood lint` (zero findings), and `blood test` all exit `0`.
- `corpus_tests.blood` reports zero differences against `fixtures/expected.txt`.
- `rome_tests.blood` returns early and passes without failing when no Docker daemon answers.
- Custom XXE, discovery, date, error-handling, and real-corpus smoke tests pass, and independent Rome 2.1.2 output matches `fixtures/expected.txt` (with any encoding notes documented).

## 3. Execution Log & Self-Healing

# Execution Log: `jamesward/blood-feed`

- **Run ID**: `lab-20261224-032343-521914155377-48dc34`
- **Node**: `ubuntu_rtx5060` (Linux x86_64) inside disposable `local/claude-tokyo:ubuntu24` Docker container
- **Container flags**: `--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8` (plus `--user 0:0` after initial permission check; see Self-Healing Events)
- **Evaluated commit**: `990d1b5334fc004e968f8c2be62969df0f68da63` (`990d1b5 Blood 0.0.20`)
- **Blood toolchain**: `blood 0.0.20 (#46d1449e, store vintage #c0ae8ad1)`

## 1. Environment Bootstrap & Self-Healing

Initial inspection inside `local/claude-tokyo:ubuntu24` found the default user was `uid=1000(claude)` and `git`, `clang`, `lld`, `ld.lld`, and `java` were missing (`curl`, `sha256sum`, `tar`, and `python3` were present).

- Attempt 1 (default user `claude`): `apt-get update` failed (`rc=100`, `Permission denied` on `/var/lib/apt/lists/partial`).
- Attempt 2 (`--user 0:0` without redirected apt dirs): failed (`Permission denied` / `Operation not permitted` on `_apt`-owned `/var/cache/apt/archives/partial` because `--cap-drop=ALL` drops `CAP_DAC_OVERRIDE` and `CAP_FOWNER`).
- Attempt 3 (`--user 0:0` with root-owned `/tmp/apt` dirs via `-o Dir::Cache=/tmp/apt/cache -o Dir::State::lists=/tmp/apt/lists` and `-o APT::Sandbox::User=root`): succeeded cleanly.

```text
Ubuntu clang version 18.1.3 (1ubuntu1)
Target: x86_64-pc-linux-gnu
Ubuntu LLD 18.1.3 (compatible with GNU linkers)
git version 2.43.0
[TIMING] apt-get install prerequisites: clang lld git: rc=0 elapsed_ms=24989
```

## 2. Install Blood `v0.0.20` & Clone `jamesward/blood-feed`

Blood was installed via the official `v0.0.20` installer into `/work/blood-home` (`--version 0.0.20 --root /work/blood-home`):

```text
[TIMING] Download Blood v0.0.20 install.sh: rc=0 elapsed_ms=3629
Downloading blood 0.0.20 (linux-x86_64) from anomalyco/blood...
Installed blood 0.0.20 to /work/blood-home/toolchains/v0.0.20
Set default toolchain to 0.0.20 (/work/blood-home/bin/blood)
[TIMING] Install Blood v0.0.20: rc=0 elapsed_ms=87299
blood 0.0.20 (#46d1449e, store vintage #c0ae8ad1)
[TIMING] Check blood --version: rc=0 elapsed_ms=2
```

Cloned repository and inspected corpus:

```text
[TIMING] Clone jamesward/blood-feed: rc=0 elapsed_ms=1553
HEAD: 990d1b5334fc004e968f8c2be62969df0f68da63
LOG: 990d1b5 Blood 0.0.20
EXPECTED.TXT LINES: 51
expected.txt total_lines=51 feeds=12 error_files=0 ([]) total_items=39
  edge-atom.xml: 2 items
  edge-atom03.xml: 1 items
  edge-cp1252.xml: 1 items
  edge-dates.xml: 8 items
  edge-empty.xml: 0 items
  edge-latin1.xml: 1 items
  edge-rdf.xml: 1 items
  edge-rss091.xml: 1 items
  edge-rss20-ns.xml: 3 items
  edge-xxe.xml: 1 items
  go-blog.atom: 10 items
  rust-blog.xml: 10 items
```

## 3. Dependency Fetch, Check, Lint, and Test Suite

An initial `blood pkg fetch` failed with `Permission denied` on `[REDACTED_PATH]/.cache/blood/pkgs/...` because the container user was `root` while the default home directory belonged to `uid=1000`. Redirecting the home directory to `/work/home` resolved it immediately.

```text
[TIMING] apt-get install clang lld git: rc=0 elapsed_ms=26517
[TIMING] blood pkg fetch: rc=0 elapsed_ms=18386
pkg: 8 verified dependencies

[TIMING] blood check: rc=0 elapsed_ms=2355
ok: check

[TIMING] blood lint: rc=0 elapsed_ms=370
total_lint_findings=30 feed_own=0 html=0 testcontainers=0 blood_std=30

[TIMING] blood test: rc=0 elapsed_ms=1993
ok listed=0 picked=10 executed=10 passed=10 failed=0 skipped=0 refused=0
```

Per-test output and timings (`blood test --show-output --slowest 20`, `rc=0`, `elapsed_ms=468`):

```text
corpus_tests.blood:115: (0, 0)
ok listed=0 picked=10 executed=10 passed=10 failed=0 skipped=0 refused=0
slowest tests 10:
  59 ms  feed.corpus: feed.parse reads what Rome reads
   1 ms  feed.atom: alternate link, first author, terms, xhtml content
   1 ms  feed.rss 2.0: namespaced fields, CDATA, plain text and the raw HTML
   0 ms  feed.dates: RFC 822 and RFC 3339, strict and sloppy
   0 ms  feed.encodings: ISO-8859-1 and Windows-1252 are read as such
   0 ms  feed.readme: parse and read items
   0 ms  feed.rome: fixtures/expected.txt is what Rome reads from the corpus
   0 ms  feed.rss 1.0, 0.91 and Atom 0.3
   0 ms  feed.safety: an external entity stands for nothing, and is never read
   0 ms  feed.what isn't a feed
```

Observations:
- All 30 `advice` lint notices came exclusively from Blood `v0.0.20` stdlib packages (`http`, `tar`, `tls`, `xml`); `jamesward/blood-feed`, `blood-html`, and `blood-testcontainers` each had `0` findings.
- `feed.corpus: feed.parse reads what Rome reads` reported `(0, 0)` differences against `fixtures/expected.txt` (12 feeds, 39 items).
- `feed.rome: fixtures/expected.txt is what Rome reads from the corpus` completed in `0 ms` because no Docker daemon is reachable inside the sandboxed container, so `testcontainers.available()` returned early and the test passed without running Rome.

## 4. Custom Hands-On Functional & Benchmark Tests

In a separate copy (`/tmp/blood-feed-eval`), added `eval_smoke_tests.blood` testing:
1. Real committed feeds (`rust-blog.xml`, 158,771 bytes, and `go-blog.atom`, 325,308 bytes). Note: `rust-blog.xml` is actually an Atom feed (`<feed xmlns="http://www.w3.org/2005/Atom">`) despite the `.xml` extension.
2. Custom XXE/DOCTYPE payload (`<!DOCTYPE rss [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>...<title>Safe &xxe; Item</title>`) — verified `title == ""`, item title normalized to `"Safe Item"` (double space collapsed by `html.text`), and no `/etc/passwd` content leaked.
3. HTML feed discovery via `feed.parse` (`Error.Html { feeds }`) and `feed.discover` with relative RSS and Atom `<link rel="alternate">` tags resolved against `https://example.org/posts/index.html`.
4. Non-feed XML (`<svg><title>hi</title></svg>`) returned `Error.NotAFeed { root: "svg" }` (`its root element is <svg>`).
5. `feed.parse_date` edge cases (`Thu, 01 Jan 26 [REDACTED_IP] GMT`, `Wed, 31 Dec 2025 [REDACTED_IP] EST`, `2026-01-01`, and invalid string returning `.None`).
6. Truncated XML probe (`"<rss><channel><title>cut"`).

### Notable Behavioral Finding: Truncated XML Accepted Without Error

Our custom assertion expecting `Error.Malformed` for `"<rss><channel><title>cut"` failed in both `--dev` and `--release`:

```text
feed.eval: custom xxe payload, html discovery, error variants, and dates (depth 0, Direct) native
  fail cases=1: eval_smoke_tests.blood:36: svg_err=its root element is <svg>
blood failure: assert failed in feed:feed.eval: custom xxe payload, html discovery, error variants, and dates#de8825232abf (eval_smoke_tests.blood:40)
```

Inspecting `feed.blood` lines 191–302 confirmed why: after `xml.Scanner.next()` reaches EOF, `feed.scan` only checks `if root.is_empty()` and does not reject unclosed elements remaining in `stack`. As a result, a truncated RSS/Atom document with a valid root tag returns `.Ok(feed.Feed { ... })` instead of `feed.Error.Malformed`.

### Real Feed Parse Output & Latency Benchmark

```text
eval_smoke_tests.blood:10: rust-blog title=Rust Blog items=10 first=crates.io: API changes for crate versions
eval_smoke_tests.blood:17: go-blog title=The Go Blog items=10 first=Go, 256-bit ECC, and Post-Quantum Cryptography
```

Repeated 50-iteration parses using `std.sys.Clock.now()` (nanoseconds) and `blood test -k eval --slowest 10`:

- **Dev mode (`--dev`)** — separate tests:
  - `feed.eval: bench_rust_50x` (50 × 158,771 B, 500 items): `rust_50x_ns=705924382` (`706 ms`, `14.12 ms/feed`, `10.7 MiB/s`)
  - `feed.eval: bench_go_50x` (50 × 325,308 B, 500 items): `go_50x_ns=1810626886` (`1811 ms`, `36.21 ms/feed`, `8.6 MiB/s`)
- **Dev mode (`--dev`)** — combined test (earlier run):
  - `rust_50x_clock=671488676` (`671 ms`, `13.43 ms/feed`), `go_50x_clock=1759617236` (`1760 ms`, `35.19 ms/feed`), total `2432 ms`
- **Release mode (`--release`)** — separate tests:
  - `feed.eval: bench_rust_50x`: `295 ms` (`5.90 ms/feed`, `25.7 MiB/s`, `2.39x` vs dev)
  - `feed.eval: bench_go_50x`: `1087 ms` (`21.74 ms/feed`, `14.3 MiB/s`, `1.67x` vs dev)
- **Release mode (`--release`)** — combined test (earlier run):
  - `1031 ms` total for 100 parses (~24.2 MB total input, 1,000 items)

## 5. Independent Rome 2.1.2 Parity Check (Without Docker-in-Docker)

Because the disposable container had no Docker socket, we verified `fixtures/expected.txt` directly by installing `openjdk-21-jdk-headless` and downloading the 5 exact Maven Central JARs listed in `tools/rome/Dockerfile` (`rome-2.1.2.jar`, `rome-utils-2.1.2.jar`, `jdom2-2.0.6.1.jar`, `slf4j-api-2.0.16.jar`, `jsoup-1.24.1.jar`), then running `tools/rome/Main.java` directly against `fixtures/corpus`.

```text
[TIMING] apt-get install openjdk-21-jdk-headless: rc=0 elapsed_ms=20421
openjdk version "[REDACTED_IP]" 2026-11-17
[TIMING] Download Rome 2.1.2 and jsoup 1.24.1 JARs: rc=0 elapsed_ms=6132
[TIMING] Run Rome 2.1.2 Main.java on fixtures/corpus: rc=0 elapsed_ms=765
rome-actual.txt lines: 51
expected.txt lines: 51
rome-stderr.txt (first 20 lines):
SLF4J(W): No SLF4J providers were found.
SLF4J(W): Defaulting to no-operation (NOP) logger implementation
SLF4J(W): See https://www.slf4j.org/codes.html#noProviders for further details.
diff_rc=0 diff_lines=0
```

Byte-for-byte match (`diff_rc=0`, `0` diff lines across all 51 lines of `fixtures/expected.txt`), including `edge-latin1.xml` and `edge-cp1252.xml` (which `rome_tests.blood` normally skips because `testcontainers.File` passes UTF-8 text).

## 6. Cleanup

Removed the root-owned temporary files in the remote scratch directory using an ephemeral cleanup container, deleted `/tmp/xrl-lab-20261224-032343-521914155377-48dc34`, and confirmed `docker ps -a --filter "label=xrl.run_id=lab-20261224-032343-521914155377-48dc34"` returned empty (`CLEANUP_OK`).

- Full replay trace: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261224-032343-521914155377-48dc34/events.jsonl)

## 4. Results & Benchmarks

- **Project Overview**: blood-feed is a pre-alpha RSS (0.9x/1.0/2.0) and Atom (0.3/1.0) feed parser library for the Blood language with plain-text extraction via blood-html, date and encoding handling, XXE-safe XML scanning, HTML feed auto-discovery, and Rome 2.1.2 corpus parity tests.
- **Reproducible / Runnable**: `Yes (Verified)`
- **Summary**: Cloned jamesward/blood-feed (commit 990d1b5) in an isolated Ubuntu 24.04 container with Blood v0.0.20, clang 18.1.3, and lld 18.1.3. `blood pkg fetch` verified all 8 locked dependencies, `blood check` and `blood lint` passed with zero findings in the package itself, and `blood test` passed 10/10 tests (matching fixtures/expected.txt with 0 diffs across 12 feeds and 39 items). Independent execution of tools/rome/Main.java with Rome 2.1.2 and jsoup 1.24.1 matched fixtures/expected.txt byte-for-byte (51/51 lines), while a custom smoke test revealed truncated unclosed XML returns Ok instead of Error.Malformed.

### Highlights
- All 10 built-in tests pass in 1,993 ms (468 ms warm), with 0 corpus differences against Rome 2.1.2 across 12 feeds and 39 items; standalone Rome 2.1.2 + jsoup 1.24.1 matched fixtures/expected.txt byte-for-byte (51/51 lines).
- Zero lint findings in jamesward/blood-feed, blood-html, and blood-testcontainers (all 30 advice notices come from Blood v0.0.20 stdlib dependencies http, tar, tls, and xml).
- Release-mode throughput on real committed feeds (50x iterations each): rust-blog.xml (159 KB Atom) parsed in 5.90 ms/feed (25.7 MiB/s, 2.39x faster than dev) and go-blog.atom (325 KB Atom) parsed in 21.74 ms/feed (14.3 MiB/s, 1.67x faster than dev).

| Metric | Claimed | Observed | Notes |
|:-------|:--------|:---------|:------|
| Blood v0.0.20 install | prebuilt Linux x86_64 toolchain via install.sh | 87,299 ms (download + SHA-256 verify + extract) | blood 0.0.20 (#46d1449e, store vintage #c0ae8ad1) |
| blood pkg fetch | fetch locked dependencies from package.lock | 18,386 ms (8 verified dependencies, rc=0) | Includes blood-html, blood-testcontainers, and Blood std packages |
| blood check | type checking passes | 2,355 ms (rc=0, ok: check) | First cold check on fresh container |
| blood lint | lint free of findings in this package | 370 ms (rc=0, 0 findings in feed/html/testcontainers; 30 advice notices in Blood std deps) | Matches AGENTS.md requirement |
| blood test | unit, corpus, README, and Rome tests pass | 1,993 ms cold / 468 ms warm (10/10 passed, 0 failed, 0 skipped, 0 refused) | corpus_tests took 59 ms with (0, 0) diffs; rome_tests returned early in 0 ms without Docker |
| Independent Rome 2.1.2 parity | fixtures/expected.txt matches Rome 2.1.2 + jsoup | 765 ms runtime, 51/51 lines identical (diff_rc=0, 0 diff lines) | Verified directly with OpenJDK 21 and the 5 Maven Central JARs from tools/rome/Dockerfile, including Latin-1 and CP-1252 |
| Real-feed parse latency (rust-blog.xml, 158,771 B, 10 items) | N/A | dev: 14.12 ms/feed (706 ms / 50x) | release: 5.90 ms/feed (295 ms / 50x, 25.7 MiB/s) | rust-blog.xml is an Atom feed despite .xml extension |
| Real-feed parse latency (go-blog.atom, 325,308 B, 10 items) | N/A | dev: 36.21 ms/feed (1,811 ms / 50x) | release: 21.74 ms/feed (1,087 ms / 50x, 14.3 MiB/s) | Measured via std.sys.Clock.now() and blood test --slowest |

### Self-Healing Fixes
- Default container user (uid=1000) in local/claude-tokyo:ubuntu24 lacked write permission to apt lists/archives and did not have git, clang, or lld installed.: Ran the disposable container with --user 0:0 (keeping --cap-drop=ALL and --security-opt=no-new-privileges) and redirected apt-get cache/lists to root-owned /tmp/apt via -o APT::Sandbox::User=root -o Dir::Cache=/tmp/apt/cache -o Dir::State::lists=/tmp/apt/lists. -> clang 18.1.3, lld 18.1.3, git 2.43.0, and later openjdk-21-jdk-headless installed cleanly inside the ephemeral container (rc=0).
- blood pkg fetch failed with Permission denied writing to [REDACTED_PATH]/.cache/blood/pkgs when running as uid=0.: Created /work/home and pointed the container home directory there before running blood commands. -> blood pkg fetch downloaded and verified all 8 dependencies cleanly (rc=0, 18,386 ms).
- Initial custom eval_smoke_tests.blood used nonexistent std.sys.Clock.monotonic_ms() and passed a 5-tuple without std.Show to dbg().: Inspected std.sys.Clock via `blood show std.sys.Clock --sig` and switched to std.sys.Clock.now() with formatted strings for dbg(). -> eval_smoke_tests.blood typechecked cleanly (rc=0) and produced nanosecond timings and exact diagnostic outputs.

### Setup Caveats & Gotchas
- Truncated XML with a valid root tag (e.g., "<rss><channel><title>cut") is silently accepted as Ok instead of failing with feed.Error.Malformed because feed.scan only checks root.is_empty() at EOF and does not check for unclosed tags remaining in stack (feed.blood:297-302).
- Blood v0.0.20 requires clang and lld installed to compile/link tests (matching CI workflow .github/workflows/test.yml).
- rome_tests.blood silently returns early and reports pass in 0 ms when no Docker daemon is reachable, and even with Docker it skips edge-latin1.xml and edge-cp1252.xml because testcontainers.File transfers UTF-8 text.
- blood-feed and the Blood toolchain are pre-alpha (v0.0.20); blood lint emits 30 advice notices from vendored Blood std packages (http, tar, tls, xml), though none originate in blood-feed itself.
- Custom smoke test confirmed html.text collapses consecutive spaces left behind when an undeclared entity like &xxe; is stripped ("Safe &xxe; Item" becomes "Safe Item"), and the committed rust-blog.xml fixture is actually Atom format despite its .xml extension.

### Quote Tweet Draft
> For Blood devs needing RSS and Atom parsing, blood-feed parses a 159 KB feed in 5.90 ms (25.7 MiB/s) in release mode with 0 diffs vs Rome 2.1.2 across 12 feeds. You'll need clang and lld to link tests.
> 
> Full hands-on test log & gotchas in the reply below.
