/**
 * AIR LIFT — Telemetry Data Adapter Interface
 *
 * Phase 1 uses SimulatedTelemetryAdapter powered by mockData.js.
 * Phase 2 can drop in WebSocketTelemetryAdapter pointing at a FastAPI backend
 * without modifying UI components.
 */
import { generateTelemetryFrame } from '../data/mockData.js';

export const TELEMETRY_SCHEMA_EXAMPLE = {
  simulated: false,
  timestampSec: 48.2,
  missionId: 'AIRLIFT-001',
  stageId: 'DROGUE_DEPLOYED',
  altitudeM: 91.4,
  droneAltitudeM: 118.2,
  verticalVelocityMps: -4.12,
  accelX: 0.34,
  accelY: -0.21,
  accelZ: 10.14,
  gyroX: 0.97,
  gyroY: -1.34,
  gyroZ: 0.25,
  temperatureC: 28.9,
  pressureHpa: 1000.8,
  batteryPercent: 86.4,
  batteryVoltageV: 24.46,
  currentDrawA: 10.2,
  droneGps: { lat: 16.44335, lon: 80.62428 },
  payloadGps: { lat: 16.44321, lon: 80.62436 },
  droneStatus: 'RETURNING',
  payloadStatus: 'DROGUE CHUTE',
};

export const SimulatedTelemetryAdapter = {
  mode: 'SIMULATED',
  label: 'SimulatedTelemetryAdapter (Phase 1)',
  endpoint: 'local://mockData.js',
  getFrame(elapsedSec, faults = {}) {
    return generateTelemetryFrame(elapsedSec, faults);
  },
};

/**
 * Future Phase 2 adapter skeleton (FastAPI + WebSocket).
 * Not activated in Phase 1 — provided strictly as a clean architectural boundary.
 */
export function createWebSocketAdapterPlaceholder(wsUrl = 'ws://localhost:8000/ws/telemetry') {
  return {
    mode: 'WEBSOCKET_PREVIEW',
    label: 'WebSocketTelemetryAdapter (Phase 2 Blueprint)',
    endpoint: wsUrl,
    status: 'NOT_CONNECTED_IN_PHASE_1',
    connect() {
      throw new Error('Hardware WebSocket integration is scheduled for Phase 2.');
    },
  };
}
