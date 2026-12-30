/**
 * Orientation math utilities for CanSat Gyroscope Orientation visualizer.
 * Convention: ZYX intrinsic Euler angles (Yaw Z -> Pitch Y -> Roll X).
 */

export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function wrap180(deg) {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  return Object.is(a, -0) ? 0 : a;
}

export function wrap360(deg) {
  return ((deg % 360) + 360) % 360;
}

/**
 * Converts intrinsic ZYX Euler angles (degrees) to unit quaternion { w, x, y, z }.
 */
export function eulerDegToQuaternion(rollDeg, pitchDeg, yawDeg) {
  const hr = (rollDeg * DEG2RAD) / 2;
  const hp = (pitchDeg * DEG2RAD) / 2;
  const hy = (yawDeg * DEG2RAD) / 2;

  const cr = Math.cos(hr);
  const sr = Math.sin(hr);
  const cp = Math.cos(hp);
  const sp = Math.sin(hp);
  const cy = Math.cos(hy);
  const sy = Math.sin(hy);

  return normalizeQuaternion({
    w: cr * cp * cy + sr * sp * sy,
    x: sr * cp * cy - cr * sp * sy,
    y: cr * sp * cy + sr * cp * sy,
    z: cr * cp * sy - sr * sp * cy,
  });
}

export function normalizeQuaternion(q) {
  const len = Math.hypot(q.w, q.x, q.y, q.z) || 1;
  return {
    w: q.w / len,
    x: q.x / len,
    y: q.y / len,
    z: q.z / len,
  };
}

export function quaternionMultiply(a, b) {
  return {
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.z,
  };
}

/**
 * Converts unit quaternion to intrinsic ZYX Euler angles (degrees).
 */
export function quaternionToEulerDeg(q) {
  const n = normalizeQuaternion(q);
  const { w, x, y, z } = n;

  // Roll (X)
  const sinrCosp = 2 * (w * x + y * z);
  const cosrCosp = 1 - 2 * (x * x + y * y);
  const roll = Math.atan2(sinrCosp, cosrCosp) * RAD2DEG;

  // Pitch (Y)
  const sinp = 2 * (w * y - z * x);
  const pitch =
    Math.abs(sinp) >= 1
      ? Math.sign(sinp) * 90
      : Math.asin(sinp) * RAD2DEG;

  // Yaw (Z)
  const sinyCosp = 2 * (w * z + x * y);
  const cosyCosp = 1 - 2 * (y * y + z * z);
  const yaw = Math.atan2(sinyCosp, cosyCosp) * RAD2DEG;

  return {
    roll: wrap180(roll),
    pitch: clamp(pitch, -89, 89),
    yaw: wrap180(yaw),
  };
}

/**
 * Rotates a 3D vector v = {x, y, z} by unit quaternion q.
 */
export function rotateVecByQuat(v, q) {
  const n = normalizeQuaternion(q);
  const ix = n.w * v.x + n.y * v.z - n.z * v.y;
  const iy = n.w * v.y + n.z * v.x - n.x * v.z;
  const iz = n.w * v.z + n.x * v.y - n.y * v.x;
  const iw = -n.x * v.x - n.y * v.y - n.z * v.z;

  return {
    x: ix * n.w + iw * -n.x + iy * -n.z - iz * -n.y,
    y: iy * n.w + iw * -n.y + iz * -n.x - ix * -n.z,
    z: iz * n.w + iw * -n.z + ix * -n.y - iy * -n.x,
  };
}

/**
 * Computes total tilt angle (degrees) between body +Z up vector and world +Z up vector.
 */
export function computeTotalTiltDeg(q) {
  const up = rotateVecByQuat({ x: 0, y: 0, z: 1 }, q);
  return Math.acos(clamp(up.z, -1, 1)) * RAD2DEG;
}

/**
 * Integrates angular velocity (deg/s) into unit quaternion over dt seconds.
 */
export function integrateGyroStep(q, gxDegS, gyDegS, gzDegS, dtSec) {
  const wx = gxDegS * DEG2RAD;
  const wy = gyDegS * DEG2RAD;
  const wz = gzDegS * DEG2RAD;
  const omega = Math.hypot(wx, wy, wz);
  if (omega < 1e-6 || dtSec <= 0) return q;

  const halfAngle = 0.5 * omega * dtSec;
  const s = Math.sin(halfAngle) / omega;
  const dq = {
    w: Math.cos(halfAngle),
    x: wx * s,
    y: wy * s,
    z: wz * s,
  };
  return normalizeQuaternion(quaternionMultiply(q, dq));
}

/**
 * Parses orientation CSV supporting:
 *   - Euler format: timestamp,roll,pitch,yaw (optional gx,gy,gz)
 *   - Gyro rate format: t,gx,gy,gz (integrates rates over dt via quaternion)
 */
