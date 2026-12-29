import React from 'react';
import {
  BatteryCharging,
  Compass,
  Cpu,
  Gauge,
  Radio,
  Satellite,
  Thermometer,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge.jsx';
import TelemetryChart from '../components/TelemetryChart.jsx';

export default function Sensors({ frame, history, showGrid }) {
  const { sensors } = frame;

  const cards = [
    {
      id: 'imu',
      icon: Compass,
      sensor: sensors.imu,
      metrics: [
        { k: 'Sample Rate', v: `${sensors.imu.rateHz} Hz` },
        { k: 'Calibration', v: sensors.imu.calibration },
        { k: 'Accel Z', v: `${frame.accelZ.toFixed(2)} m/s²` },
      ],
    },
    {
      id: 'gps',
      icon: Satellite,
      sensor: sensors.gps,
      metrics: [
        { k: 'Satellites', v: `${sensors.gps.satellites}` },
        { k: 'HDOP', v: `${sensors.gps.hdop}` },
        { k: 'Fix Rate', v: `${sensors.gps.rateHz} Hz` },
      ],
    },
    {
      id: 'barometer',
      icon: Gauge,
      sensor: sensors.barometer,
      metrics: [
        { k: 'Pressure', v: `${frame.pressureHpa.toFixed(2)} hPa` },
        { k: 'Baro Alt', v: `${frame.altitudeM.toFixed(1)} m` },
        { k: 'Rate', v: `${sensors.barometer.rateHz} Hz` },
      ],
    },
    {
      id: 'temperature',
      icon: Thermometer,
      sensor: sensors.temperature,
      metrics: [
        { k: 'Ambient', v: `${frame.temperatureC.toFixed(2)} °C` },
        { k: 'Bay Temp', v: `${sensors.temperature.enclosureC} °C` },
        { k: 'Rate', v: `${sensors.temperature.rateHz} Hz` },
      ],
    },
    {
      id: 'battery',
      icon: BatteryCharging,
      sensor: sensors.battery,
      metrics: [
        { k: 'Charge', v: `${frame.batteryPercent.toFixed(1)} %` },
        { k: 'Pack Voltage', v: `${frame.batteryVoltageV.toFixed(2)} V` },
        { k: 'Current Draw', v: `${frame.currentDrawA.toFixed(2)} A` },
      ],
    },
    {
      id: 'link',
      icon: Radio,
      sensor: sensors.telemetryLink,
      metrics: [
        { k: 'RSSI', v: `${sensors.telemetryLink.rssiDbm} dBm` },
        { k: 'Packet Loss', v: `${sensors.telemetryLink.packetLossPct}%` },
        { k: 'Latency', v: `${sensors.telemetryLink.latencyMs} ms` },
      ],
    },
  ];

  const nominalCount = cards.filter((c) => c.sensor.status === 'nominal').length;
  const warningCount = cards.filter((c) => c.sensor.status === 'warning').length;
  const criticalCount = cards.filter((c) => c.sensor.status === 'critical').length;

  const powerHistory = history.map((h) => ({
    timestampSec: h.timestampSec,
    battery: h.batteryPercent,
    voltage: h.batteryVoltageV,
    pressure: h.pressureHpa,
    temp: h.temperatureC,
  }));

  return (
    <div className="space-y-5">
      {/* Top Health Summary Strip */}
      <section className="panel grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 sm:p-5">
        <div className="rounded-lg border border-line/70 bg-card/80 p-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
            Subsystems
          </div>
          <div className="mt-1 flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-400" />
            <span className="telemetry-num text-xl font-bold text-slate-100">{cards.length}</span>
          </div>
        </div>
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-300/80">
            Nominal
          </div>
          <div className="telemetry-num mt-1 text-xl font-bold text-emerald-300">
            {nominalCount}
          </div>
        </div>
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-amber-300/80">
            Warnings
          </div>
          <div className="telemetry-num mt-1 text-xl font-bold text-amber-300">
            {warningCount}
          </div>
        </div>
        <div className="rounded-lg border border-red-500/35 bg-red-500/10 p-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-red-300/80">
            Critical
          </div>
          <div className="telemetry-num mt-1 text-xl font-bold text-red-300">
            {criticalCount}
          </div>
        </div>
      </section>

      {/* Sensor Cards Grid */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ id, icon: Icon, sensor, metrics }) => {
          const borderClass =
            sensor.status === 'critical'
              ? 'border-red-500/45 shadow-glow-red'
              : sensor.status === 'warning'
              ? 'border-amber-500/40'
              : 'border-line/80';

          const barColor =
            sensor.status === 'critical'
              ? 'bg-red-500'
              : sensor.status === 'warning'
              ? 'bg-amber-400'
              : 'bg-emerald-400';

          const health = typeof sensor.healthPct === 'number' ? sensor.healthPct : frame.linkOnline ? 97 : 0;

          return (
            <div key={id} className={`panel flex flex-col p-4 sm:p-5 ${borderClass}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border ${
                      sensor.status === 'critical'
                        ? 'border-red-500/45 bg-red-500/15 text-red-300'
                        : sensor.status === 'warning'
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                        : 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">{sensor.name}</h3>
                    <div className="font-mono text-[10px] tracking-[0.12em] text-slate-500">
                      {sensor.code} • SIM
                    </div>
                  </div>
                </div>
                <StatusBadge
                  label={sensor.statusLabel}
                  variant={sensor.status}
                  pulse={sensor.status === 'critical'}
                  size="xs"
                />
              </div>

              {/* Health bar */}
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="font-mono text-slate-400">Health Index</span>
                  <span className="telemetry-num font-semibold text-slate-200">{health}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${Math.max(0, Math.min(100, health))}%` }}
                  />
                </div>
              </div>

              {/* Sub-metrics */}
              <div className="mt-4 grid grid-cols-3 gap-2">
                {metrics.map((m) => (
                  <div
                    key={m.k}
                    className="rounded-md border border-line/70 bg-card/85 px-2.5 py-2 text-center"
                  >
                    <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500">
                      {m.k}
                    </div>
                    <div className="telemetry-num mt-0.5 text-xs font-semibold text-slate-100">
                      {m.v}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 border-t border-line/60 pt-2.5 text-[11px] text-slate-400">
                {sensor.detail}
              </div>
            </div>
          );
        })}
      </section>

      {/* Diagnostic Trends */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <TelemetryChart
          title="Battery Discharge Curve"
          subtitle="Simulated 6S LiPo remaining capacity (%) over mission timeline"
          data={powerHistory}
          yUnit="%"
          yDomain={[0, 100]}
          height={250}
          showGrid={showGrid}
          referenceLines={[
            { y: 20, color: '#EF4444', label: 'LOW 20%', position: 'insideTopRight' },
          ]}
          series={[
            {
              key: 'battery',
              name: 'Battery %',
              color: '#10B981',
              strokeWidth: 2.2,
            },
          ]}
        />

        <TelemetryChart
          title="Atmospheric Pressure Trend"
          subtitle="Simulated BMP280 pressure response correlated with payload altitude"
          data={powerHistory}
          yUnit="hPa"
          yDomain={['auto', 'auto']}
          height={250}
          showGrid={showGrid}
          series={[
            {
              key: 'pressure',
              name: 'Pressure',
              color: '#A78BFA',
              strokeWidth: 2.2,
            },
          ]}
        />
      </section>

      <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/5 px-4 py-3 text-xs text-slate-300">
        <span className="font-mono font-semibold text-cyan-300">TIP:</span> Open{' '}
        <span className="font-semibold text-slate-100">Settings → Fault Injection</span> to simulate
        a Low Battery, GPS Signal Loss, Communication Lost, or IMU Malfunction event and observe
        how sensor health cards, alerts, and mission logs respond live.
      </div>
    </div>
  );
}
