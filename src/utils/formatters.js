export function formatMissionTime(seconds) {
  const safe = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe % 1) * 10);
  return `T+${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function formatClockTimestamp(baseEpochMs, elapsedSeconds) {
  const d = new Date(baseEpochMs + elapsedSeconds * 1000);
  return d.toISOString().substring(11, 23);
}

export function formatGpsTime(baseEpochMs, elapsedSeconds) {
  const d = new Date(baseEpochMs + Math.floor(elapsedSeconds) * 1000);
  return d.toISOString().substring(11, 19);
}

export function formatCoord(val, posDir, negDir) {
  if (val === null || val === undefined || Number.isNaN(val)) return 'NO FIX';
  const dir = val >= 0 ? posDir : negDir;
  return `${Math.abs(val).toFixed(6)}° ${dir}`;
}

export function convertAltitude(meters, unitSystem) {
  if (unitSystem === 'imperial') return meters * 3.28084;
  return meters;
}

export function altitudeUnit(unitSystem) {
  return unitSystem === 'imperial' ? 'ft' : 'm';
}

export function convertVelocity(mps, unitSystem) {
  if (unitSystem === 'imperial') return mps * 3.28084;
  return mps;
}

export function velocityUnit(unitSystem) {
  return unitSystem === 'imperial' ? 'ft/s' : 'm/s';
}

export function convertTemp(celsius, unitSystem) {
  if (unitSystem === 'imperial') return (celsius * 9) / 5 + 32;
  return celsius;
}

export function tempUnit(unitSystem) {
  return unitSystem === 'imperial' ? '°F' : '°C';
}

export function haversineDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function bearingDegrees(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const toDeg = (rad) => (rad * 180) / Math.PI;
  const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function downloadTextFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