export function parseOrientationCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      ok: false,
      error: 'CSV must contain a header row and at least one data row.',
      frames: [],
      mode: null,
    };
  }

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const idx = (names) => headers.findIndex((h) => names.includes(h));

  const tIdx = idx(['timestamp', 'time', 't', 'sec', 'seconds', 'time_s']);
  const rollIdx = idx(['roll', 'roll_deg', 'x_deg']);
  const pitchIdx = idx(['pitch', 'pitch_deg', 'y_deg']);
  const yawIdx = idx(['yaw', 'yaw_deg', 'z_deg', 'heading']);
  const gxIdx = idx(['gx', 'gyro_x', 'gyrox', 'wx']);
  const gyIdx = idx(['gy', 'gyro_y', 'gyroy', 'wy']);
  const gzIdx = idx(['gz', 'gyro_z', 'gyroz', 'wz']);

  const hasEuler = rollIdx !== -1 && pitchIdx !== -1 && yawIdx !== -1;
  const hasGyro = gxIdx !== -1 && gyIdx !== -1 && gzIdx !== -1;

  if (!hasEuler && !hasGyro) {
    return {
      ok: false,
      error:
        'Unrecognized CSV columns. Expected either (timestamp,roll,pitch,yaw) or (t,gx,gy,gz).',
      frames: [],
      mode: null,
    };
  }

  const parseTimestamp = (raw, fallbackSec) => {
    if (!raw) return { label: `${fallbackSec.toFixed(1)}s`, sec: fallbackSec };
    const asNum = Number(raw);
    if (Number.isFinite(asNum)) {
      return { label: `${asNum.toFixed(2)}s`, sec: asNum };
    }
    const hms = raw.split(':').map(Number);
    if (hms.length === 3 && hms.every(Number.isFinite)) {
      const sec = hms[0] * 3600 + hms[1] * 60 + hms[2];
      return { label: raw, sec };
    }
    return { label: raw, sec: fallbackSec };
  };

  const frames = [];
  let quat = { w: 1, x: 0, y: 0, z: 0 };
  let prevSec = null;

  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i].split(',').map((c) => c.trim());
    const fallbackSec = (i - 1) * 0.5;
    const ts = parseTimestamp(tIdx !== -1 ? cols[tIdx] : '', fallbackSec);
    const dt = prevSec !== null ? clamp(ts.sec - prevSec, 0.001, 5) : 0.1;
    prevSec = ts.sec;

    if (hasEuler) {
      const roll = Number(cols[rollIdx]);
      const pitch = Number(cols[pitchIdx]);
      const yaw = Number(cols[yawIdx]);
      if (![roll, pitch, yaw].every(Number.isFinite)) continue;

      const gx = hasGyro && Number.isFinite(Number(cols[gxIdx])) ? Number(cols[gxIdx]) : 0;
      const gy = hasGyro && Number.isFinite(Number(cols[gyIdx])) ? Number(cols[gyIdx]) : 0;
      const gz = hasGyro && Number.isFinite(Number(cols[gzIdx])) ? Number(cols[gzIdx]) : 0;

      frames.push({
        timestamp: ts.label,
        timeSec: ts.sec,
        roll: wrap180(roll),
        pitch: clamp(pitch, -89, 89),
        yaw: wrap180(yaw),
        gx,
        gy,
        gz,
      });
    } else {
      const gx = Number(cols[gxIdx]);
      const gy = Number(cols[gyIdx]);
      const gz = Number(cols[gzIdx]);
      if (![gx, gy, gz].every(Number.isFinite)) continue;

      quat = integrateGyroStep(quat, gx, gy, gz, dt);
      const euler = quaternionToEulerDeg(quat);
      frames.push({
        timestamp: ts.label,
        timeSec: ts.sec,
        roll: euler.roll,
        pitch: euler.pitch,
        yaw: euler.yaw,
        gx,
        gy,
        gz,
      });
    }
  }

  if (frames.length === 0) {
    return {
      ok: false,
      error: 'No valid numeric telemetry rows could be parsed from the CSV.',
      frames: [],
      mode: null,
    };
  }

  return {
    ok: true,
    error: '',
    frames,
    mode: hasEuler ? 'euler' : 'gyro-integrated',
  };
}

export function getOrientationStatus(tiltDeg, gx, gy, gz) {
  const spinMag = Math.hypot(gx, gy, gz);
  if (tiltDeg > 45 || spinMag > 160) {
    return {
      label: 'Tumbling / High Spin',
      tone: 'critical',
      badgeClass: 'border-red-300 bg-red-50 text-red-700',
      dotClass: 'bg-red-600',
    };
  }
  if (tiltDeg > 20 || spinMag > 60) {
    return {
      label: 'Drifting / Tilted',
      tone: 'warning',
      badgeClass: 'border-amber-300 bg-amber-50 text-amber-800',
      dotClass: 'bg-amber-600',
    };
  }
  return {
    label: 'Stable / Nominal',
    tone: 'nominal',
    badgeClass: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    dotClass: 'bg-emerald-600',
  };
}
