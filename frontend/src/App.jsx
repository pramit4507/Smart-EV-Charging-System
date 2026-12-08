// const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
// import React, { useEffect, useState } from "react";
// import { Zap, BatteryCharging, Sun, Radio, Clock3, CircleStop, Play, RefreshCw, Wifi } from "lucide-react";

// const API = "http://127.0.0.1:8000";
// const money = (n) => `₹${Number(n || 0).toFixed(2)}`;

// export default function App() {
//   const [data, setData] = useState(null);
//   const [userId, setUserId] = useState("DEMO-USER");
//   const [mode, setMode] = useState("normal");
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState("");

//   async function request(path, body) {
//     setBusy(true);
//     setError("");
//     try {
//       const res = await fetch(`${API}${path}`, {
//         method: body ? "POST" : "GET",
//         headers: body ? { "Content-Type": "application/json" } : {},
//         body: body ? JSON.stringify(body) : undefined
//       });
//       if (!res.ok) throw new Error(`API returned ${res.status}`);
//       const json = await res.json();
//       if (json.error) throw new Error(json.error);
//       setData(json);
//       if (json.tariff_mode) setMode(json.tariff_mode);
//     } catch (e) {
//       setError("Cannot reach FastAPI. Start the backend on port 8000, then refresh.");
//     } finally {
//       setBusy(false);
//     }
//   }

//   useEffect(() => {
//     request("/api/status");
//     const timer = setInterval(() => request("/api/status"), 3000);
//     return () => clearInterval(timer);
//   }, []);

//   async function chooseMode(next) {
//     setMode(next);
//     await request("/api/tariff", { mode: next });
//   }

//   return (
//     <main className="page">
//       <header className="topbar">
//         <div className="brand"><div className="brandIcon"><Zap size={23} /></div><div><h1>SmartCharge</h1><p>EV Charging & Dynamic Billing</p></div></div>
//         <div className={`statusPill ${data?.session_active ? "active" : ""}`}><span />{data?.session_active ? "Session Active" : "Ready to charge"}</div>
//       </header>

//       <section className="hero">
//         <div><p className="eyebrow">SMART EV • MINIATURE PROTOTYPE</p><h2>Charge smarter.<br/><span>Understand the cost.</span></h2><p className="intro">A peak-load pricing, session control and solar-panel voltage monitoring.</p></div>
//         <div className="heroGraphic"><div className="orbit orbit1"></div><div className="orbit orbit2"></div><div className="bolt"><Zap size={48} fill="currentColor"/></div><div className="solarBadge"><Sun size={17}/> Solar monitored</div></div>
//       </section>

//       {error && <div className="error">{error}</div>}

//       <section className="metrics">
//         <Metric icon={<Zap/>} label="Current tariff" value={money(data?.tariff_inr_per_kwh) + " / kWh"} note={(data?.tariff_mode || mode).replace("_"," ") + " pricing"} />
//         <Metric icon={<BatteryCharging/>} label="Demo energy" value={`${Number(data?.energy_kwh || 0).toFixed(5)} kWh`} note="Software estimate, not a meter" />
//         <Metric icon={<span className="rupee">₹</span>} label="Estimated session cost" value={money(data?.cost_inr)} note="Energy × current tariff" />
//         <Metric icon={<Sun/>} label="Solar panel voltage" value={`${Number(data?.solar_voltage_v || 0).toFixed(2)} V`} note="Voltage only; not solar energy" />
//       </section>

//       <section className="grid">
//         <div className="panel">
//           <div className="panelHead"><div><p className="eyebrow">CONTROL CENTRE</p><h3>Charging session</h3></div><Radio size={23} className="mutedIcon"/></div>
//           <label htmlFor="user">USER ID</label>
//           <div className="inputRow"><input id="user" value={userId} onChange={e=>setUserId(e.target.value)} placeholder="Enter demo ID"/><span className="demoTag">REAL TIME</span></div>
//           <div className="controlButtons">
//             <button className="primary" disabled={busy || data?.session_active} onClick={()=>request("/api/session/start",{user_id:userId || "DEMO-USER"})}><Play size={17} fill="currentColor"/> Start session</button>
//             <button className="secondary" disabled={busy || !data?.session_active} onClick={()=>request("/api/session/stop",{})}><CircleStop size={17}/> Stop session</button>
//           </div>
//           <div className="sessionInfo"><span className={`led ${data?.session_active ? "on" : ""}`}></span><div><b>{data?.session_active ? "Toy-car LED: ON" : "Toy-car LED: OFF"}</b><p>LED is a status indicator only; it does not charge the toy car battery.</p></div></div>
//           <div className="apiNote"><Wifi size={17}/><span>ESP32 status syncs over Wi-Fi when firmware is configured.</span></div>
//         </div>

