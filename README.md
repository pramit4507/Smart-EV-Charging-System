# Smart EV Charging Point with Peak-Load Dynamic Billing (Miniature Demo)

This is a **low-voltage educational prototype**. The toy-car LED is a charging-session indicator; it does not charge the toy car battery and does not measure real grid energy.

## Features
- React dashboard (laptop/mobile browser)
- FastAPI backend
- Dynamic tariff modes: Off-peak ₹4/kWh, Normal ₹6/kWh, Peak ₹12/kWh (illustrative demo rates)
- Simulated energy and bill calculation
- Start/stop charging session from the dashboard
- ESP32 LED status indicator, optional 16x2 I2C LCD, and solar-panel voltage reading
- Dashboard simulation works even before the ESP32 is connected

## Project structure
- `backend/main.py` — API, session state, tariff and billing
- `frontend/` — React + Vite dashboard
- `esp32/smart_ev_demo.ino` — ESP32 firmware

## 1. Run the backend
Install Python 3.10+.

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
API docs: http://127.0.0.1:8000/docs

## 2. Run the React dashboard
Install Node.js LTS, then open a second terminal:

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0
```
Open the URL Vite prints (usually http://localhost:5173).

## 3. ESP32 setup
Install Arduino IDE and the ESP32 board package. Install the `LiquidCrystal_I2C` library if using the LCD.
1. Open `esp32/smart_ev_demo.ino`.
2. Set `WIFI_SSID`, `WIFI_PASSWORD`, and `API_BASE` near the top.
3. Set `API_BASE` to your computer's LAN IPv4 address, e.g. `http://192.168.1.10:8000` (not `localhost`).
4. Connect the computer and ESP32 to the same Wi-Fi network. Allow port 8000 through the computer firewall if prompted.
5. Upload to ESP32.

### Example wiring
- LED: GPIO 26 -> 220–330 ohm resistor -> LED long leg; LED short leg -> GND.
- Solar panel voltage sensing (optional): panel positive -> 10k resistor -> GPIO 34 / ADC; GPIO 34 -> 10k resistor -> GND; panel negative -> GND. This halves the voltage. **Measure the panel's open-circuit voltage first**; this divider is only suitable for a panel up to about 6 V. Never connect a higher voltage directly to the ESP32.
- LCD I2C: SDA GPIO 21, SCL GPIO 22, GND to GND. Verify LCD backpack voltage compatibility. ESP32 GPIO pins are not 5 V tolerant; use a bidirectional I2C level shifter if the backpack pulls SDA/SCL up to 5 V. Power the LCD at 3.3 V only if its backpack and display work reliably at 3.3 V.
- RC522 RFID is not required for this first software demo. The dashboard uses a demo user. If added later, the RC522 must use 3.3 V logic.

## How to demonstrate dynamic billing
1. Start a session in the dashboard.
2. Change tariff mode between Off-peak, Normal and Peak.
3. Observe the tariff and estimated cost update.
4. Stop the session.
The backend estimates demo energy using a small configurable simulated power value. This is not a real kWh meter. Change `DEMO_POWER_KW` in `backend/main.py` if you want the demonstration to progress faster/slower.

## Important limitations
- This starter version uses in-memory state; restarting the backend resets the session.
- RFID authentication is represented by a demo user button/field, not actual RFID hardware.
- The solar reading is panel voltage only, not solar power/energy.
- Do not connect the toy car motor or battery to ESP32 GPIO pins. Do not connect mains AC to this prototype.
