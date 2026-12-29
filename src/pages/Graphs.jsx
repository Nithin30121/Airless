import React, { useMemo } from 'react';
import {
  altitudeUnit,
  convertAltitude,
  convertTemp,
  tempUnit,
} from '../utils/formatters.js';
import TelemetryChart from '../components/TelemetryChart.jsx';

export default function Graphs({
  history,
  dataSourceMode = 'demo',
  unitSystem,
  showGrid,
}) {
  const isDemo = dataSourceMode !== 'live';

  const chartData = useMemo(
    () =>
      history.map((h) => ({
        timestampSec: h.timestampSec,
        altitude:
          h.altitudeM !== null && h.altitudeM !== undefined
            ? Number(convertAltitude(h.altitudeM, unitSystem).toFixed(2))
            : null,
        temperature:
          h.temperatureC !== null && h.temperatureC !== undefined
            ? Number(convertTemp(h.temperatureC, unitSystem).toFixed(2))
            : null,
        pressure:
          h.pressureHpa !== null && h.pressureHpa !== undefined
            ? Number(Number(h.pressureHpa).toFixed(2))
            : null,
        accelX: h.accelX,
        accelY: h.accelY,
        accelZ: h.accelZ,
        gyroX: h.gyroX,
        gyroY: h.gyroY,
        gyroZ: h.gyroZ,
      })),
    [history, unitSystem]
  );

  const altU = altitudeUnit(unitSystem);
  const tmpU = tempUnit(unitSystem);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <TelemetryChart
        title="Altitude vs Time"
        data={chartData}
        type="area"
        xLabel="Time (s)"
        yUnit={altU}
        yLabel={`Altitude (${altU})`}
        height={300}
        showGrid={showGrid}
        isDemo={isDemo}
        series={[{ key: 'altitude', name: `Altitude (${altU})`, color: '#DC2626' }]}
      />

      <TelemetryChart
        title="Temperature vs Time"
        data={chartData}
        type="line"
        xLabel="Time (s)"
        yUnit={tmpU}
        yLabel={`Temp (${tmpU})`}
        height={300}
        showGrid={showGrid}
        isDemo={isDemo}
        series={[{ key: 'temperature', name: `Temperature (${tmpU})`, color: '#B45309' }]}
      />

      <TelemetryChart
        title="Pressure vs Time"
        data={chartData}
        type="line"
        xLabel="Time (s)"
        yUnit="hPa"
        yLabel="Pressure (hPa)"
        height={300}
        showGrid={showGrid}
        isDemo={isDemo}
        series={[{ key: 'pressure', name: 'Pressure (hPa)', color: '#1D4ED8' }]}
      />

      <TelemetryChart
        title="Acceleration (X, Y, Z)"
        data={chartData}
        type="line"
        xLabel="Time (s)"
        yUnit="m/s²"
        yLabel="Accel (m/s²)"
        height={300}
        showGrid={showGrid}
        isDemo={isDemo}
        referenceLines={[
          { y: 9.81, color: '#64748B', label: '1g (9.81)' },
        ]}
        series={[
          { key: 'accelX', name: 'Ax (m/s²)', color: '#DC2626', strokeWidth: 2 },
          { key: 'accelY', name: 'Ay (m/s²)', color: '#1D4ED8', strokeWidth: 2 },
          { key: 'accelZ', name: 'Az (m/s²)', color: '#15803D', strokeWidth: 2.2 },
        ]}
      />

      <div className="xl:col-span-2">
        <TelemetryChart
          title="Gyroscope (Gx, Gy, Gz)"
          data={chartData}
          type="line"
          xLabel="Time (s)"
          yUnit="°/s"
          yLabel="Rate (°/s)"
          height={300}
          showGrid={showGrid}
          isDemo={isDemo}
          referenceLines={[
            { y: 0, color: '#64748B', label: '0' },
          ]}
          series={[
            { key: 'gyroX', name: 'Gx (°/s)', color: '#DC2626', strokeWidth: 2 },
            { key: 'gyroY', name: 'Gy (°/s)', color: '#0F172A', strokeWidth: 2 },
            { key: 'gyroZ', name: 'Gz (°/s)', color: '#0369A1', strokeWidth: 2 },
          ]}
        />
      </div>
    </div>
  );
}
