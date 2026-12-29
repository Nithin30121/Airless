import React, { useMemo, useState } from 'react';
import { AlertTriangle, Download } from 'lucide-react';
import {
  altitudeUnit,
  convertAltitude,
  convertTemp,
  downloadTextFile,
  tempUnit,
} from '../utils/formatters.js';

const STATUS_PILL_STYLES = {
  critical: 'border-red-300 bg-red-50 text-red-700',
  warning: 'border-amber-300 bg-amber-50 text-amber-800',
  nominal: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  info: 'border-sky-300 bg-sky-50 text-sky-800',
  neutral: 'border-slate-300 bg-slate-100 text-slate-700',
};

const ROW_LIMIT_OPTIONS = [
  { label: '10', value: 10 },
  { label: '25', value: 25 },
  { label: '50', value: 50 },
  { label: 'All', value: 0 },
];

function formatNum(value, decimals = 2) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '—';
  }
  return Number(value).toFixed(decimals);
}

export default function LiveTelemetryTable({
  records = [],
  unitSystem = 'metric',
  dataSourceMode = 'demo',
}) {
  const [rowLimit, setRowLimit] = useState(0);

  const altU = altitudeUnit(unitSystem);
  const tmpU = tempUnit(unitSystem);

  const visibleRecords = useMemo(() => {
    if (rowLimit === 0) return records;
    return records.slice(0, rowLimit);
  }, [records, rowLimit]);

  const handleExportCsv = () => {
    const headers = [
      'packet_no',
      'timestamp',
      `altitude_${altU}`,
      'pressure_hPa',
      `temperature_${tmpU === '°C' ? 'C' : 'F'}`,
      'accel_x',
      'accel_y',
      'accel_z',
      'gyro_x',
      'gyro_y',
      'gyro_z',
      'flight_status',
      'source',
    ];
    const rows = records.map((r) => {
      const altVal =
        r.altitudeM !== null && r.altitudeM !== undefined
          ? convertAltitude(r.altitudeM, unitSystem).toFixed(1)
          : '';
      const tempVal =
        r.temperatureC !== null && r.temperatureC !== undefined
          ? convertTemp(r.temperatureC, unitSystem).toFixed(2)
          : '';
      return [
        r.packet_no ?? r.seq,
        r.timestamp ?? r.gpsTime,
        altVal,
        r.pressureHpa !== null && r.pressureHpa !== undefined ? Number(r.pressureHpa).toFixed(1) : '',
        tempVal,
        r.accelX !== null && r.accelX !== undefined ? Number(r.accelX).toFixed(2) : '',
        r.accelY !== null && r.accelY !== undefined ? Number(r.accelY).toFixed(2) : '',
        r.accelZ !== null && r.accelZ !== undefined ? Number(r.accelZ).toFixed(2) : '',
        r.gyroX !== null && r.gyroX !== undefined ? Number(r.gyroX).toFixed(2) : '',
        r.gyroY !== null && r.gyroY !== undefined ? Number(r.gyroY).toFixed(2) : '',
        r.gyroZ !== null && r.gyroZ !== undefined ? Number(r.gyroZ).toFixed(2) : '',
        r.flight_status ?? r.statusLabel,
        r.source ?? (dataSourceMode === 'live' ? 'LIVE' : 'DEMO'),
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',');
    });
    downloadTextFile(
      `cansat-telemetry-${dataSourceMode === 'live' ? 'live' : 'demo'}.csv`,
      [headers.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8;'
    );
  };

  return (
    <section
      aria-label="Live Telemetry Table"
      className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Telemetry Packets
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-wide ${
              dataSourceMode === 'live'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-amber-300 bg-amber-50 text-amber-800'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                dataSourceMode === 'live' ? 'bg-emerald-600' : 'bg-amber-600'
              }`}
            />
            {dataSourceMode === 'live' ? 'LIVE STREAM' : 'DEMO (2s INTERVAL)'}
          </span>
          <span className="font-mono text-sm text-slate-600">
            {records.length} {records.length === 1 ? 'packet' : 'packets'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Visible row count"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white p-0.5"
          >
            {ROW_LIMIT_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setRowLimit(opt.value)}
                className={`rounded px-2.5 py-1 font-mono text-xs font-semibold transition ${
                  rowLimit === opt.value
                    ? 'bg-red-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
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
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 transition hover:border-red-500 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Single Scrollable Table Container */}
      <div
        className={`w-full overflow-x-auto ${
          rowLimit === 0 || rowLimit > 10 ? 'max-h-[460px] overflow-y-auto' : ''
        }`}
      >
        <table className="w-full min-w-[1040px] border-collapse text-center text-sm">
          <thead className="sticky top-0 z-10 border-b border-slate-300 bg-slate-100 text-slate-800">
            <tr className="text-xs font-bold uppercase tracking-wider">
              <th scope="col" className="px-3 py-3">
                Packet #
              </th>
              <th scope="col" className="px-3 py-3">
                Timestamp
              </th>
              <th scope="col" className="px-3 py-3">
                Altitude ({altU})
              </th>
              <th scope="col" className="px-3 py-3">
                Pressure (hPa)
              </th>
              <th scope="col" className="px-3 py-3">
                Temp ({tmpU})
              </th>
              <th scope="col" className="px-2.5 py-3">
                Ax (m/s²)
              </th>
              <th scope="col" className="px-2.5 py-3">
                Ay (m/s²)
              </th>
              <th scope="col" className="px-2.5 py-3">
                Az (m/s²)
              </th>
              <th scope="col" className="px-2.5 py-3">
                Gx (°/s)
              </th>
              <th scope="col" className="px-2.5 py-3">
                Gy (°/s)
              </th>
              <th scope="col" className="px-2.5 py-3">
                Gz (°/s)
              </th>
              <th scope="col" className="px-4 py-3">
                Flight Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 font-mono tabular-nums text-slate-900">
            {visibleRecords.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-4 py-10 text-center font-sans text-sm text-slate-500">
                  {dataSourceMode === 'live'
                    ? 'Waiting for telemetry packets from the FastAPI WebSocket receiver...'
                    : 'No packets recorded yet.'}
                </td>
              </tr>
            ) : (
              visibleRecords.map((row, idx) => {
                const pillStyle =
                  STATUS_PILL_STYLES[row.statusVariant] || STATUS_PILL_STYLES.neutral;
                const isLatest = idx === 0;
                const altConverted =
                  row.altitudeM !== null && row.altitudeM !== undefined
                    ? convertAltitude(row.altitudeM, unitSystem)
                    : null;
                const tempConverted =
                  row.temperatureC !== null && row.temperatureC !== undefined
                    ? convertTemp(row.temperatureC, unitSystem)
                    : null;
                return (
                  <tr
                    key={`${row.packet_no ?? row.seq}-${idx}`}
                    className={`transition-colors hover:bg-red-50/40 ${
                      isLatest ? 'bg-slate-50 font-semibold' : 'bg-white'
                    }`}
                  >
                    <td className="px-3 py-2.5 text-slate-900">
                      <span className="inline-flex items-center justify-center gap-1">
                        {row.packet_no ?? row.seq}
                        {row.incomplete && (
                          <AlertTriangle
                            className="h-3.5 w-3.5 text-amber-600"
                            title="Incomplete packet: some fields missing"
                          />
                        )}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-800">
                      {row.timestamp ?? row.gpsTime ?? '—'}
                    </td>
                    <td className="px-3 py-2.5">{formatNum(altConverted, 1)}</td>
                    <td className="px-3 py-2.5">{formatNum(row.pressureHpa, 1)}</td>
                    <td className="px-3 py-2.5">{formatNum(tempConverted, 2)}</td>
                    <td className="px-2.5 py-2.5">{formatNum(row.accelX, 2)}</td>
                    <td className="px-2.5 py-2.5">{formatNum(row.accelY, 2)}</td>
                    <td className="px-2.5 py-2.5">{formatNum(row.accelZ, 2)}</td>
                    <td className="px-2.5 py-2.5">{formatNum(row.gyroX, 2)}</td>
                    <td className="px-2.5 py-2.5">{formatNum(row.gyroY, 2)}</td>
                    <td className="px-2.5 py-2.5">{formatNum(row.gyroZ, 2)}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex min-w-[116px] items-center justify-center rounded-full border px-3 py-0.5 font-sans text-xs font-bold uppercase tracking-wide whitespace-nowrap ${pillStyle}`}
                      >
                        {row.flight_status ?? row.statusLabel}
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
