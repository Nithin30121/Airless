# AIR LIFT — Aerial Payload Monitoring Dashboard (Phase 1)

**Organization:** KLSAT — Satellite and Automation Club (K L University)  
**Mission ID:** `AIRLIFT-001`  
**Mode:** Phase 1 — **Simulated Telemetry Only** (No Backend / No Hardware Actuation)

AIR LIFT is a responsive, aerospace mission-control frontend dashboard built to monitor a drone-based aerial payload transportation and two-stage parachute recovery mission (target release altitude: **~120 metres**).

> **Important Notice:** All telemetry readings, GPS coordinates, sensor health indicators, mission timestamps, and parachute deployment events displayed in Phase 1 are **simulated / illustrative demonstration data**. This dashboard is strictly for **monitoring and visualization** and does **not** include payload release controls, parachute activation controls, or real flight-control logic.

---

## Tech Stack

- **React 18** + **Vite 6**
- **Tailwind CSS 3** (custom dark aerospace design system)
- **Recharts** (live interactive telemetry charts)
- **React Leaflet** + **Leaflet** (GPS tracking map with simulated flight path & tactical grid mode)
- **Lucide React** (mission-control iconography)

---

## Features

1. **Mission Overview** — Mission identity (`AIR LIFT / AIRLIFT-001`), live status, MET clock, drone/payload status, battery reserve, 6-stage mission progress indicator, live altitude profile, SVG recovery visualizer, subsystem health matrix, and alert feed.
2. **Flight Telemetry** — Live metric cards for altitude, vertical velocity, 3-axis acceleration (X, Y, Z), resultant g-load, temperature, and atmospheric pressure, plus dynamic Recharts plots (Altitude vs Time, Velocity vs Time, Acceleration vs Time with axis toggles).
3. **Sensor Monitoring** — Subsystem health cards for IMU, GPS, Barometer, Temperature, Battery BMS, and RF Telemetry Link, plus battery discharge and barometric pressure trend charts.
4. **GPS Tracking** — Interactive React Leaflet map with Dark Matter & Tactical Grid overlay modes, simulated launch pad, drone flight path, payload descent track, live latitude/longitude/range/bearing readouts, and clear simulated-data badges.
5. **Payload & Recovery** — Read-only 6-stage mission-state timeline, status cards for attachment/release/drogue/main parachutes/descent speed/landing status, live animated SVG recovery column, and post-release descent velocity comparison.
6. **Mission Logs & Alerts** — Auto-updating timestamped event table with search, severity filter, category filter, CSV/JSON export, and interactive alert acknowledgment panel.
7. **Settings** — Playback speed (`0.5x / 1x / 2x / 4x`), refresh rate, auto-loop toggle, quick stage jump buttons, Metric/Imperial unit switcher, demo fault injection toggles (*Low Battery*, *GPS Loss*, *Comm Lost*, *IMU Malfunction*), and a Phase 2 FastAPI WebSocket adapter blueprint.

---

## Getting Started

### Prerequisites

- **Node.js** >= 18
- **npm** >= 9

### Installation & Running

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
src/
  services/
    telemetryAdapter.js    # Clean adapter interface (Mock now, FastAPI WS ready)
  data/
    mockData.js            # Mission config, stage definitions, physics-consistent mock generator
  hooks/
    useSimulation.js       # Simulation controller (start/pause/reset/speed/faults/logs/alerts)
  utils/
    formatters.js          # Time, unit conversion, coordinate & distance helpers
  components/
    Sidebar.jsx
    Header.jsx
    MetricCard.jsx
    TelemetryChart.jsx
    StatusBadge.jsx
    AlertPanel.jsx
    MissionTimeline.jsx
    CanisterVisualizer.jsx
  pages/
    Overview.jsx
    Telemetry.jsx
    Sensors.jsx
    GPSTracking.jsx
    PayloadRecovery.jsx
    MissionLogs.jsx
    Settings.jsx
  App.jsx
  main.jsx
  index.css
```

---

## Future Hardware Integration (Phase 2)

UI components are fully decoupled from data generation through `src/services/telemetryAdapter.js`. To connect real telemetry received from a microcontroller via a **FastAPI + WebSockets** backend:

1. Implement a `WebSocketTelemetryAdapter` emitting frames matching `TELEMETRY_SCHEMA_EXAMPLE`.
2. Swap the adapter inside `src/hooks/useSimulation.js` (or introduce a `useTelemetryStream` hook implementing the same return shape).
3. No changes to UI components or charts are required.
