import React, { useMemo } from 'react';
import {
  Activity,
  Compass,
  Gauge,
  Thermometer,
  Wind,
} from 'lucide-react';
import { MISSION_META } from '../data/mockData.js';
import {
  altitudeUnit,
  convertAltitude,
  convertTemp,
  tempUnit,
} from '../utils/formatters.js';
import LiveTelemetryTable from '../components/LiveTelemetryTable.jsx';
import MetricCard from '../components/MetricCard.jsx';

export default function Telemetry({
  frame,
  history,
  telemetryRecords = [],
  unitSystem,
}) {
  const maxAlt = useMemo(() => {
    if (!history.length) return 0;
    return history.reduce((max, h) => Math.max(max, h.altitudeM), 0);
  }, [history]);

  const accelMag = Math.sqrt(
    frame.accelX ** 2 + frame.accelY ** 2 + frame.accelZ ** 2
  );

  const altU = altitudeUnit(unitSystem);
  const tmpU = tempUnit(unitSystem);

  return (
    <div className="space-y-5">
      {/* Primary Live Telemetry Log Table (recorded every 2 seconds) */}
      <LiveTelemetryTable records={telemetryRecords} unitSystem={unitSystem} />

      {/* Compact Current Snapshot Cards */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard
          label="Altitude"
          value={convertAltitude(frame.altitudeM, unitSystem).toFixed(1)}
          unit={altU}
          icon={Activity}
          accent="cyan"
          badge="BARO/SIM"
          progressPct={(frame.altitudeM / MISSION_META.targetAltitudeM) * 100}
          subtitle={`Peak: ${convertAltitude(maxAlt, unitSystem).toFixed(1)} ${altU}`}
        />
        <MetricCard
          label="Pressure"
          value={frame.pressureHpa.toFixed(1)}
          unit="hPa"
          icon={Wind}
          accent="violet"
          badge="BMP280"
          subtitle="QNH 1011.6 hPa ref"
        />
        <MetricCard
          label="Temperature"
          value={convertTemp(frame.temperatureC, unitSystem).toFixed(2)}
          unit={tmpU}
          icon={Thermometer}
          accent="warning"
          badge="DS18B20"
          subtitle="Ambient lapse profile"
        />
        <MetricCard
          label="Resultant |a|"
          value={accelMag.toFixed(2)}
          unit="m/s²"
          icon={Gauge}
          accent={frame.sensors.imu.status === 'critical' ? 'critical' : 'nominal'}
          badge="ACCEL"
          subtitle={`${(accelMag / 9.81).toFixed(2)} g load`}
        />
        <MetricCard
          label="Gyro (Gx/Gy/Gz)"
          value={frame.gyroX.toFixed(2)}
          unit="°/s"
          icon={Compass}
          accent={frame.sensors.imu.status === 'critical' ? 'critical' : 'blue'}
          badge="GYRO"
          subtitle={`Y ${frame.gyroY.toFixed(2)} • Z ${frame.gyroZ.toFixed(2)}`}
        />
      </section>
    </div>
  );
}
