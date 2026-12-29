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
import { formatMissionTime } from '../utils/formatters.js';
import StatusBadge from './StatusBadge.jsx';

function stageBadgeVariant(frame) {
  if (!frame.linkOnline || frame.sensors.imu.status === 'critical') return 'critical';
  if (frame.stageId === 'LANDED') return 'nominal';
  if (frame.stageId === 'PAYLOAD_RELEASED') return 'warning';
  if (frame.stageId === 'DROGUE_DEPLOYED' || frame.stageId === 'MAIN_DEPLOYED') return 'violet';
  if (frame.stageId === 'TAKEOFF' || frame.stageId === 'TARGET_REACHED') return 'info';
  return 'neutral';
}

export default function Header({
  frame,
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
  const variant = stageBadgeVariant(frame);

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-[#050913]/90 backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
        {/* Left: Menu trigger + Page Title + Simulated badge */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-lg border border-line bg-card p-2 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-display text-base font-bold tracking-wide text-slate-100 sm:text-lg">
                {pageTitle}
              </h1>
              <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-300">
                <Radio className="h-3 w-3" />
                Simulated Data
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
              <span className="font-mono text-cyan-400/90">{frame.missionId}</span>
              <span className="text-slate-600">•</span>
              <StatusBadge
                label={frame.stageLabel}
                variant={variant}
                pulse={isRunning}
                size="xs"
              />
            </div>
          </div>
        </div>

        {/* Right: Mission Clock + Simulation Controls + Alert Button */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Mission Elapsed Time */}
          <div className="flex items-center gap-2 rounded-lg border border-line/80 bg-card/90 px-3 py-1.5">
            <Clock className="h-3.5 w-3.5 text-cyan-400" />
            <div className="leading-none">
              <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                MET
              </div>
              <div className="telemetry-num text-sm font-semibold text-cyan-200">
                {formatMissionTime(frame.timestampSec)}
              </div>
            </div>
          </div>

          {/* Speed selector */}
          <div className="hidden items-center overflow-hidden rounded-lg border border-line/80 bg-card/80 sm:flex">
            {[1, 2, 4].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeSpeed(s)}
                className={`telemetry-num px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                  speed === s
                    ? 'bg-cyan-500/20 text-cyan-200'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
                title={`Simulation speed ${s}x`}
              >
                {s}x
              </button>
            ))}
          </div>

          {/* Start / Pause / Reset */}
          <div className="flex items-center gap-1.5 rounded-lg border border-line/80 bg-card/80 p-1">
            {isRunning ? (
              <button
                type="button"
                onClick={onPause}
                className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
              >
                <Pause className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">PAUSE</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onStart}
                className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
              >
                <Play className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">START</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/70 bg-slate-800/70 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-200"
              title="Reset simulation"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">RESET</span>
            </button>
          </div>

          {/* Alert shortcut */}
          <button
            type="button"
            onClick={onOpenAlerts}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-line/80 bg-card/90 text-slate-300 transition hover:border-amber-500/45 hover:text-amber-300"
            title="View mission alerts & logs"
          >
            <Bell className="h-4 w-4" />
            {unackedAlertCount > 0 && (
              <span className="telemetry-num absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white shadow-glow-red">
                {unackedAlertCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
