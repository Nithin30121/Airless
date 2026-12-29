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
    const headers = ['MissionTime', 'UTC', 'Severity', 'Category', 'Event', 'Detail', 'Source'];
    const rows = filtered.map((l) =>
      [l.missionTime, l.utcTime, l.severity, l.category, l.event, l.detail, l.source]
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(',')
    );
    downloadTextFile(
      'cansat-event-logs.csv',
      [headers.join(','), ...rows].join('\n'),
      'text/csv;charset=utf-8;'
    );
  };

  const handleExportJson = () => {
    downloadTextFile(
      'cansat-event-logs.json',
      JSON.stringify({ logs: filtered }, null, 2),
      'application/json'
    );
  };

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      {/* Main Event Log Table */}
      <section className="panel flex flex-col p-4 sm:p-5 xl:col-span-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Event Log
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Showing {filtered.length} of {logs.length} recorded communication &amp; flight events
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:border-red-500 hover:bg-red-50 hover:text-red-700"
            >
              <Download className="h-4 w-4" />
              CSV
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:border-red-500 hover:bg-red-50 hover:text-red-700"
            >
              <FileJson className="h-4 w-4" />
              JSON
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter events, details, timestamps..."
              className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-red-500"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-2">
            <Filter className="h-4 w-4 text-slate-500" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-transparent text-sm text-slate-800 outline-none"
            >
              <option value="ALL">All Severities</option>
              <option value="nominal">Nominal</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-800 outline-none focus:border-red-500"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'ALL' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-300">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 text-xs font-bold uppercase tracking-wider text-slate-700">
                <th className="px-3.5 py-2.5">Time</th>
                <th className="px-3.5 py-2.5">Severity</th>
                <th className="px-3.5 py-2.5">Category</th>
                <th className="px-3.5 py-2.5">Event</th>
                <th className="px-3.5 py-2.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    No matching log entries.
                  </td>
                </tr>
              ) : (
                filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50">
                    <td className="telemetry-num whitespace-nowrap px-3.5 py-2.5 font-semibold text-slate-900">
                      <div>{entry.missionTime}</div>
                      <div className="text-xs font-normal text-slate-500">{entry.source}</div>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <StatusBadge label={entry.severity} variant={entry.severity} size="xs" />
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-xs text-slate-600">
                      {entry.category}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-semibold text-slate-900">
                      {entry.event}
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-700">{entry.detail}</td>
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
