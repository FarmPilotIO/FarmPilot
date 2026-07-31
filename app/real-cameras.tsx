"use client";
import { useEffect, useState } from "react";

export default function RealCameras() {
  const [version, setVersion] = useState(Date.now());
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setVersion(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <main className="content">
      <div className="page-intro">
        <div>
          <small>LIVE CAMERA FLEET</small>
          <h2>Remote farm views</h2>
          <p>
            Images arrive securely from each camera without opening inbound
            ports on the farm network.
          </p>
        </div>
        <button className="secondary" onClick={() => setVersion(Date.now())}>
          Refresh image
        </button>
      </div>
      <div className="real-camera-grid">
        <article className="camera-card real-camera">
          <div className="real-feed">
            {!loaded && (
              <span className="camera-loading">Waiting for camera image…</span>
            )}
            <img
              src={`/api/live/camera/latest?t=${version}`}
              alt="Latest live view from ESP32-CAM"
              onLoad={() => setLoaded(true)}
              onError={() => setLoaded(false)}
            />
            <span className="live-label">● LIVE · 15 SEC</span>
          </div>
          <div className="camera-details">
            <div>
              <small>REAL ESP32-CAM · OV2640</small>
              <h3>Trial farm camera</h3>
              <p>
                <i className="online" /> Online · Last frame refreshed
                automatically
              </p>
            </div>
            <button className="primary" onClick={() => setVersion(Date.now())}>
              Refresh now
            </button>
          </div>
        </article>
        <aside className="panel camera-health">
          <small>DEVICE STATUS</small>
          <h3>ESP32-CAM connected</h3>
          <div>
            <span>UPLOAD</span>
            <strong>HTTP 202 accepted</strong>
          </div>
          <div>
            <span>INTERVAL</span>
            <strong>15 seconds</strong>
          </div>
          <div>
            <span>CONNECTION</span>
            <strong>Farm Wi-Fi</strong>
          </div>
          <div>
            <span>VIEW TYPE</span>
            <strong>Latest JPEG</strong>
          </div>
          <p>
            This trial uses snapshots rather than continuous video to keep
            bandwidth and ESP32 memory use reliable.
          </p>
        </aside>
      </div>
    </main>
  );
}
