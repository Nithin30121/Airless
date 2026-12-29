import React from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Info,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

const SEVERITY_CONFIG = {
  critical: {
    icon: ShieldAlert,
    box: 'border-red-300 bg-red-50',
    iconColor: 'text-red-600',
    badge: 'critical',
  },
  warning: {
    icon: AlertTriangle,
    box: 'border-amber-300 bg-amber-50',
    iconColor: 'text-amber-700',
    badge: 'warning',
  },
  nominal: {
    icon: CheckCircle2,
    box: 'border-emerald-300 bg-emerald-50',
    iconColor: 'text-emerald-700',
    badge: 'nominal',
  },
  info: {
    icon: Info,
    box: 'border-slate-300 bg-slate-50',
    iconColor: 'text-slate-600',
    badge: 'info',
  },
};

export default function AlertPanel({
  alerts,
  onAcknowledge,
  onClearAcknowledged,
  maxItems = 8,
  compact = false,
}) {
  const visible = alerts.slice(0, maxItems);
  const hasAcked = alerts.some((a) => a.acknowledged);

  return (
    <div className="panel flex h-full flex-col p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Warnings &amp; Alerts
          </h3>
          <p className="text-sm text-slate-600">
            Communication &amp; telemetry status notices
          </p>
        </div>
        {hasAcked && onClearAcknowledged && (
          <button
            type="button"
            onClick={onClearAcknowledged}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-red-500 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Ack
          </button>
        )}
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
        {visible.length === 0 ? (
          <div className="flex h-28 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 text-center">
            <CheckCircle2 className="mb-1.5 h-5 w-5 text-emerald-600" />
            <p className="text-sm text-slate-600">All clear — no active alerts</p>
          </div>
        ) : (
          visible.map((alert) => {
            const cfg = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.info;
            const Icon = cfg.icon;
            return (
              <div
                key={alert.uid}
                className={`rounded-lg border p-3 transition-opacity ${cfg.box} ${
                  alert.acknowledged ? 'opacity-60' : 'opacity-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.iconColor}`} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-slate-900">
                          {alert.title}
                        </span>
                        <StatusBadge label={alert.severity} variant={cfg.badge} size="xs" />
                      </div>
                      {!compact && (
                        <p className="mt-1 text-sm leading-relaxed text-slate-700">
                          {alert.message}
                        </p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-xs text-slate-600">
                        <span>{alert.missionTime}</span>
                        <span>•</span>
                        <span>{alert.category}</span>
                        {alert.simulated && (
                          <>
                            <span>•</span>
                            <span className="font-semibold text-amber-800">DEMO</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  {!alert.acknowledged && onAcknowledge && (
                    <button
                      type="button"
                      onClick={() => onAcknowledge(alert.uid)}
                      className="shrink-0 rounded border border-slate-300 bg-white p-1.5 text-slate-600 hover:border-emerald-600 hover:text-emerald-700"
                      title="Acknowledge alert"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
