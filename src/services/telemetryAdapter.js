/**
 * CanSat Ground Station — Telemetry Data Adapter
 *
 * Supports:
 * 1. Real Python FastAPI + PySerial WebSocket backend (`createWebSocketTelemetryClient`)
 *    receiving structured JSON packets matching TELEMETRY_SCHEMA_EXAMPLE.
 * 2. Phase 1 Demo/Simulation adapter (`SimulatedTelemetryAdapter`) powered by mockData.js
 *    for offline software testing ONLY. Demo data is always explicitly labeled.
 */
import { generateTelemetryFrame } from '../data/mockData.js';

export const ALLOWED_FLIGHT_STATUSES = [
  'ON PAD',
  'RELEASED',
  'DESCENDING',
  'LANDED',
];

export const TELEMETRY_SCHEMA_EXAMPLE = {
  packet_no: 102,
  timestamp: '00:01:42',
  altitude: 37.9,
  pressure: 1010.9,
  temperature: 34.77,
  accel_x: -0.42,
  accel_y: 0.88,
  accel_z: 9.71,
  gyro_x: 0.97,
  gyro_y: -1.34,
  gyro_z: 0.25,
  flight_status: 'DESCENDING',
};

function toFiniteOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

/**
 * Maps internal simulation stages to the 4 official CanSat flight statuses.
 */
export function mapStageToFlightStatus(stageId) {
  switch (stageId) {
    case 'PRE_FLIGHT':
      return 'ON PAD';
    case 'TAKEOFF':
    case 'TARGET_REACHED':
    case 'PAYLOAD_RELEASED':
      return 'RELEASED';
    case 'DROGUE_DEPLOYED':
    case 'MAIN_DEPLOYED':
      return 'DESCENDING';
    case 'LANDED':
      return 'LANDED';
    default:
      return 'ON PAD';
  }
}

/**
 * Validates and normalizes an incoming telemetry packet from the Python WebSocket backend.
 * Never throws: handles malformed JSON, missing fields, NaN/strings, and unknown statuses safely.
 */
export function validateAndNormalizePacket(rawInput) {
  let obj = rawInput;
  if (typeof rawInput === 'string') {
    try {
      obj = JSON.parse(rawInput);
    } catch {
      return {
        ok: false,
        fatal: true,
        packet: null,
        warnings: ['Malformed JSON packet received and skipped.'],
      };
    }
  }

  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return {
      ok: false,
      fatal: true,
      packet: null,
      warnings: ['Invalid packet payload: expected a JSON object.'],
    };
  }

  const warnings = [];

  const packetNo = toFiniteOrNull(obj.packet_no);
  if (packetNo === null || !Number.isInteger(packetNo) || packetNo < 0) {
    return {
      ok: false,
      fatal: true,
      packet: null,
      warnings: ['Missing or invalid integer packet_no field.'],
    };
  }

  const rawTs = typeof obj.timestamp === 'string' ? obj.timestamp.trim() : '';
  const timestamp = rawTs.length > 0 ? rawTs : '—';
  if (!rawTs) {
    warnings.push(`Packet #${packetNo}: missing timestamp.`);
  }

  const numericFields = [
    ['altitude', 'altitude'],
    ['pressure', 'pressure'],
    ['temperature', 'temperature'],
    ['accel_x', 'accel_x'],
    ['accel_y', 'accel_y'],
    ['accel_z', 'accel_z'],
    ['gyro_x', 'gyro_x'],
    ['gyro_y', 'gyro_y'],
    ['gyro_z', 'gyro_z'],
  ];

  const parsedNumbers = {};
  for (const [key] of numericFields) {
    const val = toFiniteOrNull(obj[key]);
    parsedNumbers[key] = val;
    if (val === null) {
      warnings.push(`Packet #${packetNo}: missing or non-numeric ${key}.`);
    }
  }

  const rawStatus =
    typeof obj.flight_status === 'string'
      ? obj.flight_status.trim().toUpperCase()
      : '';
  let flightStatus = ALLOWED_FLIGHT_STATUSES.includes(rawStatus)
    ? rawStatus
    : null;
  if (!flightStatus) {
    flightStatus = 'ON PAD';
    warnings.push(
      `Packet #${packetNo}: unrecognized flight_status "${rawStatus || 'EMPTY'}".`
    );
  }

  const packet = {
    packet_no: packetNo,
    timestamp,
    altitude: parsedNumbers.altitude,
    pressure: parsedNumbers.pressure,
    temperature: parsedNumbers.temperature,
    accel_x: parsedNumbers.accel_x,
    accel_y: parsedNumbers.accel_y,
    accel_z: parsedNumbers.accel_z,
    gyro_x: parsedNumbers.gyro_x,
    gyro_y: parsedNumbers.gyro_y,
    gyro_z: parsedNumbers.gyro_z,
    flight_status: flightStatus,
    incomplete: warnings.length > 0,
    receivedAtMs: Date.now(),
    source: 'LIVE',
  };

  return {
    ok: true,
    fatal: false,
    packet,
    warnings,
  };
}

