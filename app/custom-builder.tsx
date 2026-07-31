"use client";
import { useEffect, useState } from "react";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "esp-web-install-button": {
        manifest: string;
        children?: React.ReactNode;
      };
    }
  }
}

const catalogue = [
  ["esp32", "⬡", "ESP32 controller", "Wi-Fi · BLE · 18 I/O"],
  ["lora", "⌁", "FarmPilot LoRa node", "15 km · solar ready"],
  ["level", "◒", "Ultrasonic tank level", "0–5 m · pulse/4–20 mA"],
  ["relay", "▣", "Pump relay / VFD", "Relay · Modbus · 0–10 V"],
  ["camera", "◉", "ESP32-CAM OV2640", "Wi-Fi · JPEG camera"],
  ["gate", "⇆", "Automatic gate", "Open/close · limit switches"],
];
const labels = ["Purpose", "Hardware", "Automation", "Widget", "Deploy"];

export default function CustomBuilder() {
  const [step, setStep] = useState(0);
  const [chosen, setChosen] = useState(["esp32", "level", "relay"]);
  const [layout, setLayout] = useState("Tank + pump");
  const [accent, setAccent] = useState("#1d6543");
  const [deployed, setDeployed] = useState(false);
  const [pairCode, setPairCode] = useState("");
  const [cameraFrame, setCameraFrame] = useState("");
  const [lightOn, setLightOn] = useState(false);
  const [lightStatus, setLightStatus] = useState("");

  useEffect(() => {
    if (document.querySelector("script[data-esp-web-tools]")) return;
    const script = document.createElement("script");
    script.type = "module";
    script.src =
      "https://unpkg.com/esp-web-tools@10.1.1/dist/web/install-button.js?module";
    script.dataset.espWebTools = "true";
    document.head.appendChild(script);
  }, []);
  useEffect(() => {
    const refresh = async () => {
      const response = await fetch(`/api/live/camera/latest?t=${Date.now()}`);
      if (response.ok)
        setCameraFrame(URL.createObjectURL(await response.blob()));
    };
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => clearInterval(timer);
  }, []);

  const saveProject = async () => {
    await fetch("/api/live/project", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "House tank controller",
        parts: chosen,
        widget: { layout, accent },
        automation: { below: 40, rpm: 1420, until: 95 },
      }),
    });
    setDeployed(true);
  };
  const registerCamera = async () => {
    const response = await fetch("/api/live/camera/register", {
      method: "POST",
    });
    setPairCode((await response.json()).code);
  };
  const controlLight = async (on: boolean) => {
    setLightStatus("Sending to camera…");
    const response = await fetch("/api/live/camera/control", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ on }),
    });
    if (response.ok) {
      setLightOn(on);
      setLightStatus("Command queued · device checks every 2 seconds");
    } else setLightStatus("Camera is not connected");
  };

  return (
    <>
      <header className="topbar">
        <div>
          <small>GUIDED BUILD WORKFLOW</small>
          <h1>Custom device designer</h1>
        </div>
        <span className="live-pill">
          <i />
          48 compatible profiles
        </span>
      </header>
      <main className="content custom-builder">
        <nav className="build-progress">
          {labels.map((label, index) => (
            <button
              key={label}
              className={index === step ? "active" : index < step ? "done" : ""}
              onClick={() => setStep(index)}
            >
              <span>{index < step ? "✓" : index + 1}</span>
              {label}
            </button>
          ))}
        </nav>
        <section className="universal-demo panel">
          <div>
            <small>NO AI OR EXTERNAL API · DETERMINISTIC BUILDER</small>
            <h2>
              Connect to <b>Trial farm camera</b> and turn{" "}
              <b>{lightOn ? "on" : "off"}</b> <b>Work light</b> connected to{" "}
              <b>GPIO 4</b>
            </h2>
            <p>
              FarmPilot knows GPIO 4 is the onboard flash LED from the device
              profile. The same model supports named relays, analogue inputs,
              I²C sensors, Modbus registers and LoRa capabilities.
            </p>
          </div>
          <div className="sentence-fields">
            <label>
              DEVICE
              <select>
                <option>Trial farm camera · Online</option>
              </select>
            </label>
            <label>
              CAPABILITY
              <select>
                <option>Work light · Digital output</option>
              </select>
            </label>
            <label>
              PORT
              <select>
                <option>GPIO 4 · Profile verified</option>
              </select>
            </label>
            <label>
              ACTION
              <div>
                <button
                  className={!lightOn ? "active" : ""}
                  onClick={() => controlLight(false)}
                >
                  Off
                </button>
                <button
                  className={lightOn ? "active" : ""}
                  onClick={() => controlLight(true)}
                >
                  On
                </button>
              </div>
            </label>
            <span>{lightStatus || "Ready to test safely"}</span>
          </div>
        </section>
        {step === 0 && (
          <section className="build-stage panel">
            <small>STEP 1 · PLAIN LANGUAGE</small>
            <h2>Describe the job on your farm</h2>
            <p>
              FarmPilot identifies compatible sensors, controls, safety logic
              and widgets.
            </p>
            <textarea defaultValue="Monitor my house tank. If it falls below 40%, start Pump 1 at 1,420 RPM and stop at 95%. Let me override it from my phone." />
            <div className="chips">
              <span>◒ Tank level</span>
              <span>⌁ Pump control</span>
              <span>⑂ Fail-safe</span>
              <span>▦ Mobile widget</span>
            </div>
          </section>
        )}
        {step === 1 && (
          <section className="build-stage panel">
            <small>STEP 2 · OPEN CATALOGUE</small>
            <h2>Choose FarmPilot or BYO hardware</h2>
            <p>
              Capability profiles let equivalent third-party parts use the same
              automations and widgets.
            </p>
            <div className="catalogue-grid">
              {catalogue.map((part) => (
                <button
                  key={part[0]}
                  className={chosen.includes(part[0]) ? "selected" : ""}
                  onClick={() =>
                    setChosen((items) =>
                      items.includes(part[0])
                        ? items.filter((item) => item !== part[0])
                        : [...items, part[0]],
                    )
                  }
                >
                  <b>{part[1]}</b>
                  <div>
                    <small>DEVICE PROFILE</small>
                    <h3>{part[2]}</h3>
                    <p>{part[3]}</p>
                  </div>
                  <i>{chosen.includes(part[0]) ? "✓" : "＋"}</i>
                </button>
              ))}
            </div>
          </section>
        )}
        {step === 2 && (
          <section className="build-stage panel">
            <small>STEP 3 · AUTOMATION</small>
            <h2>Connect compatible blocks</h2>
            <div className="automation-flow">
              {[
                ["WHEN", "◒ House tank", "falls below 40%"],
                ["ONLY IF", "⑂ Safety checks", "pressure above 250 kPa"],
                ["THEN", "⌁ Start Pump 1", "at 1,420 RPM"],
                ["UNTIL", "Tank reaches 95%", "or 45 minute timeout"],
              ].map((block, index) => (
                <div className="flow-unit" key={block[0]}>
                  <article>
                    <small>{block[0]}</small>
                    <strong>{block[1]}</strong>
                    <span>{block[2]}</span>
                  </article>
                  {index < 3 && <i>→</i>}
                </div>
              ))}
            </div>
          </section>
        )}
        {step === 3 && (
          <section className="build-stage panel">
            <small>STEP 4 · WIDGET STUDIO</small>
            <h2>Design the dashboard control</h2>
            <div className="widget-workshop">
              <aside>
                <label>LAYOUT</label>
                {["Tank + pump", "Compact control", "Level history"].map(
                  (item) => (
                    <button
                      key={item}
                      className={layout === item ? "active" : ""}
                      onClick={() => setLayout(item)}
                    >
                      {item}
                    </button>
                  ),
                )}
                <label>ACCENT</label>
                <div className="colour-row">
                  {["#1d6543", "#487d88", "#b77524", "#313d62"].map(
                    (colour) => (
                      <button
                        aria-label={colour}
                        key={colour}
                        style={{ background: colour }}
                        onClick={() => setAccent(colour)}
                      />
                    ),
                  )}
                </div>
              </aside>
              <article
                className="widget-preview"
                style={{ "--accent": accent } as React.CSSProperties}
              >
                <small>HOUSE WATER</small>
                <h3>House tank</h3>
                <div>
                  <strong>63%</strong>
                  <span>● Pump running</span>
                </div>
                <button>■ Stop Pump 1</button>
                <footer>Updated now · LoRa strong</footer>
              </article>
            </div>
          </section>
        )}
        {step === 4 && (
          <section className="build-stage panel">
            <small>STEP 5 · REVIEW</small>
            <h2>Device build pack ready</h2>
            <div className="review-cards">
              <div>
                <small>HARDWARE</small>
                <strong>{chosen.length} components</strong>
              </div>
              <div>
                <small>RULE</small>
                <strong>40% → Pump → 95%</strong>
              </div>
              <div>
                <small>WIDGET</small>
                <strong>{layout}</strong>
              </div>
              <div>
                <small>SAFETY</small>
                <strong>Checks passed</strong>
              </div>
            </div>
            {deployed ? (
              <div className="deploy-success">
                <b>✓ Saved and deployed to Farm Gateway</b>
                <p>
                  The profile, automation and widget are now in the audit
                  history.
                </p>
              </div>
            ) : (
              <button className="primary deploy-button" onClick={saveProject}>
                Deploy complete project
              </button>
            )}
          </section>
        )}
        <div className="stage-nav">
          <button
            className="secondary"
            disabled={!step}
            onClick={() => setStep((value) => value - 1)}
          >
            ← Back
          </button>
          <span>Step {step + 1} of 5</span>
          <button
            className="primary"
            disabled={step === 4}
            onClick={() => setStep((value) => value + 1)}
          >
            Continue →
          </button>
        </div>
        <section className="camera-trial panel">
          <div>
            <small>REAL ESP32-CAM TRIAL</small>
            <h2>Flash your camera in the website</h2>
            <p>
              Your USB baseboard supports browser flashing. FarmPilot installs
              the AI-Thinker OV2640 firmware without the Arduino IDE.
            </p>
            <ol>
              <li>Create a pairing code.</li>
              <li>
                Connect the baseboard by USB and click <b>Flash camera</b>.
              </li>
              <li>
                After reboot, join <b>FarmPilot-Camera</b> Wi-Fi and enter the
                farm Wi-Fi details and pairing code.
              </li>
            </ol>
          </div>
          <aside>
            <button className="secondary full" onClick={registerCamera}>
              1 · Create pairing code
            </button>
            {pairCode && (
              <div className="registration">
                <small>PAIRING CODE</small>
                <strong>{pairCode}</strong>
              </div>
            )}
            <div className="flash-button">
              <div className="firmware-release">
                <span>AVAILABLE FIRMWARE</span>
                <strong>FarmPilot ESP32-CAM 0.2.0-trial</strong>
                <small>Adds remote GPIO 4 work-light control</small>
              </div>
              <esp-web-install-button manifest="/firmware/esp32cam/manifest-v0.2.0.json">
                <button slot="activate" className="primary full">
                  2 · Install/update to 0.2.0-trial
                </button>
                <span slot="unsupported">
                  Web flashing requires desktop Chrome or Edge.
                </span>
              </esp-web-install-button>
            </div>
            <p>
              Use desktop Chrome or Edge and keep the board on stable 5V power
              during flashing.
            </p>
            <div className="camera-preview">
              {cameraFrame ? (
                <img src={cameraFrame} alt="Latest ESP32-CAM farm view" />
              ) : (
                <span>
                  ◉<b>Awaiting first camera snapshot</b>
                  <small>The view appears here after setup.</small>
                </span>
              )}
            </div>
          </aside>
        </section>
      </main>
    </>
  );
}
