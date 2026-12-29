import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  altitudeUnit,
  convertAltitude,
  convertTemp,
  downloadTextFile,
  tempUnit,
} from '../utils/formatters.js';

const STATUS_PILL_STYLES = {
  critical: 'border-red-500/35 bg-red-500/18 text-red-400',
  warning: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  nominal: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  info: 'border-cyan-500/35 bg-cyan-500/15 text-cyan-300',
  neutral: 'border-slate-500/35 bg-slate-500/15 text-slate-300',
};

const ROW_LIMIT_OPTIONS = [
  { label: '5', value: 5 },
  { label: '10', value: 10 },
  { label: '25', value: 25 },
  { label: 'All', value: 0 },
];

export default function LiveTelemetryTable({ records = [], unitSystem = 'metric' }) {
  const [rowLimit, setRowLimit] = useState(0);

  const altU = altitudeUnit(unitSystem);
  const tmpU = tempUnit(unitSystem);

  const visibleRecords = useMemo(() => {
    if (rowLimit === 0) return records;
    return records.slice(0, rowLimit);
  }, [records, rowLimit]);

  const handleExportCsv = () => {
    const headers = [
      '#',
      'Time (GPS)',
      `Altitude (${altU})`,
      'Pressure (hPa)',
      `Temp (${tmpU})`,
      'Ax',
      'Ay',
      'Az',
      'Gx',
      'Gy',
      'Gz',
      'Status',
    ];
    const rows = records.map((r) =>
      [
        r.seq,
        r.gpsTime,
        convertAltitude(r.altitudeM, unitSystem).toFixed(1),
        r.pressureHpa.toFixed(1),
        convertTemp(r.temperatureC, unitSystem).toFixed(2),
        r.accelX.toFixed(2),
        r.accelY.toFixed(2),
        r.accelZ.toFixed(2),
        r.gyroX.toFixed(2),
        r.gyroY.toFixed(2),
        r.gyroZ.toFixed(2),
        r.statusLabel,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    downloadTextFile(
      'airlift-telemetry-2s.csv',
      [headers.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8;'
    );
  };

  return (
    <section
      aria-label="Live Telemetry Table"
      className="overflow-hidden rounded-xl border border-slate-700/70 bg-[#0b0f17] shadow-[0_12px_36px_-14px_rgba(0,0,0,0.85)]"
    >
      {/* Header matching reference design */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-display text-base font-semibold tracking-tight text-white sm:text-lg">
            Telemetry (Live)
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 text-emerald-400 pulse-dot" />
            Every 2s
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            {records.length} {records.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Visible row count"
            className="inline-flex items-center rounded-lg border border-slate-700/80 bg-[#070a10] p-0.5"
          >
            {ROW_LIMIT_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setRowLimit(opt.value)}
                className={`rounded-md px-2 py-1 font-mono text-[10px] font-semibold transition ${rowLimit === opt.value
                  ? 'bg-slate-700/80 text-white'
                  : 'text-slate-400 hover:text-slate-200'
                  }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={records.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#121826] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-200 transition hover:border-cyan-500/40 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
        </div>
      </div>

      {/* Responsive Table Container */}
      <div
        className={`w-full overflow-x-auto ${
          rowLimit === 0 || rowLimit > 10 ? 'max-h-[460px] overflow-y-auto' : ''
        }`}
      >
        <table className="w-full min-w-[920px] border-collapse text-center text-[13px]">
          <thead className="sticky top-0 z-10 bg-[#0f141e]">
            <tr className="border-b border-slate-800/90 text-[12px] font-medium tracking-wide text-slate-300">
              <th scope="col" className="px-3 py-3 font-medium">
                #
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Time (GPS)
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Altitude ({altU})
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Pressure (hPa)
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Temp ({tmpU})
              </th>
              <th scope="col" className="px-2.5 py-3 font-medium">
                Ax
              </th>
              <th scope="col" className="px-2.5 py-3 font-medium">
                Ay
              </th>
              <th scope="col" className="px-2.5 py-3 font-medium">
                Az
              </th>
              <th scope="col" className="px-2.5 py-3 font-medium">
                Gx
              </th>
              <th scope="col" className="px-2.5 py-3 font-medium">
                Gy
              </th>
              <th scope="col" className="px-2.5 py-3 font-medium">
                Gz
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/75 font-mono tabular-nums">
            {visibleRecords.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-4 py-10 text-center font-sans text-sm text-slate-500">
                  Waiting for first 2-second telemetry packet...
                </td>
              </tr>
            ) : (
              visibleRecords.map((row, idx) => {
                const pillStyle =
                  STATUS_PILL_STYLES[row.statusVariant] || STATUS_PILL_STYLES.neutral;
                const isLatest = idx === 0;
                return (
                  <tr
                    key={row.seq}
                    className={`transition-colors duration-200 hover:bg-slate-800/45 ${
                      isLatest ? 'bg-slate-800/25' : 'bg-transparent'
                    }`}
                  >
                    <td className="px-3 py-2.5 text-slate-200">{row.seq}</td>
                    <td
                      className={`px-3 py-2.5 whitespace-nowrap ${
                        row.gpsHasFix ? 'text-slate-100' : 'text-red-400'
                      }`}
                    >
                      {row.gpsTime}
                    </td>
                    <td className="px-3 py-2.5 text-slate-100">
                      {convertAltitude(row.altitudeM, unitSystem).toFixed(1)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-100">
                      {row.pressureHpa.toFixed(1)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-100">
                      {convertTemp(row.temperatureC, unitSystem).toFixed(2)}
                    </td>
                    <td className="px-2.5 py-2.5 text-slate-100">{row.accelX.toFixed(2)}</td>
                    <td className="px-2.5 py-2.5 text-slate-100">{row.accelY.toFixed(2)}</td>
                    <td className="px-2.5 py-2.5 text-slate-100">{row.accelZ.toFixed(2)}</td>
                    <td className="px-2.5 py-2.5 text-slate-100">{row.gyroX.toFixed(2)}</td>
                    <td className="px-2.5 py-2.5 text-slate-100">{row.gyroY.toFixed(2)}</td>
                    <td className="px-2.5 py-2.5 text-slate-100">{row.gyroZ.toFixed(2)}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex min-w-[104px] items-center justify-center rounded-full border px-3 py-0.5 font-sans text-[11px] font-bold uppercase tracking-[0.06em] whitespace-nowrap ${pillStyle}`}
                      >
                        {row.statusLabel}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
