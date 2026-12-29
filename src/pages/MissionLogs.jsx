import React, { useMemo, useState } from 'react';
import { Download, FileJson, Filter, Search } from 'lucide-react';
import { downloadTextFile } from '../utils/formatters.js';
import AlertPanel from '../components/AlertPanel.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function MissionLogs({
  logs,
  alerts,
  onAcknowledgeAlert,
  onClearAckAlerts,
}) {
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const categories = useMemo(() => {
    const set = new Set(logs.map((l) => l.category));
    return ['ALL', ...Array.from(set)];
  }, [logs]);

  const filtered = useMemo(() => {
    return logs.filter((entry) => {
      if (severityFilter !== 'ALL' && entry.severity !== severityFilter) return false;
      if (categoryFilter !== 'ALL' && entry.category !== categoryFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          entry.event.toLowerCase().includes(q) ||
          entry.detail.toLowerCase().includes(q) ||
          entry.missionTime.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [logs, severityFilter, categoryFilter, query]);

  const handleExportCsv = () => {
    const headers = ['MissionTime', 'UTC_Simulated', 'Severity', 'Category', 'Event', 'Detail', 'Source'];
    const rows = filtered.map((l) =>
      [l.missionTime, l.utcTime, l.severity, l.category, l.event, l.detail, l.source]
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(',')
    );
    downloadTextFile(
      'airlift-001-simulated-logs.csv',
      [headers.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8;'
    );
  };

  const handleExportJson = () => {
    downloadTextFile(
      'airlift-001-simulated-logs.json',
      JSON.stringify({ missionId: 'AIRLIFT-001', simulated: true, logs: filtered }, null, 2),
      'application/json'
    );
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      {/* Main Event Log Table */}
      <section className="panel flex flex-col p-4 sm:p-5 xl:col-span-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-sm font-semibold tracking-wide text-slate-100">
                Mission Event Log
              </h3>
              <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-300">
                DEMO / SIMULATED TIMESTAMPS
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Showing {filtered.length} of {logs.length} auto-recorded flight &amp; advisory entries
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-300 transition hover:border-cyan-500/35 hover:text-cyan-200"
            >
              <FileJson className="h-3.5 w-3.5" />
              JSON
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter events, details, MET..."
              className="w-full rounded-lg border border-line bg-card py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500/50"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-line bg-card px-2.5 py-1.5">
            <Filter className="h-3.5 w-3.5 text-slate-500" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-transparent font-mono text-[11px] text-slate-200 outline-none"
            >
              <option value="ALL" className="bg-panel">All Severities</option>
              <option value="nominal" className="bg-panel">Nominal</option>
              <option value="info" className="bg-panel">Info</option>
              <option value="warning" className="bg-panel">Warning</option>
              <option value="critical" className="bg-panel">Critical</option>
            </select>
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-line bg-card px-2.5 py-2 font-mono text-[11px] text-slate-200 outline-none focus:border-cyan-500/50"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat} className="bg-panel">
                {cat === 'ALL' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="mt-4 overflow-x-auto rounded-lg border border-line/80">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-[#080F1D] font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
                <th className="px-3.5 py-2.5">MET (SIM)</th>
                <th className="px-3.5 py-2.5">Severity</th>
                <th className="px-3.5 py-2.5">Category</th>
                <th className="px-3.5 py-2.5">Event</th>
                <th className="px-3.5 py-2.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    No matching simulated log entries.
                  </td>
                </tr>
              ) : (
                filtered.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition-colors hover:bg-cyan-500/[0.04]"
                  >
                    <td className="telemetry-num whitespace-nowrap px-3.5 py-2.5 font-medium text-cyan-300">
                      <div>{entry.missionTime}</div>
                      <div className="text-[10px] text-slate-500">{entry.utcTime}Z</div>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <StatusBadge label={entry.severity} variant={entry.severity} size="xs" />
                    </td>
                    <td className="font-mono whitespace-nowrap px-3.5 py-2.5 text-[11px] text-slate-400">
                      {entry.category}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-semibold text-slate-100">
                      {entry.event}
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-400">{entry.detail}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Right Column: Active Alerts Panel */}
      <section className="xl:col-span-4">
        <AlertPanel
          alerts={alerts}
          onAcknowledge={onAcknowledgeAlert}
          onClearAcknowledged={onClearAckAlerts}
          maxItems={16}
        />
      </section>
    </div>
  );
}
