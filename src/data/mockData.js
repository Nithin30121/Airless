/**
 * AIR LIFT — Simulated Mission Data Generator (Phase 1)
 *
 * IMPORTANT: All values produced in this module are strictly ILLUSTRATIVE / SIMULATED
 * for demonstration, visualization, and software testing only.
 * They are NOT real hardware readings and MUST NOT be used for physical flight control
 * or actual parachute deployment logic.
 */

export const MISSION_META = {
  projectName: 'AIR LIFT',
  subtitle: 'Aerial Payload Monitoring Dashboard',
  organization: 'KLSAT — Satellite & Automation Club',
  missionId: 'AIRLIFT-001',
  vehicleId: 'AL-DRN-01',
  payloadId: 'AL-CAN-01',
  targetAltitudeM: 120,
  totalDurationSec: 120,
  phase: 'Phase 1 — Simulated Telemetry',
  dataSource: 'SIMULATED',
  // Simulated test pad near K L University region, Andhra Pradesh (marked simulated in UI)
  launchPad: {
    lat: 16.4419,
    lon: 80.6226,
    label: 'Simulated Launch Pad (Range Alpha)',
  },
};

export const FLIGHT_STAGES = [
  {
    id: 'PRE_FLIGHT',
    order: 0,
    label: 'Pre-Flight Standby',
    shortLabel: 'Standby',
    startSec: 0,
    endSec: 4,
    missionStatus: 'READY',
    description: 'Systems initialized on simulated launch pad. Awaiting simulation start / takeoff.',
  },
  {
    id: 'TAKEOFF',
    order: 1,
    label: 'Drone Takeoff',
    shortLabel: 'Takeoff',
    startSec: 4,
    endSec: 34,
    missionStatus: 'ACTIVE — ASCENT',
    description: 'Simulated carrier drone climbing toward 120 m target release altitude.',
  },
  {
    id: 'TARGET_REACHED',
    order: 2,
    label: 'Target Altitude Reached',
    shortLabel: '120m Target',
    startSec: 34,
    endSec: 42,
    missionStatus: 'ACTIVE — HOLD',
    description: 'Simulated 120 m altitude stabilized over release zone.',
  },
  {
    id: 'PAYLOAD_RELEASED',
    order: 3,
    label: 'Payload Released',
    shortLabel: 'Released',
    startSec: 42,
    endSec: 46,
    missionStatus: 'RECOVERY — FREEFALL',
    description: 'Simulated canister separation detected; initial descent underway.',
  },
  {
    id: 'DROGUE_DEPLOYED',
    order: 4,
    label: 'First Parachute Deployed',
    shortLabel: 'Chute 1 (Drogue)',
    startSec: 46,
    endSec: 68,
    missionStatus: 'RECOVERY — DROGUE',
    description: 'Simulated Stage-1 drogue chute inflation stabilizing canister descent rate.',
  },
  {
    id: 'MAIN_DEPLOYED',
    order: 5,
    label: 'Second Parachute Deployed',
    shortLabel: 'Chute 2 (Main)',
    startSec: 68,
    endSec: 94,
    missionStatus: 'RECOVERY — MAIN',
    description: 'Simulated Stage-2 main canopy reducing velocity for controlled touchdown.',
  },
  {
    id: 'LANDED',
    order: 6,
    label: 'Landing Detected',
    shortLabel: 'Landed',
    startSec: 94,
    endSec: 120,
    missionStatus: 'COMPLETE — RECOVERED',
    description: 'Simulated touchdown confirmed on ground. Telemetry remains in post-flight monitor mode.',
  },
];

