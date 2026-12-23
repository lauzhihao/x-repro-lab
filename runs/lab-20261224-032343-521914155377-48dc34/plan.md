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
