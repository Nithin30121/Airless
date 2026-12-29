import React from 'react';
import {
  AlertTriangle,
  Database,
  FastForward,
  Sliders,
  WifiOff,
  Zap,
} from 'lucide-react';
import { FLIGHT_STAGES } from '../data/mockData.js';
import {
  SimulatedTelemetryAdapter,
  TELEMETRY_SCHEMA_EXAMPLE,
} from '../services/telemetryAdapter.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function Settings({
  speed,
  onChangeSpeed,
  tickIntervalMs,
  onChangeTickInterval,
  loopMission,
  onToggleLoop,
  faults,
  onToggleFault,
  onJumpToTime,
  elapsedSec,
  unitSystem,
  onChangeUnitSystem,
  showGrid,
  onToggleGrid,
}) {
  const faultItems = [
    {
      key: 'lowBattery',
      title: 'Low Battery Warning',
      desc: 'Forces simulated battery level below 20% threshold.',
      severity: 'warning',
    },
    {
      key: 'gpsLoss',
      title: 'GPS Signal Unavailable',
      desc: 'Drops simulated GNSS satellites to 0 and clears live map lock.',
      severity: 'critical',
    },
    {
      key: 'commLoss',
      title: 'Communication Link Lost',
      desc: 'Marks simulated RF telemetry link offline with 100% packet loss.',
      severity: 'critical',
    },
    {
      key: 'sensorMalfunction',
      title: 'IMU Sensor Malfunction',
      desc: 'Injects simulated I²C error and acceleration spikes on IMU.',
      severity: 'critical',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Simulation Controls */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="panel p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <Sliders className="h-4 w-4 text-cyan-400" />
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-100">
                Simulation Parameters
              </h3>
              <p className="text-[11px] text-slate-400">
                Control playback timing &amp; jump directly to any mission milestone
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Speed */}
            <div>
              <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                Playback Speed
              </label>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {[0.5, 1, 2, 4].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onChangeSpeed(s)}
                    className={`telemetry-num rounded-lg border py-2 text-xs font-semibold transition ${
                      speed === s
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200 shadow-glow-cyan'
                        : 'border-line bg-card text-slate-400 hover:border-cyan-500/35 hover:text-slate-100'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            {/* Tick rate */}
            <div>
              <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                Telemetry Refresh Rate
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  { ms: 100, label: '10 Hz (100ms)' },
                  { ms: 250, label: '4 Hz (250ms)' },
                  { ms: 500, label: '2 Hz (500ms)' },
                ].map((opt) => (
                  <button
                    key={opt.ms}
                    type="button"
                    onClick={() => onChangeTickInterval(opt.ms)}
                    className={`telemetry-num rounded-lg border py-2 text-[11px] font-semibold transition ${
                      tickIntervalMs === opt.ms
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                        : 'border-line bg-card text-slate-400 hover:border-cyan-500/35 hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Loop toggle */}
            <div className="flex items-center justify-between rounded-lg border border-line/80 bg-card/80 px-3.5 py-3">
              <div>
                <div className="text-xs font-semibold text-slate-200">Auto-Loop Mission</div>
                <div className="text-[11px] text-slate-400">
                  Restart simulated flight automatically after landing
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleLoop}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  loopMission ? 'bg-cyan-500' : 'bg-slate-700'
                }`}
                aria-label="Toggle auto-loop"
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    loopMission ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {/* Jump to Stage */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                <FastForward className="h-3 w-3 text-cyan-400" />
                Quick Jump to Simulated Stage (Current: T+{elapsedSec.toFixed(1)}s)
              </div>
              <div className="flex flex-wrap gap-2">
                {FLIGHT_STAGES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onJumpToTime(st.startSec + 0.5)}
                    className="rounded-md border border-line bg-card px-2.5 py-1.5 font-mono text-[10px] font-medium text-slate-300 transition hover:border-cyan-500/45 hover:bg-cyan-500/10 hover:text-cyan-200"
                  >
                    {st.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Display Preferences */}
        <div className="panel p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <Zap className="h-4 w-4 text-sky-400" />
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-100">
                Display Preferences
              </h3>
              <p className="text-[11px] text-slate-400">
                Configure units and visual chart styling across all views
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                Unit System
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChangeUnitSystem('metric')}
                  className={`rounded-lg border py-2.5 text-xs font-semibold transition ${
                    unitSystem === 'metric'
                      ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                      : 'border-line bg-card text-slate-400 hover:border-cyan-500/35'
                  }`}
                >
                  Metric (m, m/s, °C)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeUnitSystem('imperial')}
                  className={`rounded-lg border py-2.5 text-xs font-semibold transition ${
                    unitSystem === 'imperial'
                      ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200'
                      : 'border-line bg-card text-slate-400 hover:border-cyan-500/35'
                  }`}
                >
                  Imperial (ft, ft/s, °F)
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-line/80 bg-card/80 px-3.5 py-3">
              <div>
                <div className="text-xs font-semibold text-slate-200">Chart Gridlines</div>
                <div className="text-[11px] text-slate-400">
                  Show subtle horizontal telemetry gridlines in charts
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleGrid}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  showGrid ? 'bg-cyan-500' : 'bg-slate-700'
                }`}
                aria-label="Toggle chart gridlines"
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    showGrid ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Fault Injection Simulator */}
          <div className="mt-6 border-t border-line/70 pt-5">
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-200">
                Alert &amp; Fault Injection (Demo Only)
              </h4>
            </div>
            <div className="space-y-2.5">
              {faultItems.map((item) => {
                const active = Boolean(faults[item.key]);
                return (
                  <div
                    key={item.key}
                    className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
                      active
                        ? item.severity === 'critical'
                          ? 'border-red-500/45 bg-red-500/10'
                          : 'border-amber-500/45 bg-amber-500/10'
                        : 'border-line/80 bg-card/70'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-100">{item.title}</span>
                        {active && (
                          <StatusBadge label="ACTIVE" variant={item.severity} pulse size="xs" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">{item.desc}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleFault(item.key)}
                      className={`shrink-0 rounded-md border px-2.5 py-1.5 font-mono text-[10px] font-semibold transition ${
                        active
                          ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                          : 'border-slate-600 bg-slate-800/80 text-slate-200 hover:border-amber-500/45 hover:text-amber-200'
                      }`}
                    >
                      {active ? 'CLEAR' : 'INJECT'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Phase 2 Hardware Integration Blueprint */}
      <section className="panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-emerald-400" />
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-100">
                Telemetry Data Adapter — Phase 2 Integration Ready
              </h3>
              <p className="text-[11px] text-slate-400">
                Clean boundary separating UI components from the simulated telemetry source
              </p>
            </div>
          </div>
          <StatusBadge label="PHASE 1: SIMULATED" variant="info" size="xs" />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-emerald-300">
                  {SimulatedTelemetryAdapter.label}
                </span>
                <StatusBadge label="ACTIVE" variant="nominal" size="xs" />
              </div>
              <div className="telemetry-num mt-1 text-[11px] text-slate-300">
                Endpoint: {SimulatedTelemetryAdapter.endpoint}
              </div>
            </div>

            <div className="rounded-lg border border-line bg-card/60 p-3.5 opacity-80">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-300">
                  <WifiOff className="h-3.5 w-3.5 text-slate-500" />
                  WebSocketTelemetryAdapter (Phase 2)
                </span>
                <StatusBadge label="NOT CONNECTED" variant="neutral" size="xs" />
              </div>
              <div className="telemetry-num mt-1 text-[11px] text-slate-500">
                Planned: ws://localhost:8000/ws/telemetry (FastAPI Backend)
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Replace adapter inside <code className="text-cyan-400">src/services/telemetryAdapter.js</code> to stream real microcontroller packets without refactoring any page component.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-line bg-[#050A14]">
            <div className="border-b border-line/70 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              Normalized Telemetry Frame Schema (JSON)
            </div>
            <pre className="telemetry-num max-h-52 overflow-auto p-3 text-[11px] leading-relaxed text-cyan-200/90">
              {JSON.stringify(TELEMETRY_SCHEMA_EXAMPLE, null, 2)}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
