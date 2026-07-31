"use client";

import { useState } from "react";
import LiveOperations from "./live-operations";
import CustomBuilder from "./custom-builder";

const Icon = ({ children }: { children: React.ReactNode }) => (
  <span className="icon">{children}</span>
);

const nav = [
  ["overview", "●", "Live trial"],
  ["devices", "◉", "Devices"],
  ["automations", "⌁", "Automations"],
  ["hardware", "⬡", "Hardware designer"],
  ["widgets", "▦", "Widget studio"],
  ["library", "▤", "Device library"],
  ["connect", "＋", "Connect hardware"],
  ["camera", "◫", "Cameras"],
  ["shop", "▣", "Shop"],
];

const devices = [
  {
    name: "House tank",
    type: "Ultrasonic level",
    value: "38%",
    meta: "Updated 2 min ago",
    tone: "amber",
  },
  {
    name: "Pump 1",
    type: "ESP32 pump controller",
    value: "Running",
    meta: "1,420 RPM · 2.8 kW",
    tone: "green",
  },
  {
    name: "North weather",
    type: "LoRa weather station",
    value: "24.6°C",
    meta: "Humidity 61% · 13 km/h",
    tone: "blue",
  },
  {
    name: "Cattle yards",
    type: "Solar camera",
    value: "Online",
    meta: "Battery 87% · Live feed",
    tone: "green",
  },
];

function Sidebar({
  active,
  setActive,
}: {
  active: string;
  setActive: (v: string) => void;
}) {
  return (
    <aside className="sidebar glass">
      <button className="brand" onClick={() => setActive("marketing")}>
        <span className="brandmark">F</span>
        <span>
          FarmPilot<em>.io</em>
        </span>
      </button>
      <div className="farm-switch">
        <span className="farm-icon">MK</span>
        <div>
          <small>FARM</small>
          <strong>McKenzie Acres</strong>
        </div>
        <span>⌄</span>
      </div>
      <nav>
        {nav.map(([id, icon, label]) => (
          <button
            key={id}
            className={active === id ? "active" : ""}
            onClick={() => setActive(id)}
          >
            <Icon>{icon}</Icon>
            {label}
          </button>
        ))}
      </nav>
      <div className="side-bottom">
        <div className="signal">
          <span className="pulse" />
          Gateway online <small>12 devices</small>
        </div>
        <button>
          <Icon>?</Icon>Help & support
        </button>
        <button>
          <Icon>⚙</Icon>Settings
        </button>
        <button className="admin-link" onClick={() => setActive("admin")}>
          <Icon>♜</Icon>Platform admin
        </button>
        <div className="user">
          <span>JM</span>
          <div>
            <strong>Jack McKenzie</strong>
            <small>Farm owner · Demo</small>
          </div>
          <b>⋮</b>
        </div>
      </div>
    </aside>
  );
}

function Header({ title }: { title: string }) {
  return (
    <header className="topbar">
      <div>
        <small>MCKENZIE ACRES</small>
        <h1>{title}</h1>
      </div>
      <div className="top-actions">
        <button className="weather">
          ☀ <span>24°C</span> Clear
        </button>
        <button className="round">⌕</button>
        <button className="round">
          ♢<i />
        </button>
        <button className="avatar">JM</button>
      </div>
    </header>
  );
}

