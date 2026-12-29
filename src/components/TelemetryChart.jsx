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

function CustomTooltip({ active, payload, label, unit, isDemo }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 shadow-lg">
      <div className="telemetry-num mb-1.5 border-b border-slate-200 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
        Time: {Number(label).toFixed(1)} s {isDemo ? '(DEMO)' : ''}
      </div>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-sm">
            <span className="flex items-center gap-2 text-slate-700">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="telemetry-num font-semibold text-slate-900">
              {entry.value !== null && entry.value !== undefined && Number.isFinite(Number(entry.value))
                ? `${Number(entry.value).toFixed(2)} ${entry.unit || unit || ''}`
                : '—'}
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
  type = 'line',
  xLabel = 'Time (s)',
  yUnit = '',
  yLabel,
  yDomain = ['auto', 'auto'],
  height = 280,
  referenceLines = [],
  showGrid = true,
  isDemo = true,
  rightHeader,
}) {
  const computedYLabel = yLabel || (yUnit ? yUnit : '');

  return (
    <div className="panel flex flex-col p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold tracking-tight text-slate-900">
            {title}
          </h3>
          {subtitle && (
            <p className="mt-0.5 text-sm text-slate-600">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {rightHeader}
          <span
            className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold uppercase tracking-wide ${
              isDemo
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-emerald-300 bg-emerald-50 text-emerald-800'
            }`}
          >
            {isDemo ? 'DEMO' : 'LIVE'}
          </span>
        </div>
      </div>

      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          {type === 'area' ? (
            <AreaChart data={data} margin={{ top: 10, right: 16, left: 10, bottom: 20 }}>
              <defs>
                {series.map((s) => (
                  <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={s.color} stopOpacity={0.22} />
                    <stop offset="95%" stopColor={s.color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>
              {showGrid && <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" />}
              <XAxis
                dataKey="timestampSec"
                stroke="#475569"
                tick={{ fill: '#334155', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                tickFormatter={(v) => `${Math.round(v)}`}
                label={{
                  value: xLabel,
                  position: 'insideBottom',
                  offset: -12,
                  fill: '#334155',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
              <YAxis
                domain={yDomain}
                stroke="#475569"
                tick={{ fill: '#334155', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                width={58}
                label={
                  computedYLabel
                    ? {
                        value: computedYLabel,
                        angle: -90,
                        position: 'insideLeft',
                        fill: '#334155',
                        fontSize: 12,
                        fontWeight: 600,
                        style: { textAnchor: 'middle' },
                      }
                    : undefined
                }
              />
              <Tooltip content={<CustomTooltip unit={yUnit} isDemo={isDemo} />} />
              {series.length > 1 && (
                <Legend
                  verticalAlign="top"
                  height={28}
                  wrapperStyle={{ fontSize: 12, fontFamily: 'Inter', fontWeight: 600 }}
                />
              )}
              {referenceLines.map((rl, idx) => (
                <ReferenceLine
                  key={idx}
                  y={rl.y}
                  x={rl.x}
                  stroke={rl.color || '#DC2626'}
                  strokeDasharray={rl.dashed === false ? undefined : '5 4'}
                  label={{
                    value: rl.label,
                    position: rl.position || 'insideTopRight',
                    fill: rl.color || '#DC2626',
                    fontSize: 11,
                    fontWeight: 600,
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
                  strokeWidth={s.strokeWidth || 2.4}
                  strokeDasharray={s.dashed ? '6 4' : undefined}
                  fill={s.fill === false ? 'transparent' : `url(#grad-${s.key})`}
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={false}
                  unit={s.unit || yUnit}
                />
              ))}
            </AreaChart>
          ) : (
            <LineChart data={data} margin={{ top: 10, right: 16, left: 10, bottom: 20 }}>
              {showGrid && <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" />}
              <XAxis
                dataKey="timestampSec"
                stroke="#475569"
                tick={{ fill: '#334155', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                tickFormatter={(v) => `${Math.round(v)}`}
                label={{
                  value: xLabel,
                  position: 'insideBottom',
                  offset: -12,
                  fill: '#334155',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
              <YAxis
                domain={yDomain}
                stroke="#475569"
                tick={{ fill: '#334155', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                width={58}
                label={
                  computedYLabel
                    ? {
                        value: computedYLabel,
                        angle: -90,
                        position: 'insideLeft',
                        fill: '#334155',
                        fontSize: 12,
                        fontWeight: 600,
                        style: { textAnchor: 'middle' },
                      }
                    : undefined
                }
              />
              <Tooltip content={<CustomTooltip unit={yUnit} isDemo={isDemo} />} />
              {series.length > 1 && (
                <Legend
                  verticalAlign="top"
                  height={28}
                  wrapperStyle={{ fontSize: 12, fontFamily: 'Inter', fontWeight: 600 }}
                />
              )}
              {referenceLines.map((rl, idx) => (
                <ReferenceLine
                  key={idx}
                  y={rl.y}
                  x={rl.x}
                  stroke={rl.color || '#DC2626'}
                  strokeDasharray={rl.dashed === false ? undefined : '5 4'}
                  label={{
                    value: rl.label,
                    position: rl.position || 'insideTopRight',
                    fill: rl.color || '#DC2626',
                    fontSize: 11,
                    fontWeight: 600,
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
                  strokeWidth={s.strokeWidth || 2.3}
                  strokeDasharray={s.dashed ? '6 4' : undefined}
                  dot={false}
                  connectNulls={false}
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
