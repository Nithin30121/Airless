import React from 'react';
import {
  Activity,
  Compass,
  LayoutDashboard,
  LineChart,
  ScrollText,
  Settings,
  Table2,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Ground Station', icon: LayoutDashboard },
  { id: 'telemetry', label: 'Telemetry Table', icon: Table2 },
  { id: 'graphs', label: 'Live Graphs', icon: LineChart },
  { id: 'orientation', label: 'Gyroscope Orientation', icon: Compass },
  { id: 'logs', label: 'Event Logs', icon: ScrollText },
  { id: 'settings', label: 'Receiver & Settings', icon: Settings },
];

export default function Sidebar({
  activePage,
  onSelectPage,
  mobileOpen,
  onCloseMobile,
  unackedAlertCount,
  dataSourceMode,
  receiverStatus,
}) {
  const isConnected = dataSourceMode === 'live' && receiverStatus === 'CONNECTED';
  const isDemo = dataSourceMode !== 'live';

  const handleSelect = (id) => {
    onSelectPage(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-300 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-red-600 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900">
                CanSat Ground Station
              </div>
              <div className="font-mono text-xs font-medium text-slate-500">
                AIR LIFT • LoRa Monitor
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <div className="px-3 pb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            Telemetry Views
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'border border-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {active && (
                  <span className="absolute inset-y-1.5 left-0 w-1 rounded-r bg-red-600" />
                )}
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${active ? 'text-red-600' : 'text-slate-500'}`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'logs' && unackedAlertCount > 0 && (
                  <span className="telemetry-num inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-bold text-white">
                    {unackedAlertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Receiver Status Card */}
        <div className="border-t border-slate-200 p-3">
          <div
            className={`rounded-md border p-3 ${
              isConnected
                ? 'border-emerald-300 bg-emerald-50'
                : isDemo
                ? 'border-amber-300 bg-amber-50'
                : 'border-red-300 bg-red-50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                Receiver
              </span>
              <span
                className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold ${
                  isConnected
                    ? 'text-emerald-800'
                    : isDemo
                    ? 'text-amber-800'
                    : 'text-red-700'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isConnected
                      ? 'bg-emerald-600'
                      : isDemo
                      ? 'bg-amber-600'
                      : 'bg-red-600'
                  }`}
                />
                {isConnected ? 'LIVE' : isDemo ? 'DEMO' : 'OFFLINE'}
              </span>
            </div>
            <div className="mt-1.5 text-xs leading-snug text-slate-700">
              {isConnected
                ? 'Connected to Python FastAPI WebSocket backend.'
                : isDemo
                ? 'Offline test data active. Real hardware receiver is NOT connected.'
                : 'No live WebSocket connection to ground receiver.'}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