export const SimulatedTelemetryAdapter = {
  mode: 'DEMO',
  label: 'Demo Simulation Adapter (Offline Testing)',
  endpoint: 'local://mockData.js',
  getFrame(elapsedSec, faults = {}) {
    return generateTelemetryFrame(elapsedSec, faults);
  },
};

/**
 * Real WebSocket client for a Python FastAPI + PySerial backend.
 * Reports exact socket state: CONNECTING | CONNECTED | DISCONNECTED | ERROR.
 */
export function createWebSocketTelemetryClient({
  url = 'ws://localhost:8000/ws/telemetry',
  onPacket,
  onInvalidPacket,
  onStatusChange,
}) {
  let socket = null;
  let closedByUser = false;

  const emitStatus = (status, detail = '') => {
    if (typeof onStatusChange === 'function') {
      onStatusChange(status, detail);
    }
  };

  const connect = () => {
    closedByUser = false;
    if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    if (typeof WebSocket === 'undefined') {
      emitStatus('ERROR', 'WebSocket API is unavailable in this environment.');
      return;
    }

    emitStatus('CONNECTING', `Connecting to ${url}...`);

    try {
      socket = new WebSocket(url);
    } catch (err) {
      emitStatus('ERROR', `Invalid WebSocket URL: ${err?.message || url}`);
      return;
    }

    socket.onopen = () => {
      emitStatus('CONNECTED', `Connected to FastAPI receiver at ${url}`);
    };

    socket.onmessage = (event) => {
      const result = validateAndNormalizePacket(event.data);
      if (result.ok && result.packet) {
        if (result.warnings.length > 0 && typeof onInvalidPacket === 'function') {
          onInvalidPacket(result.warnings.join(' '), false);
        }
        if (typeof onPacket === 'function') {
          onPacket(result.packet);
        }
      } else if (typeof onInvalidPacket === 'function') {
        onInvalidPacket(result.warnings.join(' ') || 'Corrupted packet ignored.', true);
      }
    };

    socket.onerror = () => {
      emitStatus(
        'ERROR',
        `Unable to reach Python FastAPI backend at ${url}. Verify backend is running.`
      );
    };

    socket.onclose = (event) => {
      if (closedByUser) {
        emitStatus('DISCONNECTED', 'Receiver disconnected by operator.');
      } else {
        emitStatus(
          'DISCONNECTED',
          `Connection closed (code ${event.code}). Check LoRa ground receiver backend.`
        );
      }
    };
  };

  const disconnect = () => {
    closedByUser = true;
    if (socket) {
      try {
        socket.close();
      } catch {
        // Ignore close errors
      }
      socket = null;
    }
    emitStatus('DISCONNECTED', 'Receiver disconnected.');
  };

  return {
    mode: 'LIVE',
    label: 'WebSocketTelemetryAdapter (FastAPI + PySerial)',
    endpoint: url,
    connect,
    disconnect,
  };
}