//         <div className="panel">
//           <div className="panelHead"><div><p className="eyebrow">PEAK-LOAD BILLING</p><h3>Set grid demand</h3></div><Clock3 size={23} className="mutedIcon"/></div>
//           <p className="bodyText">Change the demand level to show how pricing affects the bill.</p>
//           <div className="tariffs">
//             <Tariff active={mode==="off_peak"} color="green" title="Off-peak" sub="Low demand" rate="₹4" onClick={()=>chooseMode("off_peak")}/>
//             <Tariff active={mode==="normal"} color="amber" title="Normal" sub="Regular demand" rate="₹6" onClick={()=>chooseMode("normal")}/>
//             <Tariff active={mode==="peak"} color="red" title="Peak load" sub="High demand" rate="₹12" onClick={()=>chooseMode("peak")}/>
//           </div>
//           <div className="formula"><span>Billing formula</span><strong>Energy consumed (kWh) × Tariff (₹/kWh)</strong></div>
//         </div>
//       </section>

//       <section className="bottomGrid">
//         <div className="panel">
//           <div className="panelHead"><div><p className="eyebrow">PROTOTYPE STATUS</p><h3>Hardware & software</h3></div><RefreshCw size={21} className="mutedIcon"/></div>
//           <div className="hardwareList">
//             <Hardware title="ESP32 DevKit" detail="Wi-Fi, LED output and ADC" status="Firmware required"/>
//             <Hardware title="16×2 I2C LCD" detail="Session state and tariff" status="Optional display"/>
//             <Hardware title="Solar panel + divider" detail="Low-voltage ADC reading" status="Voltage only"/>
//             <Hardware title="RC522 RFID reader" detail="Not needed for this starter version" status="Future addition"/>
//           </div>
//         </div>
//         <div className="panel billPanel">
//           <p className="eyebrow">LIVE SESSION SUMMARY</p><h3>Current estimate</h3>
//           <div className="billLine"><span>Account</span><b>{data?.user_id || "No active user"}</b></div>
//           <div className="billLine"><span>Tariff mode</span><b>{(data?.tariff_mode || mode).replace("_"," ")}</b></div>
//           <div className="billLine"><span>Energy estimate</span><b>{Number(data?.energy_kwh || 0).toFixed(5)} kWh</b></div>
//           <div className="billTotal"><span>Estimated cost</span><strong>{money(data?.cost_inr)}</strong></div>
//           <button className="refresh" onClick={()=>request("/api/status")} disabled={busy}><RefreshCw size={15}/> Refresh data</button>
//         </div>
//       </section>
//       <footer>Smart EV Dashboard · Dynamic Billing · Real-Time Tarrifs · <a href={`${API}/docs`} target="_blank" rel="noreferrer">API documentation</a></footer>
//     </main>
//   );
// }

// function Metric({icon,label,value,note}) { return <div className="metric"><div className="metricIcon">{icon}</div><p>{label}</p><strong>{value}</strong><small>{note}</small></div>; }
// function Tariff({active,color,title,sub,rate,onClick}) { return <button onClick={onClick} className={`tariff ${color} ${active?"selected":""}`}><span className="radioDot">{active?"✓":""}</span><b>{title}</b><small>{sub}</small><strong>{rate}<small> / kWh</small></strong></button>; }
// function Hardware({title,detail,status}) { return <div className="hardware"><span className="hardwareDot"></span><div><b>{title}</b><p>{detail}</p></div><small>{status}</small></div>; }


import React, { useEffect, useState } from "react";
import {
  Zap,
  BatteryCharging,
  Sun,
  Radio,
  Clock3,
  CircleStop,
  Play,
  RefreshCw,
  Wifi
} from "lucide-react";

// Backend configuration
const API = "https://smart-ev-charging-station.onrender.com";