// Deterministic pseudo-noise so scrubbing/resetting feels organic yet consistent
function noise(t, freq = 1.7, phase = 0) {
  return (
    Math.sin(t * freq + phase) * 0.55 +
    Math.sin(t * freq * 2.31 + phase * 1.7) * 0.3 +
    Math.cos(t * freq * 4.13 + phase * 0.6) * 0.15
  );
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function getStageForTime(t) {
  for (let i = FLIGHT_STAGES.length - 1; i >= 0; i -= 1) {
    if (t >= FLIGHT_STAGES[i].startSec) return FLIGHT_STAGES[i];
  }
  return FLIGHT_STAGES[0];
}

/**
 * Generates a single normalized, physics-consistent simulated telemetry frame at elapsed time `t` seconds.
 * Includes optional `faults` overrides for live demonstration of warning/critical alerts.
 */
export function generateTelemetryFrame(rawTimeSec, faults = {}) {
  const t = clamp(rawTimeSec, 0, MISSION_META.totalDurationSec);
  const stage = getStageForTime(t);
  const { lat: padLat, lon: padLon } = MISSION_META.launchPad;

  // --- Altitude & vertical velocity profiles ---
  let droneAlt = 0;
  let droneVel = 0;
  let payloadAlt = 0;
  let payloadVel = 0;
  let ax = 0;
  let ay = 0;
  let az = 9.81;
  let gx = 0;
  let gy = 0;
  let gz = 0;

  if (t < 4) {
    // Pre-flight pad standby
    droneAlt = 0;
    payloadAlt = 0;
    droneVel = 0;
    payloadVel = 0;
    ax = noise(t, 1.3, 0.2) * 0.04;
    ay = noise(t, 1.5, 1.1) * 0.04;
    az = 9.81 + noise(t, 1.8, 0.5) * 0.05;
    gx = noise(t, 0.9, 0.4) * 0.06;
    gy = noise(t, 1.1, 1.8) * 0.05;
    gz = noise(t, 0.8, 2.7) * 0.04;
  } else if (t < 34) {
    // Ascent from 0 to 120 m with smooth S-curve
    const p = (t - 4) / 30;
    const s = smoothstep(0, 1, p);
    droneAlt = 120 * s;
    // Derivative of smoothstep(0,1,p) = 6p(1-p)
    droneVel = (120 / 30) * (6 * p * (1 - p));
    payloadAlt = droneAlt;
    payloadVel = droneVel;
    // Acceleration derivative
    const d2s = (120 / (30 * 30)) * (6 - 12 * p);
    ax = 0.22 * Math.sin(t * 0.45) + noise(t, 3.2, 0.4) * 0.16;
    ay = 0.18 * Math.cos(t * 0.38) + noise(t, 2.9, 1.3) * 0.14;
    az = 9.81 + d2s + noise(t, 4.1, 0.9) * 0.18;
    gx = 0.65 * Math.sin(t * 0.52) + noise(t, 2.3, 0.7) * 0.28;
    gy = -0.55 * Math.cos(t * 0.48) + noise(t, 2.1, 1.5) * 0.25;
    gz = 0.32 * Math.sin(t * 0.34) + noise(t, 1.8, 2.2) * 0.16;
  } else if (t < 42) {
    // Hover hold at 120 m
    const hoverJitter = noise(t, 0.9, 0.3) * 0.22;
    droneAlt = 120 + hoverJitter;
    droneVel = noise(t, 1.1, 1.6) * 0.14;
    payloadAlt = droneAlt;
    payloadVel = droneVel;
    ax = noise(t, 2.4, 0.7) * 0.12;
    ay = noise(t, 2.2, 2.1) * 0.12;
    az = 9.81 + noise(t, 3.5, 0.2) * 0.14;
    gx = noise(t, 1.9, 0.5) * 0.34;
    gy = noise(t, 2.0, 1.4) * 0.32;
    gz = noise(t, 1.4, 2.9) * 0.21;
  } else if (t < 46) {
    // Payload release & brief free-fall transition (120 m -> ~96 m)
    const dt = t - 42;
    droneAlt = 120 + noise(t, 0.8, 0.4) * 0.25;
    droneVel = noise(t, 1.0, 1.1) * 0.12;
    // Smooth ballistic drop with slight drag
    payloadAlt = Math.max(94, 120 - 1.45 * dt * dt);
    payloadVel = -2.9 * dt;
    // Near-freefall accelerometer reading on canister IMU
    ax = noise(t, 4.5, 0.2) * 0.42;
    ay = noise(t, 4.2, 1.5) * 0.38;
    az = lerp(1.2, 4.4, dt / 4) + noise(t, 5.2, 0.8) * 0.35;
    gx = 2.4 * Math.sin(dt * 1.9) + noise(t, 3.8, 0.3) * 0.65;
    gy = -2.1 * Math.cos(dt * 1.7) + noise(t, 3.5, 1.2) * 0.58;
    gz = 1.25 * Math.sin(dt * 1.4) + noise(t, 2.9, 2.4) * 0.38;
  } else if (t < 68) {
    // Drogue parachute deployed (96.8 m -> 35.0 m)
    const dt = t - 46;
    const startAlt = 120 - 1.45 * 16; // 96.8 m
    droneAlt = 120 - smoothstep(0, 22, dt) * 18 + noise(t, 0.7, 0.3) * 0.2;
    droneVel = -0.82 * Math.sin((dt / 22) * Math.PI);
    const drogueRate = (startAlt - 35) / 22; // ~2.81 m/s avg visual smooth curve
    payloadAlt = Math.max(35, startAlt - drogueRate * dt);
    // Velocity settles from -11.6 down to ~-2.8..-4.6 range visually
    const openBrake = Math.exp(-dt * 1.4);
    payloadVel = -2.85 - 7.4 * openBrake + noise(t, 1.9, 0.6) * 0.15;
    // Opening shock spike at t=46..48
    const shock = Math.exp(-Math.pow((dt - 0.8) / 0.65, 2)) * 11.8;
    ax = Math.sin(dt * 1.8) * 0.55 + noise(t, 3.6, 0.2) * 0.25;
    ay = Math.cos(dt * 1.6) * 0.5 + noise(t, 3.1, 1.1) * 0.22;
    az = 9.81 + shock + noise(t, 3.8, 0.7) * 0.24;
    gx = 1.15 * Math.cos(dt * 0.95) + noise(t, 2.6, 0.4) * 0.32;
    gy = -1.35 * Math.sin(dt * 0.85) + noise(t, 2.4, 1.3) * 0.3;
    gz = 0.28 + noise(t, 1.9, 2.1) * 0.14;
  } else if (t < 94) {
    // Main parachute deployed (35 m -> 0 m)
    const dt = t - 68;
    droneAlt = Math.max(22, 102 - smoothstep(0, 26, dt) * 80);
    droneVel = -3.1 * Math.sin((dt / 26) * Math.PI);
    payloadAlt = Math.max(0, 35 * (1 - dt / 26));
    const openBrake = Math.exp(-dt * 1.3);
    payloadVel = -1.35 - 2.1 * openBrake + noise(t, 1.5, 0.4) * 0.08;
    const shock = Math.exp(-Math.pow((dt - 0.9) / 0.8, 2)) * 6.4;
    ax = Math.sin(dt * 1.2) * 0.28 + noise(t, 2.7, 0.8) * 0.12;
    ay = Math.cos(dt * 1.1) * 0.26 + noise(t, 2.3, 1.9) * 0.11;
    az = 9.81 + shock + noise(t, 2.9, 0.4) * 0.12;
    gx = 0.82 * Math.sin(dt * 0.75) + noise(t, 2.1, 0.6) * 0.22;
    gy = -0.92 * Math.cos(dt * 0.68) + noise(t, 1.9, 1.7) * 0.2;
    gz = 0.22 + noise(t, 1.5, 2.6) * 0.1;
  } else {
    // Landed on ground
    const dt = t - 94;
    droneAlt = Math.max(0, 22 * (1 - smoothstep(0, 14, dt)));
    droneVel = dt < 14 ? -1.55 * Math.sin((dt / 14) * Math.PI) : 0;
    payloadAlt = 0;
    payloadVel = 0;
    // Brief landing shock transient
    const touchShock = Math.exp(-Math.pow((dt - 0.35) / 0.25, 2)) * 7.2;
    ax = noise(t, 1.8, 0.1) * (dt < 1.5 ? 0.35 : 0.03);
    ay = noise(t, 1.6, 1.2) * (dt < 1.5 ? 0.32 : 0.03);
    az = 9.81 + touchShock + noise(t, 2.1, 0.5) * 0.04;
    gx = noise(t, 1.5, 0.3) * (dt < 1.5 ? 0.45 : 0.03);
    gy = noise(t, 1.4, 1.5) * (dt < 1.5 ? 0.42 : 0.03);
    gz = noise(t, 1.2, 2.3) * (dt < 1.5 ? 0.25 : 0.02);
  }

  // Primary monitored telemetry altitude & velocity follow the active payload canister
  const altitudeM = Number(payloadAlt.toFixed(2));
  const verticalVelocityMps = Number(payloadVel.toFixed(2));

  // --- Environmental readings (consistent with altitude) ---
  const baseTempC = 29.6;
  const temperatureC = Number(
    (baseTempC - altitudeM * 0.0065 + noise(t, 0.35, 1.2) * 0.14).toFixed(2)
  );
  const basePressureHpa = 1011.6;
  const pressureHpa = Number(
    (basePressureHpa * Math.exp(-altitudeM / 8434) + noise(t, 0.5, 2.4) * 0.08).toFixed(2)
  );

  // --- Battery & power ---
  let batteryPercent = 100 - (t / 120) * 23.5;
  if (faults.lowBattery) batteryPercent = Math.min(batteryPercent, 17.4);
  batteryPercent = Number(clamp(batteryPercent, 4, 100).toFixed(1));
  const batteryVoltageV = Number((19.8 + (batteryPercent / 100) * 5.4).toFixed(2));
  const currentDrawA = Number(
    (
      (t < 4 ? 1.8 : t < 34 ? 22.4 : t < 42 ? 16.5 : t < 94 ? 9.8 : 1.4) +
      noise(t, 1.4, 0.9) * 0.65
    ).toFixed(2)
  );

  // --- Simulated GPS coordinates (with gentle wind drift after release) ---
  // Drone drifts NE during climb, holds over drop zone, then gently returns near pad
  const climbProgress = smoothstep(4, 34, t);
  const rtbProgress = smoothstep(68, 108, t);
  const droneLat =
    padLat + climbProgress * 0.00145 - rtbProgress * 0.00128 + noise(t, 0.25, 0.1) * 0.000018;
  const droneLon =
    padLon + climbProgress * 0.00168 - rtbProgress * 0.00145 + noise(t, 0.22, 1.3) * 0.000018;

  // Payload follows drone until release at t=42, then drifts SE slightly under parachutes
  let payloadLat = droneLat;
  let payloadLon = droneLon;
  if (t >= 42) {
    const releaseLat = padLat + 0.00145;
    const releaseLon = padLon + 0.00168;
    const descentFactor = smoothstep(42, 94, t);
    payloadLat = releaseLat - descentFactor * 0.00092 + Math.sin(t * 0.4) * (t < 94 ? 0.000025 : 0);
    payloadLon = releaseLon + descentFactor * 0.00074 + Math.cos(t * 0.35) * (t < 94 ? 0.000025 : 0);
  }

  // --- Payload & two-stage recovery state (read-only telemetry state) ---
  const payloadAttached = t < 42;
  const payloadReleased = t >= 42;
  const drogueDeployed = t >= 46;
  const mainDeployed = t >= 68;
  const landed = t >= 94;

  // --- Drone status ---
  let droneStatus = 'STANDBY';
  if (t >= 4 && t < 34) droneStatus = 'ASCENDING';
  else if (t >= 34 && t < 46) droneStatus = 'HOVERING';
  else if (t >= 46 && t < 108) droneStatus = 'RETURNING';
  else if (t >= 108) droneStatus = 'LANDED';

  let payloadStatus = 'ATTACHED';
  if (landed) payloadStatus = 'LANDED';
  else if (mainDeployed) payloadStatus = 'MAIN CHUTE';
  else if (drogueDeployed) payloadStatus = 'DROGUE CHUTE';
  else if (payloadReleased) payloadStatus = 'FREEFALL';

  // --- Sensor health status (dynamic with fault injection) ---
  const gpsHasFix = !faults.gpsLoss;
  const commOnline = !faults.commLoss;
  const imuOk = !faults.sensorMalfunction;

  const sensors = {
    imu: {
      name: 'IMU (6-DOF Accel/Gyro)',
      code: 'IMU-MPU6050',
      status: imuOk ? 'nominal' : 'critical',
      statusLabel: imuOk ? 'NOMINAL' : 'MALFUNCTION',
      rateHz: imuOk ? 50 : 0,
      healthPct: imuOk ? 99 : 28,
      calibration: imuOk ? 'LOCKED' : 'DRIFT ERROR',
      detail: imuOk
        ? `Roll ${(noise(t, 0.7, 0.4) * (t >= 42 && t < 94 ? 8 : 1.4)).toFixed(1)}° / Pitch ${(
            noise(t, 0.6, 1.8) * (t >= 42 && t < 94 ? 6.5 : 1.2)
          ).toFixed(1)}°`
        : 'Simulated I²C checksum error',
    },
    gps: {
      name: 'GPS Receiver',
      code: 'GNSS-M8N',
      status: gpsHasFix ? 'nominal' : 'critical',
      statusLabel: gpsHasFix ? '3D FIX' : 'NO SIGNAL',
      rateHz: gpsHasFix ? 5 : 0,
      healthPct: gpsHasFix ? 96 : 12,
      satellites: gpsHasFix ? Math.round(10 + Math.abs(noise(t, 0.15, 0.5)) * 3) : 0,
      hdop: gpsHasFix ? Number((0.92 + Math.abs(noise(t, 0.25, 0.2)) * 0.28).toFixed(2)) : 99.9,
      detail: gpsHasFix ? 'WAAS/3D Lock (Simulated)' : 'Signal unavailable (Simulated fault)',
    },
    barometer: {
      name: 'Barometric Altimeter',
      code: 'BARO-BMP280',
      status: imuOk ? 'nominal' : 'warning',
      statusLabel: imuOk ? 'NOMINAL' : 'DEGRADED',
      rateHz: imuOk ? 20 : 4,
      healthPct: imuOk ? 98 : 64,
      detail: `QNH ${basePressureHpa.toFixed(1)} hPa • Drift ±0.12 m`,
    },
    temperature: {
      name: 'Temperature Sensor',
      code: 'TEMP-DS18B20',
      status: 'nominal',
      statusLabel: 'NOMINAL',
      rateHz: 2,
      healthPct: 99,
      enclosureC: Number((temperatureC + 3.4 + (t / 120) * 1.6).toFixed(1)),
      detail: `Ambient ${temperatureC.toFixed(1)} °C • Internal bay OK`,
    },
    battery: {
      name: 'Battery Management',
      code: 'BMS-6S-LIPO',
      status: batteryPercent <= 20 ? 'critical' : batteryPercent <= 35 ? 'warning' : 'nominal',
      statusLabel: batteryPercent <= 20 ? 'LOW BATT' : batteryPercent <= 35 ? 'CAUTION' : 'NOMINAL',
      rateHz: 5,
      healthPct: Math.round(batteryPercent),
      voltageV: batteryVoltageV,
      currentA: currentDrawA,
      detail: `${batteryVoltageV.toFixed(2)} V • ${currentDrawA.toFixed(1)} A load`,
    },
    telemetryLink: {
      name: 'Telemetry RF Link',
      code: 'RF-433/WS',
      status: commOnline ? 'nominal' : 'critical',
      statusLabel: commOnline ? 'LINK OK' : 'LOST',
      rateHz: commOnline ? 10 : 0,
      rssiDbm: commOnline ? Math.round(-62 - altitudeM * 0.14 + noise(t, 0.9, 0.3) * 3) : -120,
      packetLossPct: commOnline ? Number((0.2 + altitudeM * 0.004).toFixed(1)) : 100,
      latencyMs: commOnline ? Math.round(18 + noise(t, 1.3, 0.7) * 5) : 0,
      detail: commOnline ? 'Simulated duplex stream active' : 'Carrier lost (Simulated fault)',
    },
  };

  // --- Progress percentage (0 -> 100 across flight recovery) ---
  const missionProgressPct = Number(clamp((t / 94) * 100, 0, 100).toFixed(1));

  return {
    simulated: true,
    timestampSec: Number(t.toFixed(1)),
    missionId: MISSION_META.missionId,
    stageId: stage.id,
    stageOrder: stage.order,
    stageLabel: stage.label,
    missionStatus: faults.commLoss
      ? 'COMM LOST'
      : faults.sensorMalfunction
      ? 'DEGRADED — ALERT'
      : stage.missionStatus,
    missionProgressPct,
    altitudeM,
    droneAltitudeM: Number(droneAlt.toFixed(2)),
    verticalVelocityMps,
    droneVelocityMps: Number(droneVel.toFixed(2)),
    accelX: Number((imuOk ? ax : ax + 18.4).toFixed(2)),
    accelY: Number((imuOk ? ay : ay - 14.2).toFixed(2)),
    accelZ: Number((imuOk ? az : az + noise(t, 11, 0.4) * 9.5).toFixed(2)),
    gyroX: Number((imuOk ? gx : gx + noise(t, 9.2, 0.3) * 14.5).toFixed(2)),
    gyroY: Number((imuOk ? gy : gy - noise(t, 8.7, 1.6) * 12.8).toFixed(2)),
    gyroZ: Number((imuOk ? gz : gz + noise(t, 10.4, 2.1) * 9.2).toFixed(2)),
    temperatureC,
    pressureHpa,
    batteryPercent,
    batteryVoltageV,
    currentDrawA,
    headingDeg: Number(((42 + t * 0.8) % 360).toFixed(0)),
    groundSpeedMps: Number(
      (t < 4 || landed ? 0 : t < 34 ? 1.45 : t < 42 ? 0.25 : 0.85 + Math.abs(noise(t, 0.8, 0.2)) * 0.45).toFixed(2)
    ),
    droneGps: gpsHasFix
      ? { lat: Number(droneLat.toFixed(6)), lon: Number(droneLon.toFixed(6)) }
      : { lat: null, lon: null },
    payloadGps: gpsHasFix
      ? { lat: Number(payloadLat.toFixed(6)), lon: Number(payloadLon.toFixed(6)) }
      : { lat: null, lon: null },
    droneStatus,
    payloadStatus,
    recovery: {
      payloadAttached,
      payloadReleased,
      drogueDeployed,
      mainDeployed,
      landed,
      descentVelocityMps: payloadReleased && !landed ? Math.abs(verticalVelocityMps) : 0,
      parachute1Status: drogueDeployed ? (landed ? 'DEPLOYED (GROUND)' : 'DEPLOYED') : 'STOWED',
      parachute2Status: mainDeployed ? (landed ? 'DEPLOYED (GROUND)' : 'DEPLOYED') : 'STOWED',
      attachmentStatus: payloadAttached ? 'LOCKED' : 'DETACHED',
      releaseStatus: payloadReleased ? 'RELEASED' : 'STANDBY',
      landingStatus: landed ? 'TOUCHDOWN CONFIRMED' : payloadReleased ? 'DESCENDING' : 'AIRBORNE / PAD',
    },
    sensors,
    linkOnline: commOnline,
  };
}

/**
 * Sample alerts used to populate Mission Control Alert Panel & demonstrate severities.
 */
export const ALERT_CATALOG = {
  lowBattery: {
    id: 'low-battery',
    title: 'Low Battery Warning',
    message: 'Simulated pack level dropped below 20% safety threshold (17.4% remaining).',
    severity: 'warning',
    category: 'POWER',
  },
  gpsLoss: {
    id: 'gps-loss',
    title: 'GPS Signal Unavailable',
    message: 'Simulated GNSS receiver reports 0 satellites / NO FIX condition.',
    severity: 'critical',
    category: 'NAVIGATION',
  },
  commLoss: {
    id: 'comm-loss',
    title: 'Communication Link Lost',
    message: 'Simulated telemetry RF carrier interrupted. Waiting for heartbeat recovery.',
    severity: 'critical',
    category: 'COMMS',
  },
  sensorMalfunction: {
    id: 'sensor-malfunction',
    title: 'Sensor Malfunction (IMU)',
    message: 'Simulated IMU acceleration spikes / I²C checksum error detected.',
    severity: 'critical',
    category: 'SENSOR',
  },
  payloadReleased: {
    id: 'payload-released',
    title: 'Payload Released',
    message: 'Simulated canister separation confirmed at ~120 m target altitude.',
    severity: 'info',
    category: 'RECOVERY',
  },
  drogueDeployed: {
    id: 'drogue-deployed',
    title: 'First Parachute Deployed',
    message: 'Simulated Stage-1 drogue canopy deployment event recorded.',
    severity: 'info',
    category: 'RECOVERY',
  },
  mainDeployed: {
    id: 'main-deployed',
    title: 'Second Parachute Deployed',
    message: 'Simulated Stage-2 main canopy inflation event recorded.',
    severity: 'info',
    category: 'RECOVERY',
  },
  landingDetected: {
    id: 'landing-detected',
    title: 'Landing Detected',
    message: 'Simulated touchdown event confirmed. Recovery velocity 0.00 m/s.',
    severity: 'nominal',
    category: 'RECOVERY',
  },
};

export const STAGE_LOG_MESSAGES = {
  PRE_FLIGHT: {
    severity: 'info',
    category: 'SYSTEM',
    event: 'Mission Initialized',
    detail: 'AIRLIFT-001 standby initialized using simulated telemetry engine (Phase 1).',
  },
  TAKEOFF: {
    severity: 'nominal',
    category: 'FLIGHT',
    event: 'Drone Takeoff Detected',
    detail: 'Simulated carrier drone liftoff confirmed. Ascending toward 120 m target.',
  },
  TARGET_REACHED: {
    severity: 'nominal',
    category: 'FLIGHT',
    event: 'Target Altitude Reached',
    detail: 'Simulated 120.0 m release altitude achieved and stabilized.',
  },
  PAYLOAD_RELEASED: {
    severity: 'warning',
    category: 'RECOVERY',
    event: 'Payload Release Detected',
    detail: 'Simulated canister detachment event registered (monitoring only).',
  },
  DROGUE_DEPLOYED: {
    severity: 'info',
    category: 'RECOVERY',
    event: 'First Parachute Deployed',
    detail: 'Simulated Stage-1 drogue canopy deployed; descent rate stabilizing.',
  },
  MAIN_DEPLOYED: {
    severity: 'info',
    category: 'RECOVERY',
    event: 'Second Parachute Deployed',
    detail: 'Simulated Stage-2 main canopy deployed; reducing terminal descent velocity.',
  },
  LANDED: {
    severity: 'nominal',
    category: 'RECOVERY',
    event: 'Landing Detected',
    detail: 'Simulated ground touchdown confirmed. Canister stationary at Range Alpha.',
  },
};
