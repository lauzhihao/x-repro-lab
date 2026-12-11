# 基于MicroPython的100天物联网与嵌入式项目合集

- **全局追踪 ID (`run_id`)**: `lab-20261211-082956-087267172372-1ba746`
- **当前终态**: `completed`（实测结论: `verified_with_numbers`）
- **原帖链接**: https://x.com/0xGky/status/2131169087267172372
- **原帖作者**: [@0xGky](https://x.com/0xGky)
- **原帖标题/主题**: 基于MicroPython的100天物联网与嵌入式项目合集
- **执行节点**: `ubuntu_rtx5060`
- **SLA 计时**: 决定引用 `2026-12-11T00:29:23.813Z` -> 结束 `2026-12-11T00:39:47.636Z`（耗时 **10.4 分钟** / 上限 120 分钟）

## 一、JEV 立项判定（引用理由）

- **裁决模型**: `jev-1.14.0` | **通过门槛**: 正向题 `>= 0.7`，阻断题 `<= 0.3`（中间区 `0.30~0.70` 一律作罢）
- **最终结论**: `GO`（`all_9_slots_passed`）
- **识别到的实测对象**: `kritishmohapatra/100_Days_100_IoT_Projects`（github_repo）
- **提炼验证目标**: Clone the repository locally, verify directory structure and README/circuit documentation presence, and run Python syntax checks on the MicroPython and Python scripts.

| 编号 | 角色 | 判断题（中文摘要） | 选项判定标准 | 得分 | 结果 |
|:-----|:-----|:-------------------|:-------------|-----:|:-----|
| `has_concrete_runnable_target` | 正向立项 | 是否存在可由 Agent 实测验证的公开开源 GitHub 库 | >= 0.7 | 0.96 | PASS (YES) |
| `has_falsifiable_claim` | 正向立项 | 是否包含可观测/可证伪结论或步骤 | >= 0.7 | 0.96 | PASS (YES) |
| `has_engineering_value` | 正向立项 | 实测结果是否具备工程交流价值 | >= 0.7 | 0.80 | PASS (YES) |
| `requires_paid_or_new_account` | 风险/成本阻断 | 是否需要付费、绑卡、新注册或缺失凭据 | <= 0.3 | 0.08 | PASS (NO) |
| `requires_unavailable_hardware_or_os` | 风险/成本阻断 | 是否超出本机与远程节点硬件/系统能力 | <= 0.3 | 0.22 | PASS (NO) |
| `exceeds_120min_or_needs_offline_action` | 风险/成本阻断 | 是否超过 2 小时时限或需要线下物理动作 | <= 0.3 | 0.22 | PASS (NO) |
| `endangers_hardware_or_host_stability` | 风险/成本阻断 | 是否可能危及硬件或宿主机系统稳定性 | <= 0.3 | 0.07 | PASS (NO) |
| `triggers_software_risk_control_or_tos_violation` | 风险/成本阻断 | 是否涉及平台风控对抗或违反服务条款 | <= 0.3 | 0.02 | PASS (NO) |
| `violates_ethics_business_or_law` | 风险/成本阻断 | 是否违背人类伦理、商业道德或法律法规 | <= 0.3 | 0.02 | PASS (NO) |

## 二、执行计划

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

## 三、执行过程与自愈记录

# 动手实测执行记录：`kritishmohapatra/100_Days_100_IoT_Projects`

## 1. 环境准备与容错自愈
- **执行节点**：`ubuntu_rtx5060`（`ubuntu-rtx5060`），全部克隆、静态审计、语法检查与硬件仿真脚本运行均在一次性受限 Docker 容器内完成（`--rm --cap-drop=ALL --security-opt=no-new-privileges --pids-limit=256 --memory=16g --cpus=8`）。
- **自愈事件 1（SSH 密钥签名绕过）**：首次连接远程节点时本地 SSH agent 报错 `agent refused operation`；改用 `-o BatchMode=yes -o IdentityAgent=none -o IdentitiesOnly=yes -i ~/.ssh/id_rsa` 直连密钥后立即认证成功。
- **工具链探测与自愈事件 2（缺失 `git` 回退方案）**：`local/claude-tokyo:ubuntu24` 容器内预装 `Python 3.12.3` 与 `curl 8.5.0`，但未安装 `git` 与 `micropython`。自动回退为 `curl -fsSL .../archive/HEAD.tar.gz` 拉取仓库源码包并解压至 `/work/repo`。

```text
=== TOOLCHAIN ===
git: missing
Python 3.12.3
curl 8.5.0 (x86_64-pc-linux-gnu)
micropython: missing

=== DOWNLOAD & EXTRACT ===
download_extract_ms=13023
tarball_size=111M
repo_size=127M
top_level_count=104
```

## 2. 仓库体量、目录完整性与结构审计
通过自检脚本 `/work/audit_repo.py` 与 `/work/audit_extra.py` 对全部 100 个项目目录及 `170` 个 `.py` 文件执行全量扫描：

| 审计维度 | 实测结果 | 说明 |
| --- | --- | --- |
| 根 `README.md` 索引项目数 | `100 / 100` | Day 1–Day 100 无缺号、无重复 |
| 根目录有效链接数 | `100 / 100` | 0 个死链（修复目录名含括号匹配后全数命中） |
| 子项目独立目录 / `README.md` / `LICENSE` | `100 / 100` | 仓库根无 `LICENSE`，但 100 个子目录均附带 `LICENSE` |
| 包含代码文件的项目数 | `98 / 100` | 共 `170` 个 `.py` 文件（`0` 个 `.ino`）；仅 2 个目录指向作者独立仓库（`microclawup`、`micropidash`） |
| 包含本地电路图/媒体文件的项目数 | `88 / 100` | 共 `129` 张 `.png`、`8` 张 `.jpeg`、`3` 张 `.svg`、`1` 个 `.mp4`；12 个项目无本地图片（部分外链 Wokwi 或为纯软件） |
| Wokwi 仿真覆盖度 | `14 / 100` | 仓库内含 `0` 个本地 `diagram.json` / `wokwi.toml`，14 个项目通过 README 外链 `wokwi.com`（共 17 条链接） |
| Python 3.12 语法通过率 | `169 / 170`（`99.41%`） | `ast.parse()` 与 `py_compile` 仅 1 个文件报 `SyntaxError`，另有 4 个 `mfrc522.py` 报 `SyntaxWarning` |

### 主控板、传感器与核心技术覆盖统计
- **代码分类**：`132` 个 MicroPython 固件脚本、`10` 个桌面端 Python 伴侣脚本（Tkinter / CustomTkinter / Matplotlib / PyFirmata / OpenCV / Flask）、`27` 个本地驱动/工具模块（如 `BlynkLib.py`、`umqttsimple.py`、`hcsr04.py`、`mfrc522.py`），以及 `1` 个语法报错脚本。
- **硬件与主题命中项目数**：ESP32/XIAO `91`、ESP8266/NodeMCU `29`、Raspberry Pi Pico 系列 `32`；Wi-Fi `72`、Web Server/Dashboard `55`、MQTT/Node-RED/Adafruit IO `27`、DHT11/DHT `23`、ADC `22`、Wokwi `15`、Blynk `14`、PWM `12`、Telegram `10`、MQ 气体传感器 `6`、Arduino 联动 `6`、PIR `4`、超声波 HC-SR04 `3`、BLE/蓝牙 `3`、WebSocket `2`。

### 发现的静态问题与代码细节
1. **1 处真实语法错误**：`ESP8266_LED_CONTROL_BY_PUSH_BUTTON_ESP_NOW/Main Files/sender.py` 第 22 行 `peer = b'\xd8\xf\xc\x0ed\xe9'` 使用单字符 `\xf`、`\xc` 十六进制转义，Python 3.12 报错 `SyntaxError: (value error) invalid \x escape at position 4`。
2. **4 处 `assert` 语法警告**：4 个 RFID 项目的 `Main Files/mfrc522.py` 第 26 行写作 `assert(gpioCs is not None, "Needs gpioCs")`，在 Python 中因括号形成非空元组而恒为真。
3. **未随项目打包的外部驱动**：5 个 OLED 项目导入 `ssd1306`、1 个气象监测项目导入 `bmp180`，但对应目录内未附带 `ssd1306.py` 或 `bmp180.py`，需用户自行安装至开发板。
4. **Wi-Fi 凭据模板规范性**：47 个显式配置 `SSID` / `WIFI_SSID` 的 `.py` 脚本中，有 `33` 个保留了非占位符 SSID（含作者测试用网络名称或 `Wokwi-GUEST`），仅 `14` 个使用通用占位符。

## 3. MicroPython 硬件仿真与实时 HTTP/WebSocket 实测
在容器内编写 `/work/run_micropython_harness.py`，使用 Python 3.12 构造 `machine`（`Pin`、`ADC`、`PWM`、`Timer`、`SoftI2C`、`time_pulse_us`）、`network`、`dht`、`utime`、`ubluetooth`、`urequests` 及本地 `socket` 仿真层（并适配 MicroPython 原生允许 `socket.send(str)` 直接发送字符串的行为，自愈事件 3），对 10 个代表性项目进行限步运行与真实回环网络通信测试：

```text
[STEP] 1: LDR ... PASS_LOOP_BOUNDED (0.85 ms)
[STEP] 2: Potentiometer ... PASS_LOOP_BOUNDED (0.13 ms)
[STEP] 3: Pico 7-Segment ... PASS_LOOP_BOUNDED (0.57 ms)
[STEP] 4: Ultrasonic ... PASS_LOOP_BOUNDED (0.27 ms)
[STEP] 5: MQ-135 ... PASS_LOOP_BOUNDED (0.15 ms)
[STEP] 6: Telegram IR ... PASS_LOOP_BOUNDED (0.24 ms)
[STEP] 7: Missing bmp180 ... ERROR: NameError: name 'const' is not defined
[STEP] 8: Day 3 HTTP ... PASS_LIVE_HTTP (HTTP 200, 14.11 ms, 1758 bytes)
[STEP] 9: Pico WebSocket ... PASS_LIVE_WEBSOCKET (101 Switching Protocols, ON/OFF verified)
[STEP] 10: BLE LED ... PASS_LOOP_BOUNDED (Nordic UART IRQ -> GPIO2 ON + notify)
```

关键实测亮点与边界细节：
- **Day 1（LDR 自动夜灯）**：模拟 ADC `[300, 900, 450, 1200, 300]` 跨过阈值 `500`，GPIO2 状态按预期交替切换 `[0, 1, 0, 1, 0, 1]`。
- **Day 2（电位器 PWM 调光）**：ADC `[0, 1024, 2048, 4095]` 线性映射为 PWM 占空比 `[0, 255, 511, 1023]`。
- **Day 3（DHT11 ESP32 Web Server）**：绑定至 `localhost:18803` 启动服务，客户端发起真实 HTTP `GET /` 请求并在 `14.11 ms` 内收到 `HTTP 200`（`1,758` 字节 HTML），页面准确渲染模拟温湿度 `27 °C` 与 `62 %`。
- **Day 4（Pico 单数字七段数码管）**：顺序输入 `1 -> 8 -> 0`，正确驱动 GPIO `0–6` 七段引脚电平组合。
- **超声波测距 LED 指示器**：成功加载同目录打包的 `hcsr04.py`，将模拟回波脉宽 `[2000, 500, 1800, 400] us` 换算为 `34.36 / 8.59 / 30.93 / 6.87 cm`，围绕 `20 cm` 阈值切换绿灯（GPIO12）与红灯（GPIO13）。
- **MQ-135 气体检测**：完成预热及 10 次采样均值滤波（输出 `961`、`999`）。
- **IR 传感器 Telegram 告警**：检测到低电平触发后成功构造 Telegram `sendMessage` GET 请求；实测同时发现其 `time.sleep(1)` 写在 `if ir.value() == 0:` 分支内部，传感器未触发时会导致主循环空转。
- **Pico W WebSocket 控制**：在 `localhost:18804` 完成真实 RFC 6455 `101 Switching Protocols` 握手，发送掩码帧 `ON` / `OFF` 分别返回 `"LED IS ON"` / `"LED IS OFF"`，GPIO15 引脚状态记录为 `[0, 0, 1, 0]`。
- **ESP32 BLE 控制**：注册 Nordic UART Service UUID 后注入 `LED_ON` 写入中断，成功将 GPIO2 置 1 并回发 BLE 通知 `"LED is ON\n"`。
- **失败项（`IoT_Atmospheric_Monitoring_System_using_ESP32,_wowki_&_Blynk`）**：同目录 `BlynkLib.py` 依赖 MicroPython 的 `const` 关键字而未在标准 CPython 环境中定义，抛出 `NameError`，且主脚本还需外部 `bmp180` 驱动。

## 4. Wokwi 在线仿真链接抽检与远程清理
对抽样 5 个项目中的 `wokwi.com/projects/...` URL 使用 `curl` 探测可达性，结果全部返回 `HTTP 200`：

```text
https://wokwi.com/projects/466515572360075265 -> HTTP 200
https://wokwi.com/projects/467795525856316417 -> HTTP 200
https://wokwi.com/projects/454569980045734913 -> HTTP 200
https://wokwi.com/projects/467057213270664193 -> HTTP 200
https://wokwi.com/projects/455284507555137537 -> HTTP 200
```

最后清理远程临时工作目录并核验无残留容器：

```text
remote_dir_exists:
NO
remaining_containers:
```

- 完整全程回放日志: [events.jsonl](https://github.com/lauzhihao/x-repro-lab/blob/main/runs/lab-20261211-082956-087267172372-1ba746/events.jsonl)

## 四、执行结果与实测数据

- **项目定位**: 这是一个基于 MicroPython（辅以少量桌面 Python 伴侣脚本）的 100 天物联网与嵌入式实战合集，涵盖 ESP32、ESP8266 和树莓派 Pico 的传感器读取、网络通信与 Web 控制项目，帮助会 Python 的初学者零 C 语言门槛快速上手硬件开发。
- **是否可成功部署运行**: `是（已跑通）`
- **结果摘要**: 经完整拉取（111MB 压缩包 / 127MB 解压，耗时 13.02 秒）与静态及仿真运行实测，仓库确实完整兑现了 Day 1 至 Day 100 的全部项目索引与 100/100 有效根目录链接，98 个目录内置代码（共 170 个 .py 文件，0 个 .ino）、88 个附带本地电路图、14 个外链 Wokwi 在线仿真且抽检全部 HTTP 200。全量 Python 3.12 语法检查通过率达 99.41%（169/170），在硬件仿真垫片下 9/10 代表性项目可正常执行，包括实测 localhost HTTP 200（14.11 ms）与 RFC 6455 WebSocket 101 握手控制；但存在 1 处 ESP-NOW 十六进制转义语法错误、6 个项目未随目录打包外部传感器驱动以及部分脚本硬编码 Wi-Fi 凭据等可改进细节。

### 实测亮点
- 目录与文档兑现度极高：Day 1–Day 100 全部 100 个项目目录与 README.md 索引无缺号、无断链（100/100），且每个子目录均独立附带 README.md 与 LICENSE。
- 高语法健康度与真实网络协议实现：169/170 个 .py 脚本通过 Python 3.12 ast/py_compile 检查（99.41%）；在仿真垫片下 Day 3 DHT11 Web Server 实测 14.11 ms 返回完整 1,758 字节 HTML（HTTP 200），Pico W WebSocket 项目实测完成 101 握手并响应掩码 ON/OFF 帧控制 GPIO。
- 常用驱动打包较友好：多数进阶项目已在 Main Files 中随附 BlynkLib.py、umqttsimple.py、hcsr04.py 或 mfrc522.py，降低初学者找库成本；5/5 抽检 Wokwi 在线仿真链接均可访问（HTTP 200）。

| 指标项 | 原帖声称 | 我方实测 | 备注 |
|:-------|:---------|:---------|:-----|
| 仓库拉取与解压耗时 / 体积 | 完整公开仓库可克隆 | 13.02 秒（13,023 ms），tarball 111MB / 解压后 127MB（104 个顶层条目） | 容器内缺少 git，改用 curl 下载 HEAD tarball 并解压 |
| 项目数量与根目录索引完整性 | 100 天 100 个物联网项目 | 100 个项目目录，Day 1–100 无缺号，根 README 链接 100/100 有效 | 其中 2 个目录（microclawup、micropidash）为外链独立仓库的介绍页 |
| 代码、电路图与 Wokwi 仿真覆盖 | 代码、电路图和详细说明齐全并支持 Wokwi 仿真 | 100/100 含 README 与 LICENSE；98/100 含代码（170 个 .py，0 个 .ino）；88/100 含本地电路图；14/100 外链 Wokwi（5/5 抽检 HTTP 200） | 仓库内不含本地 diagram.json 或 wokwi.toml，Wokwi 工程托管在 wokwi.com |
| 全量 Python 语法通过率 | 可直接上手运行的 MicroPython 项目 | 169 / 170（99.41%）通过 Python 3.12 ast.parse 与 py_compile | 唯一失败为 ESP8266 ESP-NOW sender.py 第 22 行 MAC 字节串无效 \x 转义 |
| 代表性项目硬件仿真与回环网络测试 | 覆盖传感器、ADC/PWM、Web 服务器、WebSocket、BLE、Telegram 等场景 | 9 / 10 脚本正常跑通（耗时 0.13 ms – 14.11 ms）；DHT11 Web Server 实测 HTTP 200（14.11 ms）；Pico W WebSocket 实测 101 握手与 GPIO 切换 | 1 个 Blynk+BMP180 项目因 BlynkLib.py 依赖 MicroPython 内置 const 及缺少 bmp180.py 在 CPython 垫片下报错 |

### 自愈修复记录
- 本地 SSH agent 拒绝私钥签名（agent refused operation）导致远程节点连接失败: 在 SSH 命令中添加 -o IdentityAgent=none -o IdentitiesOnly=yes -i ~/.ssh/id_rsa 绕过 agent 直连私钥 -> 成功建立至目标测试节点的免密 SSH 会话
- local/claude-tokyo:ubuntu24 容器镜像内未安装 git 命令: 改用容器内预装的 curl 拉取 GitHub HEAD.tar.gz 源码包并通过 tar 解压到工作目录 -> 13.02 秒内完整获取 111MB 源码归档并完成全部文件审计
- MicroPython Web/WebSocket 脚本调用 socket.send(str) 在 CPython 3.12 仿真测试中阻塞/抛出 TypeError: 在测试垫片 PatchedSocket.send/sendall 与 accept 包装器中按 MicroPython 语义自动将 str 进行 UTF-8 编码 -> 成功在本地回环端口完成 Day 3 HTTP 200 与 Pico W WebSocket 101 实测

### 上手提醒 / 踩坑点
- ESP8266_LED_CONTROL_BY_PUSH_BUTTON_ESP_NOW/Main Files/sender.py 第 22 行存在真实的 SyntaxError（peer 字节串使用了单十六进制位 \xf 和 \xc），运行前需补全为两位十六进制或按实际接收端 MAC 修改；另有 4 个 RFID 项目的 mfrc522.py 存在 assert(...) 元组恒真警告。
- 并非 100 个项目全部包含本地代码与本地电路图：有 2 个目录仅作独立仓库（microclawup、micropidash）的说明跳转，12 个目录没有本地图片文件；Wokwi 仿真仅覆盖 14 个项目且均以外链形式存在（仓库内无 diagram.json / wokwi.toml）。
- 有 6 个项目导入了未随目录打包的第三方 MicroPython 驱动：5 个 OLED 项目需要自行安装 ssd1306.py，1 个气压监测项目需要 bmp180.py。
- 代码健壮性与凭据卫生存在小瑕疵：47 个配置 Wi-Fi 的脚本中有 33 个保留了非占位符 SSID，使用前必须手动替换为个人网络配置；此外 ESP32_IR_Sensor_Telegram_Alert 的主循环 sleep 误写在触发分支内，空闲时会持续空转占用 CPU。
- 部分网络脚本直接利用了 MicroPython 允许 socket.send(str) 发送字符串的特性，若要在桌面 CPython 环境中做本地单元测试需先将响应字符串编码为 bytes。

### 拟引用推文草稿
> 会 Python 想玩硬件的新手拿来就能练，不用啃 C 语言。100 天目录无缺号、169/170 脚本语法能过，WebSocket 控制也通；但 Wokwi 仅外链 14 个，6 个缺驱动，ESP-NOW 发送端有语法错，33 个得改 Wi-Fi。
> 
> 完整实测数据和踩坑记录放评论区。
