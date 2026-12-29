# CanSat Ground Station — Telemetry Console (AIR LIFT)

A clean, competition-ready **light-themed CanSat Ground Station** dashboard with **red primary accent** designed for real-time LoRa telemetry monitoring via a Python **FastAPI + PySerial WebSocket** backend.

> **Important:** When no live hardware receiver is connected, the dashboard truthfully shows `DISCONNECTED` and clearly labels all offline test readings as **DEMONSTRATION DATA**. It never reports a connected hardware status unless an active WebSocket connection to the receiver is open.

---

## Key Features

- **Light Aerospace UI**: High-contrast light background, dark readable text, red accent for critical statuses/alerts, responsive laptop layout.
- **Flight Information**: Live Flight Status (`ON PAD`, `RELEASED`, `DESCENDING`, `LANDED`), received packet count, lost packet count, and latest packet timestamp.
- **Environmental Telemetry**: Altitude (`m`), atmospheric pressure (`hPa`), and temperature (`°C`).
- **Motion Telemetry**: Acceleration `Ax`, `Ay`, `Az` (`m/s²`) and gyroscope `Gx`, `Gy`, `Gz` (`°/s`).
- **Communication Monitoring**: Truthful WebSocket receiver status, last received packet, total received, lost packets (sequence gap detection), reception rate (`%`), corrupted/skipped packet count, and stale-link warnings.
- **Live Graphs** (dedicated **Live Graphs** tab + Ground Station overview):
  - Altitude vs Time (`m`)
  - Temperature vs Time (`°C`)
  - Pressure vs Time (`hPa`)
  - Acceleration `X, Y, Z` (`m/s²`)
  - Gyroscope `Gx, Gy, Gz` (`°/s`)
- **Live Telemetry Table**: Packet `#`, Timestamp, Altitude, Pressure, Temperature, `Ax`, `Ay`, `Az`, `Gx`, `Gy`, `Gz`, and Flight Status. Scrollable history back to packet `#1` with **All** shown by default and **Export CSV**.
- **Fault-Tolerant Parsing**: Safely validates incoming JSON packets and handles malformed, missing, or non-numeric fields without crashing.

---

## Tech Stack

- **React 18** + **Vite 6**
- **Tailwind CSS 3**
- **Recharts** (live labelled graphs)
- **Lucide React** (icons)

---

## WebSocket Backend Packet Format

Default endpoint: `ws://localhost:8000/ws/telemetry` (configurable directly in the **Communication Monitoring** panel).

```json
{
  "packet_no": 102,
  "timestamp": "00:01:42",
  "altitude": 37.9,
  "pressure": 1010.9,
  "temperature": 34.77,
  "accel_x": -0.42,
  "accel_y": 0.88,
  "accel_z": 9.71,
  "gyro_x": 0.97,
  "gyro_y": -1.34,
  "gyro_z": 0.25,
  "flight_status": "DESCENDING"
}
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Build for production
npm run build
```

Open `http://localhost:5173`.
