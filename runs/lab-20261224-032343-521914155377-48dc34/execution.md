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
