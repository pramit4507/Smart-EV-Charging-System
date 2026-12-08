from datetime import datetime, timezone
from threading import Lock
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="Smart EV Charging Demo API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For a local college demo only
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

LOCK = Lock()
TARIFFS = {"off_peak": 4.0, "normal": 6.0, "peak": 12.0}
DEMO_POWER_KW = 0.05  # Simulated 50 W; this is NOT measured power.

state = {
    "session_active": False,
    "user_id": None,
    "tariff_mode": "normal",
    "energy_kwh": 0.0,
    "cost_inr": 0.0,
    "solar_voltage_v": 0.0,
    "last_telemetry_at": None,
    "device_online": False,
    "started_at": None,
    "last_tick": datetime.now(timezone.utc),
    "message": "Ready. Start a demo session.",
}


def update_energy_locked():
    """Estimate demo energy from elapsed time while a session is active."""
    now = datetime.now(timezone.utc)
    last = state["last_tick"]
    if state["session_active"]:
        elapsed_hours = max(0.0, (now - last).total_seconds() / 3600.0)
        added_energy = DEMO_POWER_KW * elapsed_hours
        state["energy_kwh"] += added_energy
        # Charge each time interval at the tariff that was active during that interval.
        state["cost_inr"] += added_energy * TARIFFS[state["tariff_mode"]]
    state["last_tick"] = now


def snapshot_locked():
    update_energy_locked()
    return {
        "session_active": state["session_active"],
        "user_id": state["user_id"],
        "tariff_mode": state["tariff_mode"],
        "tariff_inr_per_kwh": TARIFFS[state["tariff_mode"]],
        "energy_kwh": round(state["energy_kwh"], 6),
        "cost_inr": round(state["cost_inr"], 4),
        "solar_voltage_v": round(state["solar_voltage_v"], 2),
        "last_telemetry_at": state["last_telemetry_at"],
        "device_online": state["device_online"],
        "started_at": state["started_at"],
        "message": state["message"],
        "demo_power_kw": DEMO_POWER_KW,
    }


class StartSession(BaseModel):
    user_id: str = Field(default="DEMO-USER", min_length=1, max_length=40)


class SetTariff(BaseModel):
    mode: str


class Telemetry(BaseModel):
    solar_voltage_v: float = Field(default=0.0, ge=0.0, le=30.0)


@app.get("/")
def root():
    return {"message": "Smart EV Charging Demo API", "docs": "/docs"}


@app.get("/api/status")
def get_status():
    with LOCK:
        return snapshot_locked()


@app.post("/api/session/start")
def start_session(payload: StartSession):
    with LOCK:
        update_energy_locked()
        if not state["session_active"]:
            state["energy_kwh"] = 0.0
            state["cost_inr"] = 0.0
            state["started_at"] = datetime.now(timezone.utc).isoformat()
        state["session_active"] = True
        state["user_id"] = payload.user_id.strip() or "DEMO-USER"
        state["message"] = f"Session active for {state['user_id']}"
        state["last_tick"] = datetime.now(timezone.utc)
        return snapshot_locked()


@app.post("/api/session/stop")
def stop_session():
    with LOCK:
        update_energy_locked()
        state["session_active"] = False
        state["message"] = "Charging session stopped."
        state["last_tick"] = datetime.now(timezone.utc)
        return snapshot_locked()


@app.post("/api/tariff")
def set_tariff(payload: SetTariff):
    if payload.mode not in TARIFFS:
        return {"error": "mode must be off_peak, normal, or peak"}
    with LOCK:
        update_energy_locked()
        state["tariff_mode"] = payload.mode
        state["message"] = f"Tariff changed to {payload.mode.replace('_', ' ')}."
        return snapshot_locked()


@app.post("/api/device/telemetry")
def receive_telemetry(payload: Telemetry):
    with LOCK:
        state["solar_voltage_v"] = payload.solar_voltage_v
        state["last_telemetry_at"] = datetime.now(timezone.utc).isoformat()
        state["device_online"] = True
        return {"ok": True, "solar_voltage_v": state["solar_voltage_v"]}


@app.get("/api/device/state")
def device_state():
    with LOCK:
        update_energy_locked()
        return {
            "session_active": state["session_active"],
            "tariff_mode": state["tariff_mode"],
            "tariff_inr_per_kwh": TARIFFS[state["tariff_mode"]],
            "user_id": state["user_id"] or "DEMO-USER",
        }
