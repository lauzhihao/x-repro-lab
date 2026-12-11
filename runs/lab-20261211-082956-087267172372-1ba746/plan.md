# Hands-on Evaluation Plan: `kritishmohapatra/100_Days_100_IoT_Projects`

## 1. Execution Environment
- **Target node**: `ubuntu_rtx5060` (`ubuntu-rtx5060`), connected over SSH with `-o BatchMode=yes -o IdentityAgent=none -o IdentitiesOnly=yes -i ~/.ssh/id_rsa` (bypassing the local SSH agent which refused key signing).
- **Container isolation**: All repository cloning, inspection, syntax validation, and runtime tests run inside disposable Docker containers (`--rm --name xrl-lab-20261211-082956-087267172372-1ba746 --label xrl.run_id=lab-20261211-082956-087267172372-1ba746 --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8 -v /tmp/xrl-lab-20261211-082956-087267172372-1ba746:/work -w /work`).
- **Container images**: `local/claude-tokyo:ubuntu24` for outbound GitHub cloning and HTTP checks; `python:3.12-slim` (mounting the same `/work` directory) if needed for Python 3.12 static audit and mocked hardware execution.

## 2. Deployment & Test Steps
1. **Toolchain probe & clone**: Verify `git`, `python3`, `curl`, and `micropython` availability inside `local/claude-tokyo:ubuntu24`, clone `https://github.com/kritishmohapatra/100_Days_100_IoT_Projects.git`, and record clone timing, repository size, commit count, and commit history span.
2. **Full repository structural & syntax audit**:
   - Cross-check root `README.md` project table rows against actual top-level project directories (expected ~100 days).
   - Verify per-project completeness: `README.md`, code files (`.py`, `.ino`, `.html`, etc.), circuit diagrams/images, and Wokwi configuration/links (`diagram.json`, `wokwi.toml`, `wokwi.com`).
   - Run `ast.parse` and `py_compile` across every `.py` file and check import dependencies against local project modules vs external third-party MicroPython drivers.
   - Classify projects by platform (MicroPython vs Desktop CPython vs Arduino) and claimed sensors/concepts (DHT11, PIR, HC-SR04, MQ gas, ADC, PWM, Wi-Fi, WebSocket, BLE, Web Server, Blynk, Telegram).
3. **Hands-on mocked runtime verification**:
   - Run an in-process MicroPython shim (`machine`, `network`, `dht`, `utime`, `usocket`, `urequests`, `bluetooth`) with deterministic loop-bounding across 6–8 representative projects spanning early, mid, and late days (including LDR night light, potentiometer PWM dimmer, live `localhost` HTTP test for the DHT11 ESP32 Web Server, Raspberry Pi Pico, Ultrasonic/PIR/Gas, and a Telegram/Blynk/BLE project).
   - Check a sample of Wokwi project links via HTTP `HEAD` requests to confirm accessibility.
4. **Cleanup & artifact generation**: Remove the remote `/tmp/xrl-lab-20261211-082956-087267172372-1ba746` directory, verify no labeled containers remain, and write `execution.md` and `result.json`.

## 3. Expected Observable Behavior
- Complete quantitative audit of project count, README links, circuit diagrams, Wokwi assets, and `.py` syntax pass rate.
- Real execution traces from mocked MicroPython hardware scripts and an HTTP 200 HTML response containing mocked sensor telemetry from the Day 3 ESP32 Web Server.
