import React from 'react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';

const ACCENT_MAP = {
  cyan: {
    border: 'border-cyan-500/25',
    bar: 'bg-cyan-400',
    icon: 'border-cyan-500/35 bg-cyan-500/10 text-cyan-300',
    value: 'text-cyan-200',
  },
  blue: {
    border: 'border-sky-500/25',
    bar: 'bg-sky-400',
    icon: 'border-sky-500/35 bg-sky-500/10 text-sky-300',
    value: 'text-sky-200',
  },
  nominal: {
    border: 'border-emerald-500/30',
    bar: 'bg-emerald-400',
    icon: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
    value: 'text-emerald-200',
  },
  warning: {
    border: 'border-amber-500/35',
    bar: 'bg-amber-400',
    icon: 'border-amber-500/35 bg-amber-500/10 text-amber-300',
    value: 'text-amber-200',
  },
  critical: {
    border: 'border-red-500/40',
    bar: 'bg-red-500',
    icon: 'border-red-500/40 bg-red-500/10 text-red-300',
    value: 'text-red-200',
  },
  violet: {
    border: 'border-violet-500/30',
    bar: 'bg-violet-400',
    icon: 'border-violet-500/35 bg-violet-500/10 text-violet-300',
    value: 'text-violet-200',
  },
};

export default function MetricCard({
  label,
  value,
  unit,
  icon: Icon,
  accent = 'cyan',
  delta,
  subtitle,
  progressPct,
  badge,
}) {
  const styles = ACCENT_MAP[accent] || ACCENT_MAP.cyan;

  const TrendIcon =
    delta > 0.05 ? TrendingUp : delta < -0.05 ? TrendingDown : Minus;

  return (
    <div className={`panel-card overflow-hidden p-4 ${styles.border}`}>
      <div className={`absolute inset-x-0 top-0 h-[2px] ${styles.bar} opacity-70`} />

      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            {label}
          </div>
          {badge && (
            <span className="mt-1 inline-block rounded bg-slate-800/80 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
              {badge}
            </span>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${styles.icon}`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className={`telemetry-num text-2xl font-bold tracking-tight ${styles.value}`}>
          {value}
        </span>
        {unit && (
          <span className="telemetry-num text-xs font-medium text-slate-400">{unit}</span>
        )}
      </div>

      {typeof progressPct === 'number' && (
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
          <div
            className={`h-full rounded-full transition-all duration-300 ${styles.bar}`}
            style={{ width: `${Math.max(0, Math.min(100, progressPct))}%` }}
          />
        </div>
      )}

      {(subtitle || delta !== undefined) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-slate-400">
          <span className="truncate">{subtitle}</span>
          {delta !== undefined && (
            <span
              className={`telemetry-num inline-flex items-center gap-0.5 font-medium ${
                delta > 0.05
                  ? 'text-emerald-400'
                  : delta < -0.05
                  ? 'text-amber-400'
                  : 'text-slate-500'
              }`}
            >
              <TrendIcon className="h-3 w-3" />
              {delta >= 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