const money = (n) => `₹${Number(n || 0).toFixed(2)}`;

export default function App() {
  const [data, setData] = useState(null);
  const [userId, setUserId] = useState("DEMO-USER");
  const [mode, setMode] = useState("normal");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function request(path, body) {
    setBusy(true);
    setError("");

    try {
      const res = await fetch(`${API}${path}`, {
        method: body ? "POST" : "GET",
        headers: body
          ? { "Content-Type": "application/json" }
          : {},
        body: body ? JSON.stringify(body) : undefined
      });

      if (!res.ok) {
        throw new Error(`API returned ${res.status}`);
      }

      const json = await res.json();

      if (json.error) {
        throw new Error(json.error);
      }

      setData(json);

      if (json.tariff_mode) {
        setMode(json.tariff_mode);
      }

    } catch (e) {
      console.error("API Error:", e);
      setError(
        "Unable to connect to the Smart EV backend. Please check your internet connection or backend status."
      );

    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    request("/api/status");

    const timer = setInterval(() => {
      request("/api/status");
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  async function chooseMode(next) {
    setMode(next);
    await request("/api/tariff", { mode: next });
  }

  return (
    <main className="page">

      <header className="topbar">
        <div className="brand">
          <div className="brandIcon">
            <Zap size={23} />
          </div>

          <div>
            <h1>SmartCharge</h1>
            <p>EV Charging & Dynamic Billing</p>
          </div>
        </div>

        <div className={`statusPill ${data?.session_active ? "active" : ""}`}>
          <span />
          {data?.session_active ? "Session Active" : "Ready to charge"}
        </div>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">SMART EV • MINIATURE PROTOTYPE</p>

          <h2>
            Charge smarter.
            <br />
            <span>Understand the cost.</span>
          </h2>

          <p className="intro">
            A peak-load pricing, session control and solar-panel voltage monitoring.
          </p>
        </div>

        <div className="heroGraphic">
          <div className="orbit orbit1"></div>
          <div className="orbit orbit2"></div>

          <div className="bolt">
            <Zap size={48} fill="currentColor" />
          </div>

          <div className="solarBadge">
            <Sun size={17} /> Solar monitored
          </div>
        </div>
      </section>

      {error && <div className="error">{error}</div>}

      <section className="metrics">
        <Metric
          icon={<Zap />}
          label="Current tariff"
          value={money(data?.tariff_inr_per_kwh) + " / kWh"}
          note={(data?.tariff_mode || mode).replace("_", " ") + " pricing"}
        />

        <Metric
          icon={<BatteryCharging />}
          label="Demo energy"
          value={`${Number(data?.energy_kwh || 0).toFixed(5)} kWh`}
          note="Software estimate, not a meter"
        />

        <Metric
          icon={<span className="rupee">₹</span>}
          label="Estimated session cost"
          value={money(data?.cost_inr)}
          note="Energy × current tariff"
        />

        <Metric
          icon={<Sun />}
          label="Solar panel voltage"
          value={`${Number(data?.solar_voltage_v || 0).toFixed(2)} V`}
          note="Voltage only; not solar energy"
        />
      </section>

      <section className="grid">

        <div className="panel">
          <div className="panelHead">
            <div>
              <p className="eyebrow">CONTROL CENTRE</p>
              <h3>Charging session</h3>
            </div>

            <Radio size={23} className="mutedIcon" />
          </div>

          <label htmlFor="user">USER ID</label>

          <div className="inputRow">
            <input
              id="user"
              value={userId}
              onChange={e => setUserId(e.target.value)}
              placeholder="Enter demo ID"
            />

            <span className="demoTag">REAL TIME</span>
          </div>

          <div className="controlButtons">
            <button
              className="primary"
              disabled={busy || data?.session_active}
              onClick={() =>
                request("/api/session/start", {
                  user_id: userId || "DEMO-USER"
                })
              }
            >
              <Play size={17} fill="currentColor" />
              Start session
            </button>

            <button
              className="secondary"
              disabled={busy || !data?.session_active}
              onClick={() => request("/api/session/stop", {})}
            >
              <CircleStop size={17} />
              Stop session
            </button>
          </div>

          <div className="sessionInfo">
            <span className={`led ${data?.session_active ? "on" : ""}`}></span>

            <div>
              <b>
                {data?.session_active ? "Toy-car LED: ON" : "Toy-car LED: OFF"}
              </b>

              <p>
                LED is a status indicator only; it does not charge the toy car battery.
              </p>
            </div>
          </div>

          <div className="apiNote">
            <Wifi size={17} />
            <span>
              ESP32 status syncs over Wi-Fi when firmware is configured.
            </span>
          </div>
        </div>

        <div className="panel">
          <div className="panelHead">
            <div>
              <p className="eyebrow">PEAK-LOAD BILLING</p>
              <h3>Set grid demand</h3>
            </div>

            <Clock3 size={23} className="mutedIcon" />
          </div>

          <p className="bodyText">
            Change the demand level to show how pricing affects the bill.
          </p>

          <div className="tariffs">
            <Tariff
              active={mode === "off_peak"}
              color="green"
              title="Off-peak"
              sub="Low demand"
              rate="₹4"
              onClick={() => chooseMode("off_peak")}
            />

            <Tariff
              active={mode === "normal"}
              color="amber"
              title="Normal"
              sub="Regular demand"
              rate="₹6"
              onClick={() => chooseMode("normal")}
            />

            <Tariff
              active={mode === "peak"}
              color="red"
              title="Peak load"
              sub="High demand"
              rate="₹12"
              onClick={() => chooseMode("peak")}
            />
          </div>

          <div className="formula">
            <span>Billing formula</span>
            <strong>
              Energy consumed (kWh) × Tariff (₹/kWh)
            </strong>
          </div>
        </div>

      </section>

      <section className="bottomGrid">

        <div className="panel">
          <div className="panelHead">
            <div>
              <p className="eyebrow">PROTOTYPE STATUS</p>
              <h3>Hardware & software</h3>
            </div>

            <RefreshCw size={21} className="mutedIcon" />
          </div>

          <div className="hardwareList">
            <Hardware
              title="ESP32 DevKit"
              detail="Wi-Fi, LED output and ADC"
              status="Firmware required"
            />

            <Hardware
              title="16×2 I2C LCD"
              detail="Session state and tariff"
              status="Optional display"
            />

            <Hardware
              title="Solar panel + divider"
              detail="Low-voltage ADC reading"
              status="Voltage only"
            />

            <Hardware
              title="RC522 RFID reader"
              detail="Not needed for this starter version"
              status="Future addition"
            />
          </div>
        </div>

        <div className="panel billPanel">
          <p className="eyebrow">LIVE SESSION SUMMARY</p>
          <h3>Current estimate</h3>

          <div className="billLine">
            <span>Account</span>
            <b>{data?.user_id || "No active user"}</b>
          </div>

          <div className="billLine">
            <span>Tariff mode</span>
            <b>{(data?.tariff_mode || mode).replace("_", " ")}</b>
          </div>

          <div className="billLine">
            <span>Energy estimate</span>
            <b>{Number(data?.energy_kwh || 0).toFixed(5)} kWh</b>
          </div>

          <div className="billTotal">
            <span>Estimated cost</span>
            <strong>{money(data?.cost_inr)}</strong>
          </div>

          <button
            className="refresh"
            onClick={() => request("/api/status")}
            disabled={busy}
          >
            <RefreshCw size={15} />
            Refresh data
          </button>
        </div>

      </section>

      <footer>
        Smart EV Dashboard · Dynamic Billing · Real-Time Tarrifs ·{" "}
        <a
          href={`${API}/docs`}
          target="_blank"
          rel="noreferrer"
        >
          API documentation
        </a>
      </footer>

    </main>
  );
}

function Metric({ icon, label, value, note }) {
  return (
    <div className="metric">
      <div className="metricIcon">{icon}</div>
      <p>{label}</p>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function Tariff({ active, color, title, sub, rate, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`tariff ${color} ${active ? "selected" : ""}`}
    >
      <span className="radioDot">{active ? "✓" : ""}</span>
      <b>{title}</b>
      <small>{sub}</small>
      <strong>
        {rate}
        <small> / kWh</small>
      </strong>
    </button>
  );
}

function Hardware({ title, detail, status }) {
  return (
    <div className="hardware">
      <span className="hardwareDot"></span>

      <div>
        <b>{title}</b>
        <p>{detail}</p>
      </div>

      <small>{status}</small>
    </div>
  );
}
