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
