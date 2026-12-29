import React from 'react';
import {
  AlertTriangle,
  Database,
  FastForward,
  Sliders,
} from 'lucide-react';
import { FLIGHT_STAGES } from '../data/mockData.js';
import { TELEMETRY_SCHEMA_EXAMPLE } from '../services/telemetryAdapter.js';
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
      key: 'commLoss',
      title: 'Simulate Packet Loss',
      desc: 'Drops incoming demo packets to test lost-packet warnings.',
      severity: 'critical',
    },
    {
      key: 'sensorMalfunction',
      title: 'Simulate IMU Noise',
      desc: 'Injects elevated acceleration and gyroscope variance in demo mode.',
      severity: 'critical',
    },
  ];

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Display & Demo Controls */}
        <div className="panel p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <Sliders className="h-5 w-5 text-red-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Display &amp; Demo Controls
              </h3>
              <p className="text-sm text-slate-600">
                Configure units, chart grid, and offline demo playback speed
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Unit System
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[
                  { id: 'metric', label: 'Metric (m, °C, hPa)' },
                  { id: 'imperial', label: 'Imperial (ft, °F, hPa)' },
                ].map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => onChangeUnitSystem(u.id)}
                    className={`rounded-md border py-2 text-sm font-semibold transition ${
                      unitSystem === u.id
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Demo Playback Speed
              </label>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {[0.5, 1, 2, 4].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onChangeSpeed(s)}
                    className={`telemetry-num rounded-md border py-2 text-sm font-bold transition ${
                      speed === s
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Demo Render Refresh Rate
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  { ms: 100, label: '10 Hz' },
                  { ms: 250, label: '4 Hz' },
                  { ms: 500, label: '2 Hz' },
                ].map((opt) => (
                  <button
                    key={opt.ms}
                    type="button"
                    onClick={() => onChangeTickInterval(opt.ms)}
                    className={`telemetry-num rounded-md border py-2 text-sm font-bold transition ${
                      tickIntervalMs === opt.ms
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={onToggleGrid}
                className={`rounded-md border px-3.5 py-2 text-sm font-semibold ${
                  showGrid
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                Chart Grid: {showGrid ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={onToggleLoop}
                className={`rounded-md border px-3.5 py-2 text-sm font-semibold ${
                  loopMission
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                Loop Demo: {loopMission ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>

        {/* Jump to Flight Stage & Fault Tests */}
        <div className="panel p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <FastForward className="h-5 w-5 text-red-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Demo Stage Jump &amp; Link Test
              </h3>
              <p className="text-sm text-slate-600">
                Jump directly to a demo stage (Current: {elapsedSec.toFixed(0)}s)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {FLIGHT_STAGES.map((stage) => (
              <button
                key={stage.id}
                type="button"
                onClick={() => onJumpToTime(stage.startSec)}
                className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-left text-sm font-semibold text-slate-800 hover:border-red-500 hover:bg-red-50"
              >
                <div>{stage.shortLabel}</div>
                <div className="telemetry-num text-xs font-normal text-slate-500">
                  t = {stage.startSec}s
                </div>
              </button>
            ))}
          </div>

          <div className="mt-5 border-t border-slate-200 pt-4">
            <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-800">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              Test Communication Warnings (Demo Mode)
            </div>
            <div className="space-y-2">
              {faultItems.map((item) => {
                const active = !!faults[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onToggleFault(item.key)}
                    className={`flex w-full items-center justify-between gap-3 rounded-md border p-3 text-left transition ${
                      active
                        ? 'border-red-400 bg-red-50'
                        : 'border-slate-300 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-600">{item.desc}</div>
                    </div>
                    <StatusBadge
                      label={active ? 'ACTIVE' : 'OFF'}
                      variant={active ? item.severity : 'neutral'}
                      size="xs"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FastAPI + PySerial WebSocket Schema Reference */}
      <section className="panel p-5">
        <div className="mb-3 flex items-center gap-2.5">
          <Database className="h-5 w-5 text-red-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Python FastAPI + PySerial WebSocket Packet Format
            </h3>
            <p className="text-sm text-slate-600">
              Expected JSON payload pushed from your backend at{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                ws://localhost:8000/ws/telemetry
              </code>
            </p>
          </div>
        </div>

        <pre className="overflow-x-auto rounded-lg border border-slate-300 bg-slate-50 p-4 font-mono text-sm leading-relaxed text-slate-900">
          {JSON.stringify(TELEMETRY_SCHEMA_EXAMPLE, null, 2)}
        </pre>
      </section>
    </div>
  );
}
