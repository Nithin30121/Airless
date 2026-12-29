import React from 'react';
import {
  Bell,
  Clock,
  Menu,
  Pause,
  Play,
  Radio,
  RotateCcw,
} from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

export default function Header({
  frame,
  dataSourceMode,
  receiverStatus,
  lastPacket,
  isRunning,
  speed,
  onStart,
  onPause,
  onReset,
  onChangeSpeed,
  onOpenMobileMenu,
  unackedAlertCount,
  onOpenAlerts,
  pageTitle,
}) {
  const isDemo = dataSourceMode !== 'live';
  const isConnected = dataSourceMode === 'live' && receiverStatus === 'CONNECTED';
  const flightStatus = frame.flightStatus || frame.payloadStatus || 'ON PAD';

  const statusVariant =
    flightStatus === 'DESCENDING'
      ? 'critical'
      : flightStatus === 'RELEASED'
      ? 'warning'
      : flightStatus === 'LANDED'
      ? 'nominal'
      : 'neutral';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-300 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
        {/* Left: Menu trigger + Page Title + Truthful Status Badge */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-md border border-slate-300 bg-white p-2 text-slate-700 hover:border-red-500 hover:text-red-600 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                {pageTitle}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wide ${
                  isConnected
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : isDemo
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-red-300 bg-red-50 text-red-700'
                }`}
              >
                <Radio className="h-3.5 w-3.5" />
                {isConnected
                  ? 'LIVE CONNECTED'
                  : isDemo
                  ? 'DEMO DATA'
                  : 'DISCONNECTED'}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
              <span>Status:</span>
              <StatusBadge
                label={flightStatus}
                variant={statusVariant}
                pulse={flightStatus === 'DESCENDING'}
                size="xs"
              />
            </div>
          </div>
        </div>

        {/* Right: Timestamp + Demo Controls + Alerts */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Latest Packet Time */}
          <div className="flex items-center gap-2 rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5">
            <Clock className="h-4 w-4 text-red-600" />
            <div className="leading-tight">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Latest Packet
              </div>
              <div className="telemetry-num text-sm font-bold text-slate-900">
                {lastPacket?.timestamp ?? '—'}
              </div>
            </div>
          </div>

          {/* Demo Speed selector */}
          {isDemo && (
            <div className="hidden items-center overflow-hidden rounded-md border border-slate-300 bg-white sm:flex">
              {[1, 2, 4].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChangeSpeed(s)}
                  className={`telemetry-num px-2.5 py-2 text-xs font-bold transition-colors ${
                    speed === s
                      ? 'bg-red-600 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                  title={`Demo playback speed ${s}x`}
                >
                  {s}x
                </button>
              ))}
            </div>
          )}

          {/* Start / Pause / Reset */}
          <div className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 p-1">
            {isDemo &&
              (isRunning ? (
                <button
                  type="button"
                  onClick={onPause}
                  className="inline-flex items-center gap-1.5 rounded border border-amber-400 bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-200"
                >
                  <Pause className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">PAUSE</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onStart}
                  className="inline-flex items-center gap-1.5 rounded border border-emerald-600 bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">START</span>
                </button>
              ))}
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:border-red-500 hover:text-red-700"
              title="Clear / reset recorded packets"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">RESET</span>
            </button>
          </div>

          {/* Alerts button */}
          <button
            type="button"
            onClick={onOpenAlerts}
            className="relative flex h-10 w-10 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 hover:border-red-500 hover:text-red-600"
            title="View mission logs & warnings"
          >
            <Bell className="h-4 w-4" />
            {unackedAlertCount > 0 && (
              <span className="telemetry-num absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
                {unackedAlertCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
