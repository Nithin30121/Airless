import React, { useMemo } from 'react';
import {
  altitudeUnit,
  convertAltitude,
  convertTemp,
  convertVelocity,
  tempUnit,
  velocityUnit,
} from '../utils/formatters.js';
import TelemetryChart from '../components/TelemetryChart.jsx';

export default function Graphs({ history, unitSystem, showGrid }) {
  const chartData = useMemo(
    () =>
      history.map((h) => ({
        timestampSec: h.timestampSec,
        altitude: Number(convertAltitude(h.altitudeM, unitSystem).toFixed(2)),
        droneAltitude: Number(convertAltitude(h.droneAltitudeM, unitSystem).toFixed(2)),
        velocity: Number(convertVelocity(h.verticalVelocityMps, unitSystem).toFixed(2)),
        pressure: Number(h.pressureHpa.toFixed(2)),
        temperature: Number(convertTemp(h.temperatureC, unitSystem).toFixed(2)),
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
  const velU = velocityUnit(unitSystem);
  const tmpU = tempUnit(unitSystem);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <TelemetryChart
        title="Altitude vs Time"
        subtitle={`Payload & carrier altitude (${altU})`}
        data={chartData}
        yUnit={altU}
        yDomain={[0, Math.round(convertAltitude(135, unitSystem))]}
        height={290}
        showGrid={showGrid}
        referenceLines={[
          {
            y: convertAltitude(120, unitSystem),
            color: '#22D3EE',
            label: 'TARGET',
            position: 'insideTopRight',
          },
        ]}
        series={[
          {
            key: 'droneAltitude',
            name: 'Drone Alt',
            color: '#38BDF8',
            dashed: true,
            fill: false,
            strokeWidth: 1.8,
          },
          {
            key: 'altitude',
            name: 'Payload Alt',
            color: '#10B981',
            strokeWidth: 2.3,
          },
        ]}
      />

      <TelemetryChart
        title="Velocity vs Time"
        subtitle={`Vertical velocity (${velU})`}
        data={chartData}
        yUnit={velU}
        height={290}
        showGrid={showGrid}
        referenceLines={[
          { y: 0, color: '#64748B', label: '0', position: 'insideBottomLeft' },
        ]}
        series={[
          {
            key: 'velocity',
            name: 'Vertical Velocity',
            color: '#22D3EE',
            strokeWidth: 2.2,
          },
        ]}
      />

      <TelemetryChart
        title="Acceleration vs Time (Ax, Ay, Az)"
        subtitle="3-axis linear acceleration (m/s²)"
        data={chartData}
        type="line"
        yUnit="m/s²"
        height={290}
        showGrid={showGrid}
        referenceLines={[
          { y: 9.81, color: '#10B981', label: '1g (9.81)', position: 'insideTopRight' },
        ]}
        series={[
          { key: 'accelX', name: 'Ax', color: '#22D3EE', strokeWidth: 1.9 },
          { key: 'accelY', name: 'Ay', color: '#A78BFA', strokeWidth: 1.9 },
          { key: 'accelZ', name: 'Az', color: '#10B981', strokeWidth: 2.2 },
        ]}
      />

      <TelemetryChart
        title="Gyroscope vs Time (Gx, Gy, Gz)"
        subtitle="3-axis angular rate (°/s)"
        data={chartData}
        type="line"
        yUnit="°/s"
        height={290}
        showGrid={showGrid}
        referenceLines={[
          { y: 0, color: '#64748B', label: '0', position: 'insideBottomLeft' },
        ]}
        series={[
          { key: 'gyroX', name: 'Gx', color: '#38BDF8', strokeWidth: 1.9 },
          { key: 'gyroY', name: 'Gy', color: '#F59E0B', strokeWidth: 1.9 },
          { key: 'gyroZ', name: 'Gz', color: '#F472B6', strokeWidth: 1.9 },
        ]}
      />

      <TelemetryChart
        title="Pressure vs Time"
        subtitle="Atmospheric pressure (hPa)"
        data={chartData}
        type="line"
        yUnit="hPa"
        height={290}
        showGrid={showGrid}
        series={[
          { key: 'pressure', name: 'Pressure', color: '#A78BFA', strokeWidth: 2.2 },
        ]}
      />

      <TelemetryChart
        title="Temperature vs Time"
        subtitle={`Ambient temperature (${tmpU})`}
        data={chartData}
        type="line"
        yUnit={tmpU}
        height={290}
        showGrid={showGrid}
        series={[
          { key: 'temperature', name: 'Temperature', color: '#F59E0B', strokeWidth: 2.2 },
        ]}
      />
    </div>
  );
}
