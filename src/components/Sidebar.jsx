import React from 'react';
import {
  Activity,
  Cpu,
  LayoutDashboard,
  LineChart,
  MapPin,
  ScrollText,
  Settings,
  Umbrella,
  X,
} from 'lucide-react';
import { MISSION_META } from '../data/mockData.js';

const NAV_ITEMS = [
  { id: 'overview', label: 'Mission Overview', icon: LayoutDashboard },
  { id: 'telemetry', label: 'Flight Telemetry', icon: Activity },
  { id: 'graphs', label: 'Graphs', icon: LineChart },
  { id: 'sensors', label: 'Sensor Monitoring', icon: Cpu },
  { id: 'gps', label: 'GPS Tracking', icon: MapPin },
  { id: 'recovery', label: 'Payload & Recovery', icon: Umbrella },
  { id: 'logs', label: 'Mission Logs', icon: ScrollText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activePage,
  onSelectPage,
  mobileOpen,
  onCloseMobile,
  unackedAlertCount,
  linkOnline,
}) {
  const handleSelect = (id) => {
    onSelectPage(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line/80 bg-[#060B15]/95 backdrop-blur-xl transition-transform duration-250 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-line/70 px-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/10 shadow-glow-cyan">
              {/* Custom AIR LIFT dual-canopy canister emblem */}
              <svg viewBox="0 0 28 28" className="h-5 w-5 text-cyan-300" fill="none">
                <path
                  d="M5 12C5 7.03 9.03 3 14 3C18.97 3 23 7.03 23 12"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                <path
                  d="M8.5 12C8.5 8.96 10.96 6.5 14 6.5C17.04 6.5 19.5 8.96 19.5 12"
                  stroke="#38BDF8"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeDasharray="2 2"
                />
                <path d="M5.5 12L12.5 19M22.5 12L15.5 19M14 12V19" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
                <rect x="11.5" y="19" width="5" height="6.2" rx="1.4" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-[0.16em] text-slate-100">
                {MISSION_META.projectName}
              </div>
              <div className="font-mono text-[10px] tracking-[0.12em] text-cyan-400/90">
                KLSAT • {MISSION_META.missionId}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <div className="px-3 pb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Control Stations
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`group relative flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'border border-cyan-500/35 bg-cyan-500/10 text-cyan-200 shadow-glow-cyan'
                    : 'border border-transparent text-slate-400 hover:border-line hover:bg-slate-800/45 hover:text-slate-100'
                }`}
              >
                {active && (
                  <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-r bg-cyan-400" />
                )}
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      active ? 'text-cyan-300' : 'text-slate-500 group-hover:text-cyan-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'logs' && unackedAlertCount > 0 && (
                  <span className="telemetry-num inline-flex h-5 min-w-[20px] items-center justify-center rounded-full border border-amber-500/45 bg-amber-500/20 px-1.5 text-[10px] font-semibold text-amber-300">
                    {unackedAlertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Telemetry Source Card */}
        <div className="border-t border-line/70 p-3">
          <div className="rounded-lg border border-line/80 bg-card/70 p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                Data Adapter
              </span>
              <span
                className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold ${
                  linkOnline ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    linkOnline ? 'bg-emerald-400 pulse-dot' : 'bg-red-500 pulse-dot'
                  }`}
                />
                {linkOnline ? 'SIM OK' : 'FAULT'}
              </span>
            </div>
            <div className="mt-1.5 font-mono text-[11px] font-medium text-cyan-300">
              MOCK TELEMETRY (PHASE 1)
            </div>
            <div className="mt-1 text-[11px] leading-snug text-slate-500">
              Illustrative data only. Ready for FastAPI WebSocket upgrade.
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
