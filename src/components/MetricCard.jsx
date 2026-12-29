import React from 'react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';

const ACCENT_MAP = {
  red: {
    border: 'border-red-200',
    bar: 'bg-red-600',
    icon: 'border-red-200 bg-red-50 text-red-600',
    value: 'text-red-700',
  },
  critical: {
    border: 'border-red-300',
    bar: 'bg-red-600',
    icon: 'border-red-200 bg-red-50 text-red-600',
    value: 'text-red-700',
  },
  cyan: {
    border: 'border-slate-300',
    bar: 'bg-slate-800',
    icon: 'border-slate-200 bg-slate-100 text-slate-700',
    value: 'text-slate-900',
  },
  blue: {
    border: 'border-slate-300',
    bar: 'bg-blue-700',
    icon: 'border-blue-100 bg-blue-50 text-blue-700',
    value: 'text-slate-900',
  },
  nominal: {
    border: 'border-slate-300',
    bar: 'bg-emerald-600',
    icon: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    value: 'text-slate-900',
  },
  warning: {
    border: 'border-amber-300',
    bar: 'bg-amber-600',
    icon: 'border-amber-200 bg-amber-50 text-amber-700',
    value: 'text-amber-800',
  },
  violet: {
    border: 'border-slate-300',
    bar: 'bg-slate-700',
    icon: 'border-slate-200 bg-slate-100 text-slate-700',
    value: 'text-slate-900',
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
      <div className={`absolute inset-x-0 top-0 h-[3px] ${styles.bar}`} />

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-700">{label}</div>
          {badge && (
            <span className="mt-1 inline-block rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium uppercase tracking-wide text-slate-600">
              {badge}
            </span>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${styles.icon}`}
          >
            <Icon className="h-4.5 w-4.5" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className={`telemetry-num text-2xl font-bold tracking-tight sm:text-3xl ${styles.value}`}>
          {value}
        </span>
        {unit && (
          <span className="telemetry-num text-sm font-medium text-slate-500">{unit}</span>
        )}
      </div>

      {typeof progressPct === 'number' && Number.isFinite(progressPct) && (
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full rounded-full transition-all duration-300 ${styles.bar}`}
            style={{ width: `${Math.max(0, Math.min(100, progressPct))}%` }}
          />
        </div>
      )}

      {(subtitle || delta !== undefined) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 text-sm text-slate-600">
          <span className="truncate">{subtitle}</span>
          {delta !== undefined && (
            <span
              className={`telemetry-num inline-flex items-center gap-0.5 font-medium ${
                delta > 0.05
                  ? 'text-emerald-700'
                  : delta < -0.05
                  ? 'text-red-600'
                  : 'text-slate-500'
              }`}
            >
              <TrendIcon className="h-3.5 w-3.5" />
              {delta >= 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
