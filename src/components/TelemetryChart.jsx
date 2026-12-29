import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-cyan-500/35 bg-[#070E1C]/95 px-3 py-2 shadow-xl backdrop-blur">
      <div className="telemetry-num mb-1 border-b border-line/70 pb-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
        MET: {Number(label).toFixed(1)} s (SIM)
      </div>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="telemetry-num font-semibold text-slate-100">
              {Number(entry.value).toFixed(2)} {entry.unit || unit || ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TelemetryChart({
  title,
  subtitle,
  data,
  series,
  type = 'area',
  yUnit = '',
  yDomain = ['auto', 'auto'],
  height = 260,
  referenceLines = [],
  showGrid = true,
  rightHeader,
}) {
  return (
    <div className="panel corner-ticks flex flex-col p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-semibold tracking-wide text-slate-100">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-[11px] text-slate-400">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {rightHeader}
          <span className="rounded border border-line bg-card px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
            SIMULATED
          </span>
        </div>
      </div>

      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          {type === 'area' ? (
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                {series.map((s) => (
                  <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={s.color} stopOpacity={0.38} />
                    <stop offset="95%" stopColor={s.color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>
              {showGrid && (
                <CartesianGrid stroke="#16233B" strokeDasharray="3 3" vertical={false} />
              )}
              <XAxis
                dataKey="timestampSec"
                stroke="#475569"
                tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickFormatter={(v) => `${Math.round(v)}s`}
              />
              <YAxis
                domain={yDomain}
                stroke="#475569"
                tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickFormatter={(v) => `${Number(v).toFixed(0)}${yUnit ? ` ` : ''}`}
              />
              <Tooltip content={<CustomTooltip unit={yUnit} />} />
              {series.length > 1 && (
                <Legend
                  wrapperStyle={{ fontSize: 11, fontFamily: 'JetBrains Mono', paddingTop: 6 }}
                />
              )}
              {referenceLines.map((rl, idx) => (
                <ReferenceLine
                  key={idx}
                  y={rl.y}
                  x={rl.x}
                  stroke={rl.color || '#F59E0B'}
                  strokeDasharray={rl.dashed === false ? undefined : '4 4'}
                  label={{
                    value: rl.label,
                    position: rl.position || 'insideTopRight',
                    fill: rl.color || '#F59E0B',
                    fontSize: 10,
                    fontFamily: 'JetBrains Mono',
                  }}
                />
              ))}
              {series.map((s) => (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.name}
                  stroke={s.color}
                  strokeWidth={s.strokeWidth || 2}
                  strokeDasharray={s.dashed ? '5 4' : undefined}
                  fill={s.fill === false ? 'transparent' : `url(#grad-${s.key})`}
                  dot={false}
                  isAnimationActive={false}
                  unit={s.unit || yUnit}
                />
              ))}
            </AreaChart>
          ) : (
            <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              {showGrid && (
                <CartesianGrid stroke="#16233B" strokeDasharray="3 3" vertical={false} />
              )}
              <XAxis
                dataKey="timestampSec"
                stroke="#475569"
                tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickFormatter={(v) => `${Math.round(v)}s`}
              />
              <YAxis
                domain={yDomain}
                stroke="#475569"
                tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
              />
              <Tooltip content={<CustomTooltip unit={yUnit} />} />
              {series.length > 1 && (
                <Legend
                  wrapperStyle={{ fontSize: 11, fontFamily: 'JetBrains Mono', paddingTop: 6 }}
                />
              )}
              {referenceLines.map((rl, idx) => (
                <ReferenceLine
                  key={idx}
                  y={rl.y}
                  x={rl.x}
                  stroke={rl.color || '#F59E0B'}
                  strokeDasharray={rl.dashed === false ? undefined : '4 4'}
                  label={{
                    value: rl.label,
                    position: rl.position || 'insideTopRight',
                    fill: rl.color || '#F59E0B',
                    fontSize: 10,
                    fontFamily: 'JetBrains Mono',
                  }}
                />
              ))}
              {series.map((s) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.name}
                  stroke={s.color}
                  strokeWidth={s.strokeWidth || 2}
                  strokeDasharray={s.dashed ? '5 4' : undefined}
                  dot={false}
                  isAnimationActive={false}
                  unit={s.unit || yUnit}
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
