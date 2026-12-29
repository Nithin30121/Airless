import React from 'react';
import {
  Activity,
  Compass,
  Move3d,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  altitudeUnit,
  convertAltitude,
  convertTemp,
  tempUnit,
} from '../utils/formatters.js';
import LiveTelemetryTable from '../components/LiveTelemetryTable.jsx';
import MetricCard from '../components/MetricCard.jsx';

function formatSafe(value, decimals = 2) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '—';
  }
  return Number(value).toFixed(decimals);
}

export default function Telemetry({
  frame,
  telemetryRecords = [],
  dataSourceMode = 'demo',
  unitSystem,
}) {
  const altU = altitudeUnit(unitSystem);
  const tmpU = tempUnit(unitSystem);

  return (
    <div className="space-y-5">
      {/* Live Telemetry Table (all required columns, scrollable back to packet #1) */}
      <LiveTelemetryTable
        records={telemetryRecords}
        unitSystem={unitSystem}
        dataSourceMode={dataSourceMode}
      />

      {/* Current Environmental & Motion Snapshot */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard
          label="Altitude"
          value={
            frame.altitudeM !== null && frame.altitudeM !== undefined
              ? convertAltitude(frame.altitudeM, unitSystem).toFixed(1)
              : '—'
          }
          unit={altU}
          icon={Activity}
          accent="red"
        />
        <MetricCard
          label="Pressure"
          value={formatSafe(frame.pressureHpa, 1)}
          unit="hPa"
          icon={Wind}
          accent="cyan"
        />
        <MetricCard
          label="Temperature"
          value={
            frame.temperatureC !== null && frame.temperatureC !== undefined
              ? convertTemp(frame.temperatureC, unitSystem).toFixed(2)
              : '—'
          }
          unit={tmpU}
          icon={Thermometer}
          accent="warning"
        />
        <MetricCard
          label="Accel (X / Y / Z)"
          value={formatSafe(frame.accelZ, 2)}
          unit="m/s²"
          icon={Move3d}
          accent="blue"
          subtitle={`X ${formatSafe(frame.accelX, 2)} • Y ${formatSafe(frame.accelY, 2)}`}
        />
        <MetricCard
          label="Gyro (X / Y / Z)"
          value={formatSafe(frame.gyroX, 2)}
          unit="°/s"
          icon={Compass}
          accent="nominal"
          subtitle={`Y ${formatSafe(frame.gyroY, 2)} • Z ${formatSafe(frame.gyroZ, 2)}`}
        />
      </section>
    </div>
  );
}
