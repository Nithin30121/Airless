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
    box: 'border-red-500/40 bg-red-500/10',
    iconColor: 'text-red-400',
    badge: 'critical',
  },
  warning: {
    icon: AlertTriangle,
    box: 'border-amber-500/35 bg-amber-500/10',
    iconColor: 'text-amber-400',
    badge: 'warning',
  },
  nominal: {
    icon: CheckCircle2,
    box: 'border-emerald-500/35 bg-emerald-500/10',
    iconColor: 'text-emerald-400',
    badge: 'nominal',
  },
  info: {
    icon: Info,
    box: 'border-cyan-500/30 bg-cyan-500/10',
    iconColor: 'text-cyan-400',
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
          <h3 className="font-display text-sm font-semibold tracking-wide text-slate-100">
            Mission Alerts
          </h3>
          <p className="text-[11px] text-slate-400">
            Simulated advisories &amp; fault notifications
          </p>
        </div>
        {hasAcked && onClearAcknowledged && (
          <button
            type="button"
            onClick={onClearAcknowledged}
            className="inline-flex items-center gap-1 rounded border border-line bg-card px-2 py-1 font-mono text-[10px] text-slate-400 transition hover:border-cyan-500/35 hover:text-cyan-200"
          >
            <Trash2 className="h-3 w-3" />
            Clear Ack
          </button>
        )}
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        {visible.length === 0 ? (
          <div className="flex h-28 flex-col items-center justify-center rounded-lg border border-dashed border-line text-center">
            <CheckCircle2 className="mb-1.5 h-5 w-5 text-emerald-400/70" />
            <p className="text-xs text-slate-400">All clear — no active alerts</p>
          </div>
        ) : (
          visible.map((alert) => {
            const cfg = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.info;
            const Icon = cfg.icon;
            return (
              <div
                key={alert.uid}
                className={`rounded-lg border p-3 transition-opacity ${cfg.box} ${
                  alert.acknowledged ? 'opacity-55' : 'opacity-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.iconColor}`} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-slate-100">
                          {alert.title}
                        </span>
                        <StatusBadge label={alert.severity} variant={cfg.badge} size="xs" />
                      </div>
                      {!compact && (
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-300/90">
                          {alert.message}
                        </p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-400">
                        <span>{alert.missionTime}</span>
                        <span>•</span>
                        <span>{alert.category}</span>
                        <span>•</span>
                        <span className="text-amber-300/80">SIM</span>
                      </div>
                    </div>
                  </div>
                  {!alert.acknowledged && onAcknowledge && (
                    <button
                      type="button"
                      onClick={() => onAcknowledge(alert.uid)}
                      className="shrink-0 rounded border border-slate-600/60 bg-slate-900/60 p-1 text-slate-400 transition hover:border-emerald-500/50 hover:text-emerald-300"
                      title="Acknowledge alert"
                    >
                      <Check className="h-3.5 w-3.5" />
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
