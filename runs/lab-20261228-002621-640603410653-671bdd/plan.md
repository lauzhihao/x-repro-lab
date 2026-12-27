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
