import React from 'react';
import {
  Activity,
  ArrowDown,
  BatteryCharging,
  Compass,
  Gauge,
  Package,
  Plane,
  Radio,
  ShieldCheck,
} from 'lucide-react';
import { MISSION_META } from '../data/mockData.js';
import {
  altitudeUnit,
  convertAltitude,
  convertTemp,
  convertVelocity,
  formatMissionTime,
  haversineDistanceMeters,
  tempUnit,
  velocityUnit,
} from '../utils/formatters.js';
import AlertPanel from '../components/AlertPanel.jsx';
import CanisterVisualizer from '../components/CanisterVisualizer.jsx';
import MetricCard from '../components/MetricCard.jsx';
import MissionTimeline from '../components/MissionTimeline.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import TelemetryChart from '../components/TelemetryChart.jsx';

export default function Overview({
  frame,
  history,
  alerts,
  onAcknowledgeAlert,
  onClearAckAlerts,
  unitSystem,
  showGrid,
  onNavigate,
}) {
  const chartData = history.map((h) => ({
    timestampSec: h.timestampSec,
    altitude: Number(convertAltitude(h.altitudeM, unitSystem).toFixed(2)),
    droneAltitude: Number(convertAltitude(h.droneAltitudeM, unitSystem).toFixed(2)),
  }));

  const targetAltDisp = convertAltitude(MISSION_META.targetAltitudeM, unitSystem);
  const altDisp = convertAltitude(frame.altitudeM, unitSystem);
  const velDisp = convertVelocity(frame.verticalVelocityMps, unitSystem);
  const tempDisp = convertTemp(frame.temperatureC, unitSystem);

  const rangeM =
    frame.payloadGps.lat !== null
      ? haversineDistanceMeters(
          MISSION_META.launchPad.lat,
          MISSION_META.launchPad.lon,
          frame.payloadGps.lat,
          frame.payloadGps.lon
        )
      : null;

  const statusVariant =
    !frame.linkOnline || frame.sensors.imu.status === 'critical'
      ? 'critical'
      : frame.batteryPercent <= 20
      ? 'warning'
      : frame.stageId === 'LANDED'
      ? 'nominal'
      : 'info';

  const batteryAccent =
    frame.batteryPercent <= 20
      ? 'critical'
      : frame.batteryPercent <= 35
      ? 'warning'
      : 'nominal';

  const sensorSummary = [
    { key: 'imu', label: 'IMU 6-DOF', s: frame.sensors.imu },
    { key: 'gps', label: 'GPS Receiver', s: frame.sensors.gps },
    { key: 'barometer', label: 'Barometer', s: frame.sensors.barometer },
    { key: 'temperature', label: 'Temp Sensor', s: frame.sensors.temperature },
    { key: 'battery', label: 'Battery BMS', s: frame.sensors.battery },
    { key: 'telemetryLink', label: 'RF Link', s: frame.sensors.telemetryLink },
  ];

  return (
    <div className="space-y-5">
      {/* Hero Mission Status Banner */}
      <section className="panel corner-ticks overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-400">
                {MISSION_META.organization}
              </span>
              <StatusBadge
                label={frame.missionStatus}
                variant={statusVariant}
                pulse
                size="sm"
              />
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
              {MISSION_META.projectName}{' '}
              <span className="font-normal text-slate-400">/ {MISSION_META.missionId}</span>
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
              Two-stage aerial payload transportation &amp; recovery monitoring interface.
              Currently displaying <span className="font-semibold text-amber-300">simulated Phase 1 telemetry</span> — no physical hardware actuation enabled.
            </p>
          </div>

          {/* High-density status readouts */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-line/80 bg-card/85 px-3.5 py-2.5">
              <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                Elapsed Time
              </div>
              <div className="telemetry-num mt-1 text-base font-bold text-cyan-200">
                {formatMissionTime(frame.timestampSec)}
              </div>
            </div>
            <div className="rounded-lg border border-line/80 bg-card/85 px-3.5 py-2.5">
              <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                Drone Status
              </div>
              <div className="telemetry-num mt-1 text-sm font-bold text-sky-300">
                {frame.droneStatus}
              </div>
            </div>
            <div className="rounded-lg border border-line/80 bg-card/85 px-3.5 py-2.5">
              <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                Payload Status
              </div>
              <div className="telemetry-num mt-1 text-sm font-bold text-emerald-300">
                {frame.payloadStatus}
              </div>
            </div>
            <div className="rounded-lg border border-line/80 bg-card/85 px-3.5 py-2.5">
              <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                Battery Pack
              </div>
              <div
                className={`telemetry-num mt-1 text-base font-bold ${
                  frame.batteryPercent <= 20
                    ? 'text-red-400'
                    : frame.batteryPercent <= 35
                    ? 'text-amber-300'
                    : 'text-emerald-300'
                }`}
              >
                {frame.batteryPercent.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>

        {/* Mission Progress Bar + 6-Stage Horizontal Rail */}
        <div className="relative mt-6 border-t border-line/70 pt-5">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-300">
              Mission Progress — Stage {Math.max(1, frame.stageOrder)} / 6:{' '}
              <span className="text-cyan-300">{frame.stageLabel}</span>
            </span>
            <span className="telemetry-num font-semibold text-cyan-300">
              {frame.missionProgressPct.toFixed(0)}%
            </span>
          </div>
          <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-900">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-sky-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${frame.missionProgressPct}%` }}
            />
          </div>
          <MissionTimeline stageOrder={frame.stageOrder} orientation="horizontal" />
        </div>
      </section>

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Payload Altitude"
          value={altDisp.toFixed(1)}
          unit={altitudeUnit(unitSystem)}
          icon={Activity}
          accent="cyan"
          badge="SIM"
          progressPct={(frame.altitudeM / MISSION_META.targetAltitudeM) * 100}
          subtitle={`Target: ${targetAltDisp.toFixed(0)} ${altitudeUnit(unitSystem)}`}
        />
        <MetricCard
          label="Vertical Velocity"
          value={velDisp >= 0 ? `+${velDisp.toFixed(2)}` : velDisp.toFixed(2)}
          unit={velocityUnit(unitSystem)}
          icon={frame.verticalVelocityMps < -0.2 ? ArrowDown : Gauge}
          accent={frame.verticalVelocityMps < -6 ? 'warning' : 'blue'}
          badge="SIM"
          subtitle={
            frame.verticalVelocityMps > 0.2
              ? 'Climbing'
              : frame.verticalVelocityMps < -0.2
              ? 'Descending'
              : 'Stationary / Hover'
          }
        />
        <MetricCard
          label="Battery Reserve"
          value={frame.batteryPercent.toFixed(1)}
          unit="%"
          icon={BatteryCharging}
          accent={batteryAccent}
          badge="6S LiPo"
          progressPct={frame.batteryPercent}
          subtitle={`${frame.batteryVoltageV.toFixed(2)} V • ${frame.currentDrawA.toFixed(1)} A`}
        />
        <MetricCard
          label="Range from Pad"
          value={rangeM !== null ? rangeM.toFixed(1) : 'NO FIX'}
          unit={rangeM !== null ? 'm' : ''}
          icon={Compass}
          accent={rangeM !== null ? 'violet' : 'critical'}
          badge="GPS SIM"
          subtitle={`Temp ${tempDisp.toFixed(1)}${tempUnit(unitSystem)} • ${frame.pressureHpa.toFixed(1)} hPa`}
        />
      </section>

      {/* Main Split: Chart + Live Canister Visualizer */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <TelemetryChart
            title="Altitude Profile — Payload & Carrier Drone"
            subtitle="Real-time simulated ascent to 120 m target and controlled two-stage recovery"
            data={chartData}
            yUnit={altitudeUnit(unitSystem)}
            yDomain={[0, Math.round(convertAltitude(135, unitSystem))]}
            height={300}
            showGrid={showGrid}
            referenceLines={[
              {
                y: convertAltitude(120, unitSystem),
                color: '#22D3EE',
                label: `TARGET ${Math.round(targetAltDisp)}${altitudeUnit(unitSystem)}`,
                position: 'insideTopLeft',
              },
            ]}
            series={[
              {
                key: 'droneAltitude',
                name: 'Drone Altitude',
                color: '#38BDF8',
                dashed: true,
                fill: false,
                strokeWidth: 1.8,
              },
              {
                key: 'altitude',
                name: 'Payload Altitude',
                color: '#10B981',
                strokeWidth: 2.4,
              },
            ]}
          />
        </div>
        <div className="xl:col-span-4">
          <CanisterVisualizer frame={frame} unitSystem={unitSystem} />
        </div>
      </section>

      {/* Bottom Split: Subsystem Health Matrix + Alerts */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="panel p-4 sm:p-5 xl:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold tracking-wide text-slate-100">
                Subsystem Health Matrix
              </h3>
              <p className="text-[11px] text-slate-400">
                Onboard simulated sensor &amp; link diagnostics
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('sensors')}
              className="rounded border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
            >
              Inspect →
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {sensorSummary.map(({ key, label, s }) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-lg border border-line/70 bg-card/80 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-slate-200">{label}</div>
                  <div className="telemetry-num truncate text-[10px] text-slate-500">
                    {s.code} • {s.rateHz} Hz
                  </div>
                </div>
                <StatusBadge
                  label={s.statusLabel}
                  variant={s.status}
                  pulse={s.status === 'critical'}
                  size="xs"
                />
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-line/60 pt-3">
            <div className="flex items-center gap-2 rounded-lg border border-line/60 bg-slate-900/50 px-3 py-2">
              <Plane className="h-4 w-4 text-sky-400" />
              <div className="text-[11px]">
                <div className="text-slate-500">Parachute 1 (Drogue)</div>
                <div className="font-mono font-semibold text-slate-200">
                  {frame.recovery.parachute1Status}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-line/60 bg-slate-900/50 px-3 py-2">
              <Package className="h-4 w-4 text-emerald-400" />
              <div className="text-[11px]">
                <div className="text-slate-500">Parachute 2 (Main)</div>
                <div className="font-mono font-semibold text-slate-200">
                  {frame.recovery.parachute2Status}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-md border border-emerald-500/25 bg-emerald-500/5 px-3 py-2 text-[11px] text-emerald-300/90">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Read-only monitoring console — zero physical actuation controls exposed.</span>
          </div>
        </div>

        <div className="xl:col-span-6">
          <AlertPanel
            alerts={alerts}
            onAcknowledge={onAcknowledgeAlert}
            onClearAcknowledged={onClearAckAlerts}
            maxItems={5}
          />
        </div>
      </section>

      {/* Subtle footer note */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/50 pt-3 font-mono text-[10px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <Radio className="h-3 w-3 text-amber-400" />
          All readings, coordinates, and events are simulated for Phase 1 demonstration.
        </span>
        <span>AIR LIFT Ground Station • KLSAT</span>
      </div>
    </div>
  );
}