function MockOverview({ go }: { go: (v: string) => void }) {
  const [pump, setPump] = useState(true);
  return (
    <>
      <Header title="Good morning, Jack" />
      <main className="content">
        <section className="welcome">
          <div>
            <span className="eyebrow">FRIDAY, 31 JULY</span>
            <h2>Your farm is running smoothly.</h2>
            <p>One automation is active. All critical systems are online.</p>
          </div>
          <button className="primary" onClick={() => go("automations")}>
            ＋ Create automation
          </button>
        </section>
        <section className="stats">
          <div>
            <small>CONNECTED DEVICES</small>
            <strong>12</strong>
            <span>
              <b className="ok">●</b> 12 online
            </span>
          </div>
          <div>
            <small>ACTIVE AUTOMATIONS</small>
            <strong>5</strong>
            <span>
              <b className="ok">●</b> 1 running now
            </span>
          </div>
          <div>
            <small>WATER STORAGE</small>
            <strong>68%</strong>
            <span>Across 3 tanks</span>
          </div>
          <div>
            <small>GATEWAY SIGNAL</small>
            <strong>Strong</strong>
            <span>Last seen just now</span>
          </div>
        </section>
        <div className="grid-main">
          <section className="panel">
            <div className="section-head">
              <div>
                <small>LIVE STATUS</small>
                <h3>Across the farm</h3>
              </div>
              <button onClick={() => go("devices")}>View all devices →</button>
            </div>
            <div className="device-grid">
              {devices.map((d) => (
                <article className="device" key={d.name}>
                  <div className={`device-symbol ${d.tone}`}>
                    {d.type.includes("tank") || d.name.includes("tank")
                      ? "◒"
                      : d.name.includes("Pump")
                        ? "⌁"
                        : d.name.includes("weather")
                          ? "☀"
                          : "◉"}
                  </div>
                  <div className="device-copy">
                    <small>{d.type}</small>
                    <h4>{d.name}</h4>
                    <strong className={d.tone}>{d.value}</strong>
                    <span>{d.meta}</span>
                  </div>
                  {d.name === "Pump 1" && (
                    <button
                      className={`toggle ${pump ? "on" : ""}`}
                      aria-label="Toggle pump"
                      onClick={() => setPump(!pump)}
                    >
                      <i />
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>
          <aside className="panel activity">
            <div className="section-head">
              <div>
                <small>ACTIVITY</small>
                <h3>Today</h3>
              </div>
              <button>•••</button>
            </div>
            <div className="timeline">
              <div>
                <i className="green" />
                <strong>Pump 1 started</strong>
                <p>House tank fell below 40%</p>
                <small>9:42 AM · Automation</small>
              </div>
              <div>
                <i className="blue" />
                <strong>Weather report synced</strong>
                <p>North weather station</p>
                <small>9:30 AM · Sensor</small>
              </div>
              <div>
                <i className="amber" />
                <strong>Low tank alert</strong>
                <p>House tank reached 38%</p>
                <small>9:41 AM · Alert</small>
              </div>
              <div>
                <i />
                <strong>Firmware updated</strong>
                <p>Cattle yards camera</p>
                <small>7:15 AM · System</small>
              </div>
            </div>
            <button className="full">View full activity</button>
          </aside>
        </div>
        <section className="automation-strip">
          <div className="auto-icon">⌁</div>
          <div>
            <small>RUNNING AUTOMATION</small>
            <h3>Keep house tank full</h3>
            <p>Started 4 minutes ago</p>
          </div>
          <div className="logic">
            <span>IF</span>
            <strong>House tank</strong>
            <b>is below</b>
            <strong>40%</strong>
            <em>→</em>
            <span>THEN</span>
            <strong>Start Pump 1</strong>
            <b>until</b>
            <strong>95%</strong>
          </div>
          <button onClick={() => go("automations")}>Open automation →</button>
        </section>
      </main>
    </>
  );
}

function Overview({ go: _go }: { go: (v: string) => void }) {
  return <LiveOperations />;
}

function Automations() {
  const [deployed, setDeployed] = useState(false);
  const [template, setTemplate] = useState(false);
  return (
    <>
      <Header title="Automation builder" />
      <main className="content builder-page">
        <div className="template-bar">
          <div>
            <small>START FASTER</small>
            <strong>
              {template
                ? "Tank refill template applied"
                : "Use a proven farm automation"}
            </strong>
          </div>
          {[
            "Tank refill",
            "Frost alert",
            "Irrigation schedule",
            "Pump protection",
          ].map((x) => (
            <button key={x} onClick={() => setTemplate(true)}>
              {x}
            </button>
          ))}
          <button className="browse">Browse 24 templates →</button>
        </div>
        <div className="builder-top">
          <div>
            <span className="back">←</span>
            <div>
              <small>AUTOMATION</small>
              <h2>
                Keep house tank full <i>{deployed ? "Live" : "Draft"}</i>
              </h2>
            </div>
          </div>
          <div>
            <button className="secondary">▶ Simulate with live data</button>
            <button className="primary" onClick={() => setDeployed(true)}>
              {deployed ? "✓ Live on gateway" : "Review & deploy"}
            </button>
          </div>
        </div>
        <div className="builder">
          <aside className="blocks">
            <small>COMPATIBLE BLOCKS · 48</small>
            <label>⌕ Search devices, sensors & actions</label>
            <div className="block-source">
              <button className="active">All</button>
              <button>FarmPilot</button>
              <button>BYO</button>
            </div>
            <h4>TRIGGERS</h4>
            {[
              "Sensor value",
              "Time & schedule",
              "Weather condition",
              "Device state",
              "Geofence event",
            ].map((x, i) => (
              <button key={x}>
                <Icon>{["◒", "◷", "☀", "⬡", "◎"][i]}</Icon>
                <span>
                  <strong>{x}</strong>
                  <small>
                    {
                      [
                        "12 compatible sensors",
                        "Local or recurring",
                        "Live forecast or sensor",
                        "Online, fault or running",
                        "Vehicle enters or leaves",
                      ][i]
                    }
                  </small>
                </span>
                <b>⠿</b>
              </button>
            ))}
            <h4>LOGIC & ACTIONS</h4>
            {[
              "Control device",
              "And / Or condition",
              "Send alert",
              "Wait / delay",
              "Set fail-safe",
            ].map((x, i) => (
              <button key={x}>
                <Icon>{["⌁", "⑂", "♢", "◷", "⚠"][i]}</Icon>
                <span>
                  <strong>{x}</strong>
                  <small>
                    {
                      [
                        "9 compatible controllers",
                        "Add decision logic",
                        "SMS, push or email",
                        "Pause before next step",
                        "Safe state on failure",
                      ][i]
                    }
                  </small>
                </span>
                <b>⠿</b>
              </button>
            ))}
          </aside>
          <section className="canvas">
            <div className="zoom">−　100%　＋　⌗</div>
            <div className="flow">
              <div className="flow-card trigger">
                <small>
                  WHEN · LIVE SENSOR <b>⋮</b>
                </small>
                <h3>
                  <Icon>◒</Icon> House tank level
                </h3>
                <label>
                  Reading from <button>House Tank · FP Level-01⌄</button>
                </label>
                <div className="inline">
                  <label>
                    Condition <button>Falls below⌄</button>
                  </label>
                  <label>
                    Value <button>40 %</button>
                  </label>
                </div>
                <p className="live-value">
                  <i /> Live now: 38% · received 18 sec ago
                </p>
              </div>
              <div className="connector">
                <i />
                <span>AND</span>
                <i />
              </div>
              <div className="flow-card condition">
                <small>
                  ONLY CONTINUE IF <b>⋮</b>
                </small>
                <h3>
                  <Icon>⑂</Icon> Safety conditions
                </h3>
                <p>
                  South bore pressure is above <strong>250 kPa</strong>
                </p>
                <p>Pump 1 has no active fault</p>
              </div>
              <div className="connector">
                <i />
                <span>THEN</span>
                <i />
              </div>
              <div className="flow-card action">
                <small>
                  CONTROL · BYO MODBUS DEVICE <b>⋮</b>
                </small>
                <h3>
                  <Icon>⌁</Icon> Start Pump 1
                </h3>
                <label>
                  Command <button>Start at 1,420 RPM⌄</button>
                </label>
                <p className="live-value">
                  <i /> Device online · manual override available
                </p>
              </div>
              <div className="connector short">
                <i />
                <button>＋</button>
              </div>
              <div className="flow-card finish">
                <small>STOP WHEN</small>
                <p>
                  House tank reaches <strong>95%</strong>, runtime reaches{" "}
                  <strong>45 min</strong>, or any safety condition fails.
                </p>
              </div>
            </div>
          </section>
          <aside className="inspector">
            <small>DEPLOYMENT & SAFETY</small>
            <h3>Automation details</h3>
            <label>
              Name
              <input value="Keep house tank full" readOnly />
            </label>
            <label>
              Runs on
              <select>
                <option>Farm gateway · works offline</option>
              </select>
            </label>
            <label>
              Manual override
              <div className="mode">
                <button className="selected">Allowed</button>
                <button>Locked</button>
              </div>
            </label>
            <label>
              After override
              <select>
                <option>Resume after 30 minutes</option>
              </select>
            </label>
            <label>
              Connection loss
              <select>
                <option>Stop pump safely</option>
              </select>
            </label>
            <div className="safety">
              <strong>✓ Safety check passed</strong>
              <p>
                Logic runs locally if internet is lost. Every command and
                override is recorded in the audit log.
              </p>
            </div>
            <button className="full">View generated code</button>
          </aside>
        </div>
      </main>
    </>
  );
}

function Hardware() { return <CustomBuilder />; }

function LegacyHardware() {
  return (
    <>
      <Header title="Hardware designer" />
      <main className="content">
        <div className="page-intro">
          <div>
            <small>NEW DEVICE</small>
            <h2>Design your farm hardware</h2>
            <p>
              Choose the job. FarmPilot recommends compatible parts, wiring and
              firmware.
            </p>
          </div>
          <button className="primary">Generate build pack</button>
        </div>
        <div className="hardware-layout">
          <section className="panel build-steps">
            <small>1 · CHOOSE A PURPOSE</small>
            <h3>What should this device do?</h3>
            <div className="purpose-grid">
              {[
                ["◒", "Measure tank level"],
                ["⌁", "Control a pump"],
                ["☀", "Monitor weather"],
                ["◉", "Stream a camera"],
              ].map((x, i) => (
                <button className={i === 0 ? "chosen" : ""} key={x[1]}>
                  <b>{x[0]}</b>
                  <span>{x[1]}</span>
                  <i>{i === 0 ? "✓" : ""}</i>
                </button>
              ))}
            </div>
            <hr />
            <small>2 · RECOMMENDED BUILD</small>
            <h3>House tank level monitor</h3>
            <div className="parts">
              {[
                ["⬡", "FarmPilot ESP32 LoRa", "Main controller"],
                ["◒", "Ultrasonic level sensor", "0–5 metre range"],
                ["▰", "10W solar kit", "With LiFePO₄ battery"],
                ["⌁", "LoRa antenna", "5 km line-of-sight"],
              ].map((p, i) => (
                <div key={p[1]}>
                  <span>{p[0]}</span>
                  <div>
                    <strong>{p[1]}</strong>
                    <small>{p[2]}</small>
                  </div>
                  <b>{i < 2 ? "Required" : "Recommended"}</b>
                </div>
              ))}
            </div>
          </section>
          <section className="panel wiring">
            <div className="section-head">
              <div>
                <small>LIVE PREVIEW</small>
                <h3>Wiring map</h3>
              </div>
              <button>2D view⌄</button>
            </div>
            <div className="board">
              <div className="sensor-part">
                <span>◒</span>
                <strong>LEVEL SENSOR</strong>
                <i>VCC</i>
                <i>TRIG</i>
                <i>ECHO</i>
                <i>GND</i>
              </div>
              <div className="wires">
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="esp">
                <b>FarmPilot</b>
                <small>ESP32 LoRa</small>
                <div className="pins">
                  3V3　GPIO 5<br />
                  GPIO 18　GND
                </div>
                <strong>⬡</strong>
              </div>
            </div>
            <div className="firmware">
              <div>
                <span>✓</span>
                <div>
                  <strong>Firmware ready</strong>
                  <small>Tank Level Monitor v1.2</small>
                </div>
              </div>
              <button>Preview code</button>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

function Devices() {
  const [selected, setSelected] = useState(1);
  const [running, setRunning] = useState(true);
  const rows = devices.concat([
    {
      name: "South bore",
      type: "BYO Modbus pressure sensor",
      value: "420 kPa",
      meta: "Updated 4 min ago",
      tone: "blue",
    },
  ]);
  return (
    <>
      <Header title="Devices" />
      <main className="content">
        <div className="page-intro">
          <div>
            <small>LIVE FLEET</small>
            <h2>12 devices across McKenzie Acres</h2>
            <p>
              Every device reports its health, readings and command status to
              FarmPilot.
            </p>
          </div>
          <button className="primary">＋ Connect hardware</button>
        </div>
        <div className="telemetry-banner">
          <span>
            <i className="online" />
            Gateway connected
          </span>
          <b>Last platform sync: 8 seconds ago</b>
          <b>Commands: 34 ms average</b>
          <b>Offline control: ready</b>
        </div>
        <div className="devices-layout">
          <div className="table panel">
            <div className="table-tools">
              <div className="tabs">
                <button className="active">All 12</button>
                <button>FarmPilot 8</button>
                <button>BYO 4</button>
                <button>Attention 1</button>
              </div>
              <label>⌕ Search</label>
            </div>
            {rows.map((d, i) => (
              <button
                className={`table-row ${selected === i ? "selected" : ""}`}
                onClick={() => setSelected(i)}
                key={d.name}
              >
                <span className={`device-symbol ${d.tone}`}>
                  {i % 2 ? "⌁" : "◒"}
                </span>
                <div>
                  <strong>{d.name}</strong>
                  <small>{d.type}</small>
                </div>
                <span>
                  <i className="online" />
                  Online
                </span>
                <div>
                  <small>LIVE READING</small>
                  <strong>
                    {i === 1 ? (running ? "Running" : "Stopped") : d.value}
                  </strong>
                </div>
                <div>
                  <small>LINK</small>
                  <strong>{i === 4 ? "Modbus" : "LoRa"} · Strong</strong>
                </div>
                <span>›</span>
              </button>
            ))}
          </div>
          <aside className="panel device-drawer">
            <div className="drawer-head">
              <span className="device-symbol green">⌁</span>
              <div>
                <small>LIVE DEVICE</small>
                <h3>{rows[selected].name}</h3>
              </div>
              <span className="online-label">
                <i />
                Online
              </span>
            </div>
            <div className="command-state">
              <small>CURRENT STATE</small>
              <strong>
                {selected === 1
                  ? running
                    ? "Running"
                    : "Stopped"
                  : rows[selected].value}
              </strong>
              <span>Reported 8 seconds ago</span>
            </div>
            <div className="readings">
              <div>
                <small>SIGNAL</small>
                <strong>−72 dBm</strong>
              </div>
              <div>
                <small>SUPPLY</small>
                <strong>24.1 V</strong>
              </div>
              <div>
                <small>UPTIME</small>
                <strong>14d 7h</strong>
              </div>
              <div>
                <small>FIRMWARE</small>
                <strong>v1.2.4</strong>
              </div>
            </div>
            <div className="manual">
              <small>MANUAL CONTROL</small>
              <h3>Override device</h3>
              <p>
                Temporarily take control. Automations resume after 30 minutes.
              </p>
              <div>
                <button
                  className={!running ? "active" : ""}
                  onClick={() => setRunning(false)}
                >
                  ■ Stop
                </button>
                <button
                  className={running ? "active" : ""}
                  onClick={() => setRunning(true)}
                >
                  ▶ Start
                </button>
              </div>
              <label>
                Target speed <input type="range" defaultValue="60" />
                <strong>1,420 RPM</strong>
              </label>
              <button className="primary full">Send command</button>
            </div>
            <div className="audit">
              <small>LATEST COMMAND</small>
              <p>Automation started pump · 9:42 AM</p>
              <button>View audit log →</button>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}

function ConnectHardware() {
  const [method, setMethod] = useState("farmpilot");
  return (
    <>
      <Header title="Connect hardware" />
      <main className="content">
        <div className="page-intro">
          <div>
            <small>OPEN HARDWARE</small>
            <h2>Bring any device to FarmPilot</h2>
            <p>
              Use a ready-to-go FarmPilot kit or connect hardware you already
              own.
            </p>
          </div>
          <span className="compat-badge">100% BYO compatible</span>
        </div>
        <div className="connect-choice">
          {[
            [
              "farmpilot",
              "⬡",
              "FarmPilot kit",
              "Fastest setup",
              "Preconfigured sensors and control modules. Scan, mount and go.",
            ],
            [
              "byo",
              "⑂",
              "Bring your own",
              "Open by design",
              "Connect ESP32, LoRa, Modbus, MQTT, HTTP or existing gateways.",
            ],
          ].map((x) => (
            <button
              className={method === x[0] ? "active" : ""}
              onClick={() => setMethod(x[0])}
              key={x[0]}
            >
              <span>{x[1]}</span>
              <div>
                <small>{x[3]}</small>
                <h3>{x[2]}</h3>
                <p>{x[4]}</p>
              </div>
              <b>{method === x[0] ? "✓" : ""}</b>
            </button>
          ))}
        </div>
        {method === "farmpilot" ? (
          <div className="connect-panel panel">
            <div>
              <small>ADD A FARMPILOT DEVICE</small>
              <h2>Scan the setup code</h2>
              <p>
                Power on the device and scan its QR code. Its sensors, pins,
                firmware and compatible widgets are configured automatically.
              </p>
              <div className="qr">▦</div>
              <button className="primary">Use camera to scan</button>
            </div>
            <div className="setup-summary">
              <small>POPULAR KITS</small>
              {[
                "Tank Level Kit",
                "Pump Controller",
                "Weather Station",
                "Farm Camera",
              ].map((x) => (
                <button key={x}>
                  <span>⬡</span>
                  <strong>{x}</strong>
                  <b>View kit →</b>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="connect-panel panel byo-panel">
            <div>
              <small>CHOOSE A CONNECTION</small>
              <h2>How does your hardware communicate?</h2>
              <div className="protocols">
                {[
                  ["MQTT", "Any MQTT-capable device"],
                  ["LoRaWAN", "Public or private network"],
                  ["ESPHome", "ESP32 and ESP8266"],
                  ["Modbus", "RTU or TCP equipment"],
                  ["HTTP API", "Push data from any system"],
                  ["Custom", "Use the open device SDK"],
                ].map((x, i) => (
                  <button className={i === 0 ? "active" : ""} key={x[0]}>
                    <strong>{x[0]}</strong>
                    <small>{x[1]}</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="setup-summary">
              <small>MQTT CONNECTION</small>
              <label>
                Device name
                <input placeholder="e.g. South bore pump" />
              </label>
              <label>
                Device profile
                <select>
                  <option>Choose from library…</option>
                </select>
              </label>
              <label>
                Telemetry topic
                <input value="farm/south-bore/status" readOnly />
              </label>
              <label>
                Command topic
                <input value="farm/south-bore/command" readOnly />
              </label>
              <div className="safety">
                <strong>Open compatibility layer</strong>
                <p>
                  Map any incoming fields to FarmPilot readings and any control
                  command to your device format.
                </p>
              </div>
              <button className="primary full">
                Continue to field mapping
              </button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

function Admin() {
  return (
    <>
      <Header title="FarmPilot platform admin" />
      <main className="content admin-page">
        <div className="admin-notice">
          <span>♜</span>
          <div>
            <strong>Super admin workspace</strong>
            <p>This area is separate from every farmer account.</p>
          </div>
          <button>Return to farm view</button>
        </div>
        <div className="page-intro">
          <div>
            <small>PLATFORM OPERATIONS</small>
            <h2>Manage FarmPilot.io</h2>
            <p>Tenants, subscriptions, store orders and marketing content.</p>
          </div>
          <button className="primary">Open marketing website ↗</button>
        </div>
        <section className="stats">
          <div>
            <small>ACTIVE FARMS</small>
            <strong>126</strong>
            <span>+8 this month</span>
          </div>
          <div>
            <small>CONNECTED DEVICES</small>
            <strong>1,842</strong>
            <span>99.7% online</span>
          </div>
          <div>
            <small>MONTHLY REVENUE</small>
            <strong>$18.4k</strong>
            <span>Stripe subscriptions</span>
          </div>
          <div>
            <small>OPEN ORDERS</small>
            <strong>14</strong>
            <span>3 ready to ship</span>
          </div>
        </section>
        <div className="admin-grid">
          <section className="panel">
            <div className="section-head">
              <div>
                <small>MARKETING CMS</small>
                <h3>Website content</h3>
              </div>
              <button>View website ↗</button>
            </div>
            {[
              "Homepage",
              "Pricing & plans",
              "Farm stories",
              "Blog & guides",
              "Testimonials",
              "SEO & redirects",
            ].map((x, i) => (
              <button className="admin-row" key={x}>
                <span>{["⌂", "$", "♧", "✎", "★", "⌕"][i]}</span>
                <div>
                  <strong>{x}</strong>
                  <small>
                    {i < 2
                      ? "Published · updated 2 days ago"
                      : i === 5
                        ? "94 SEO score"
                        : "" + (8 + i) + " items published"}
                  </small>
                </div>
                <b>Edit →</b>
              </button>
            ))}
          </section>
          <section className="panel">
            <div className="section-head">
              <div>
                <small>BUSINESS</small>
                <h3>Platform management</h3>
              </div>
            </div>
            {[
              ["Tenants", "126 farm accounts"],
              ["Stripe billing", "4 plans · 2 past due"],
              ["Store & inventory", "38 products · 14 orders"],
              ["Device catalogue", "48 verified components"],
              ["Platform health", "All services operational"],
            ].map((x) => (
              <button className="admin-row" key={x[0]}>
                <span>▦</span>
                <div>
                  <strong>{x[0]}</strong>
                  <small>{x[1]}</small>
                </div>
                <b>Open →</b>
              </button>
            ))}
          </section>
        </div>
      </main>
    </>
  );
}

function Widgets() {
  const [style, setStyle] = useState("glass");
  return (
    <>
      <Header title="Widget studio" />
      <main className="content">
        <div className="page-intro">
          <div>
            <small>CONTROL EXPERIENCE</small>
            <h2>Design what your team sees</h2>
            <p>
              Build clear, touch-friendly controls for phones, tablets and the
              office.
            </p>
          </div>
          <button className="primary">Save dashboard</button>
        </div>
        <div className="widget-layout">
          <aside className="panel widget-library">
            <small>WIDGETS</small>
            <label>⌕ Search widgets</label>
            {[
              [
                "READINGS",
                ["Tank level", "Temperature", "Signal strength", "Trend chart"],
              ],
              [
                "CONTROLS",
                ["On / off", "Pump speed", "Mode selector", "Emergency stop"],
              ],
              ["MEDIA", ["Camera feed", "Farm map", "Weather forecast"]],
            ].map((g) => (
              <div key={g[0]}>
                <h4>{g[0]}</h4>
                {g[1].map((x, i) => (
                  <button key={x}>
                    <span>{["◒", "☀", "▥", "⌁"][i % 4]}</span>
                    {x}
                    <b>⠿</b>
                  </button>
                ))}
              </div>
            ))}
          </aside>
          <section className="panel widget-canvas">
            <div className="canvas-head">
              <span>House water</span>
              <div>
                Phone　Tablet　<b>Desktop</b>
              </div>
            </div>
            <div className={`dashboard-preview ${style}`}>
              <div className="preview-title">
                <div>
                  <small>HOUSE WATER</small>
                  <h3>Water system</h3>
                </div>
                <span>● All systems online</span>
              </div>
              <div className="preview-grid">
                <article className="tank-widget">
                  <small>HOUSE TANK</small>
                  <div className="tank-ring">
                    <i>68%</i>
                  </div>
                  <strong>13,600 L available</strong>
                  <span>↑ Filling · 42 L/min</span>
                </article>
                <article className="pump-widget">
                  <small>PUMP 1</small>
                  <div>
                    <span className="pump-large">⌁</span>
                    <strong>Running</strong>
                    <small>1,420 RPM · 2.8 kW</small>
                  </div>
                  <button>Stop pump</button>
                </article>
                <article className="chart-widget">
                  <small>LEVEL · LAST 24 HOURS</small>
                  <div className="mini-chart">╲___╱╱╱</div>
                  <span>20%　　40%　　60%　　80%</span>
                </article>
              </div>
            </div>
          </section>
          <aside className="panel widget-settings">
            <small>APPEARANCE</small>
            <h3>Dashboard style</h3>
            <label>
              Theme
              <div className="style-choices">
                <button
                  className={style === "glass" ? "active" : ""}
                  onClick={() => setStyle("glass")}
                >
                  Glass
                </button>
                <button
                  className={style === "solid" ? "active" : ""}
                  onClick={() => setStyle("solid")}
                >
                  Solid
                </button>
              </div>
            </label>
            <label>
              Accent colour
              <div className="swatches">
                <button />
                <button />
                <button />
                <button />
              </div>
            </label>
            <label>
              Corner radius
              <input type="range" defaultValue="65" />
            </label>
            <label>
              Card density
              <select>
                <option>Comfortable</option>
              </select>
            </label>
            <div className="safety">
              <strong>Accessible by default</strong>
              <p>
                Controls meet touch-target, contrast and colour-independence
                guidelines.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}

function Library() {
  const items = [
    ["⬡", "FarmPilot LoRa Node", "Controller", "ESP32 · LoRa · 8 I/O"],
    ["◒", "Ultrasonic Level", "Sensor", "0–5 m · IP67"],
    ["⌁", "3-Phase Pump Relay", "Controller", "240/415V · DIN rail"],
    ["☀", "6-in-1 Weather", "Sensor", "Wind · Rain · UV"],
    ["▰", "Solar Power Pack", "Power", "10W · 6Ah LiFePO₄"],
    ["◉", "Farm Camera", "Camera", "1080p · Night vision"],
  ];
  return (
    <>
      <Header title="Device library" />
      <main className="content">
        <div className="page-intro">
          <div>
            <small>COMPONENT LIBRARY</small>
            <h2>Tested building blocks</h2>
            <p>
              Choose a device to see compatible sensors, widgets, wiring and
              firmware.
            </p>
          </div>
          <button className="primary">＋ Add custom component</button>
        </div>
        <div className="library-tools panel">
          <label>⌕ Search 48 components</label>
          <div className="tabs">
            <button className="active">All</button>
            <button>Controllers</button>
            <button>Sensors</button>
            <button>Power</button>
            <button>Widgets</button>
          </div>
        </div>
        <div className="library-grid">
          {items.map((x, i) => (
            <article className="panel" key={x[1]}>
              <div className={`library-icon li${i}`}>{x[0]}</div>
              <div>
                <small>{x[2]}</small>
                <h3>{x[1]}</h3>
                <p>{x[3]}</p>
              </div>
              <div className="compat">
                <span>✓ FarmPilot verified</span>
                <b>{i % 2 ? "4" : "7"} compatible widgets</b>
              </div>
              <button className="full">View component →</button>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}

function Shop() {
  return (
    <>
      <Header title="FarmPilot shop" />
      <main className="content">
        <div className="shop-hero">
          <small>BUILD WITH CONFIDENCE</small>
          <h2>
            Farm-ready hardware,
            <br />
            made to work together.
          </h2>
          <p>Pre-configured for FarmPilot, backed by local support.</p>
          <button className="primary">Shop starter kits</button>
        </div>
        <div className="shop-head">
          <div>
            <small>FEATURED HARDWARE</small>
            <h2>Start your next build</h2>
          </div>
          <button>View all products →</button>
        </div>
        <div className="products">
          {[
            ["FP", "FarmPilot LoRa Node", "ESP32 · IP67 · Solar ready", "$189"],
            ["◒", "Tank Level Kit", "Ultrasonic · 5m range", "$249"],
            ["⌁", "Pump Control Kit", "3-phase compatible · DIN rail", "$429"],
            ["☀", "Weather Station", "6-in-1 · Solar powered", "$579"],
          ].map((p, i) => (
            <article key={p[1]}>
              <div className={`product-img p${i}`}>
                {p[0]}
                <span>{i === 0 ? "BEST SELLER" : i === 2 ? "PRO" : ""}</span>
              </div>
              <small>{p[2]}</small>
              <h3>{p[1]}</h3>
              <div>
                <strong>
                  {p[3]} <small>AUD</small>
                </strong>
                <button>＋</button>
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}

function Marketing({ enter }: { enter: () => void }) {
  return (
    <div className="marketing">
      <nav className="marketing-nav glass">
        <button className="brand">
          <span className="brandmark">F</span>FarmPilot<em>.io</em>
        </button>
        <div>
          <a href="#how">How it works</a>
          <a href="#hardware">Hardware</a>
          <a href="#pricing">Pricing</a>
          <a href="#stories">Farm stories</a>
        </div>
        <button className="secondary">Log in</button>
        <button className="primary" onClick={enter}>
          Start building
        </button>
      </nav>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">SMART FARMING, MADE PRACTICAL</span>
            <h1>
              Your farm.
              <br />
              Working <em>smarter.</em>
            </h1>
            <p>
              Design, build and control farm automation—without needing to be an
              engineer. From tank levels to pumps, weather and cameras.
            </p>
            <div>
              <button className="primary" onClick={enter}>
                Build your first device　→
              </button>
              <button className="play">▶　See how it works</button>
            </div>
            <small>
              ✓ No coding required　 ✓ Farm-ready hardware　 ✓ Australian
              support
            </small>
          </div>
          <div className="hero-visual">
            <div className="land">
              <span className="sun" />
              <div className="hill h1" />
              <div className="hill h2" />
              <div className="tank">
                HOUSE TANK<strong>38%</strong>
                <i />
              </div>
              <div className="pump-dot">
                ⌁<b>PUMP 1</b>
                <small>RUNNING</small>
              </div>
              <div className="weather-dot">
                ☀<b>24.6°C</b>
                <small>NORTH PADDOCK</small>
              </div>
            </div>
            <div className="hero-auto glass">
              <span>⌁</span>
              <div>
                <small>AUTOMATION RUNNING</small>
                <strong>Filling house tank</strong>
              </div>
              <b>12 min remaining</b>
            </div>
          </div>
        </section>
        <section className="trust">
          <p>BUILT FOR THE REALITIES OF THE FARM</p>
          <div>
            <span>
              ◉<b>Long-range LoRa</b>
              <small>Up to 15 km connectivity</small>
            </span>
            <span>
              ☀<b>Solar powered</b>
              <small>Works beyond the grid</small>
            </span>
            <span>
              ⬡<b>Weatherproof</b>
              <small>Built for harsh conditions</small>
            </span>
            <span>
              ⌁<b>Easy to install</b>
              <small>No specialist required</small>
            </span>
          </div>
        </section>
        <section className="how" id="how">
          <span className="eyebrow">FROM IDEA TO PADDOCK</span>
          <h2>Automation without the complexity.</h2>
          <p>
            Tell FarmPilot what you need. We handle the hardware, wiring and
            code.
          </p>
          <div className="steps">
            {[
              [
                "01",
                "DESCRIBE",
                "“When my house tank drops below 40%, start the pump.”",
              ],
              [
                "02",
                "DESIGN",
                "Get the right parts, a wiring guide and ready-to-flash code.",
              ],
              [
                "03",
                "DEPLOY",
                "Install it on-farm and control everything from anywhere.",
              ],
            ].map((s) => (
              <article key={s[0]}>
                <span>{s[0]}</span>
                <small>{s[1]}</small>
                <h3>{s[2]}</h3>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function Cms() {
  return (
    <>
      <Header title="Content & CMS" />
      <main className="content">
        <div className="page-intro">
          <div>
            <small>WEBSITE</small>
            <h2>Manage your FarmPilot content</h2>
            <p>Publish articles, customer stories and help guides.</p>
          </div>
          <button className="primary">＋ New article</button>
        </div>
        <div className="cms-grid">
          <section className="panel">
            <div className="section-head">
              <div>
                <small>CONTENT</small>
                <h3>Recent articles</h3>
              </div>
              <button>View site ↗</button>
            </div>
            {[
              "A practical guide to remote tank monitoring",
              "How LoRa connects the far corners of your farm",
              "McKenzie Acres cuts pump checks by 80%",
            ].map((x, i) => (
              <div className="article" key={x}>
                <div className={`thumb t${i}`}>
                  {i === 0 ? "◒" : i === 1 ? "⌁" : "☀"}
                </div>
                <div>
                  <small>{i === 2 ? "FARM STORY" : "GUIDE"}</small>
                  <strong>{x}</strong>
                  <span>
                    Updated {i + 1} day{i ? "s" : ""} ago
                  </span>
                </div>
                <b className={i === 1 ? "draft" : ""}>
                  {i === 1 ? "Draft" : "Published"}
                </b>
                <button>•••</button>
              </div>
            ))}
          </section>
          <aside className="panel cms-side">
            <small>SITE HEALTH</small>
            <h3>Search performance</h3>
            <strong>94</strong>
            <span>SEO score</span>
            <div className="bar">
              <i />
            </div>
            <ul>
              <li>✓ All pages indexed</li>
              <li>✓ Mobile performance: fast</li>
              <li>● 2 suggestions available</li>
            </ul>
            <button className="full">Open SEO settings</button>
          </aside>
        </div>
      </main>
    </>
  );
}

export default function Home() {
  const [active, setActive] = useState("marketing");
  if (active === "marketing")
    return <Marketing enter={() => setActive("overview")} />;
  const titles: Record<string, string> = {
    overview: "Good morning, Jack",
    devices: "Devices",
    automations: "Automation builder",
    hardware: "Hardware designer",
    camera: "Cameras",
    shop: "FarmPilot shop",
    widgets: "Widget studio",
    library: "Device library",
    connect: "Connect hardware",
    admin: "Platform admin",
  };
  return (
    <div className="app-shell">
      <Sidebar active={active} setActive={setActive} />
      <div className="app-main">
        {active === "overview" ? (
          <Overview go={setActive} />
        ) : active === "automations" ? (
          <Automations />
        ) : active === "hardware" ? (
          <Hardware />
        ) : active === "widgets" ? (
          <Widgets />
        ) : active === "library" ? (
          <Library />
        ) : active === "connect" ? (
          <ConnectHardware />
        ) : active === "admin" ? (
          <Admin />
        ) : active === "devices" ? (
          <Devices />
        ) : active === "shop" ? (
          <Shop />
        ) : active === "camera" ? (
          <>
            <Header title="Cameras" />
            <main className="content">
              <div className="camera-grid">
                {["Cattle yards", "Workshop", "North gate"].map((x, i) => (
                  <article className="camera-card" key={x}>
                    <div className={`feed f${i}`}>
                      <span>● LIVE</span>
                      <b>{i === 0 ? "14:32:08" : "14:32:0" + (8 - i)}</b>
                      <div className="farm-shape">♧　♧</div>
                    </div>
                    <h3>{x}</h3>
                    <p>
                      <i className="online" /> Online ·{" "}
                      {i === 1 ? "Mains" : "Battery 87%"}
                    </p>
                    <button>Open live feed →</button>
                  </article>
                ))}
              </div>
            </main>
          </>
        ) : (
          <>
            <Header title={titles[active]} />
          </>
        )}
      </div>
    </div>
  );
}
