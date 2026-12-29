import React from 'react';
import { CheckCircle2, Circle, Radio } from 'lucide-react';
import { FLIGHT_STAGES } from '../data/mockData.js';
import StatusBadge from './StatusBadge.jsx';

export default function MissionTimeline({ stageOrder, orientation = 'vertical' }) {
  // Recovery milestone stages (1 through 6 as requested)
  const milestones = FLIGHT_STAGES.filter((s) => s.order >= 1);

  if (orientation === 'horizontal') {
    return (
      <div className="w-full overflow-x-auto pb-1">
        <div className="grid min-w-[640px] grid-cols-6 gap-2">
          {milestones.map((stage) => {
            const done = stageOrder > stage.order;
            const current = stageOrder === stage.order;
            return (
              <div
                key={stage.id}
                className={`relative rounded-lg border p-2.5 transition-all ${
                  current
                    ? 'border-cyan-400/60 bg-cyan-500/12 shadow-glow-cyan'
                    : done
                    ? 'border-emerald-500/35 bg-emerald-500/8'
                    : 'border-line/70 bg-card/55'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="telemetry-num text-[10px] font-semibold text-slate-400">
                    0{stage.order}
                  </span>
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : current ? (
                    <Radio className="h-4 w-4 animate-pulse text-cyan-300" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-slate-600" />
                  )}
                </div>
                <div
                  className={`mt-2 text-xs font-semibold leading-tight ${
                    current
                      ? 'text-cyan-200'
                      : done
                      ? 'text-emerald-200'
                      : 'text-slate-400'
                  }`}
                >
                  {stage.shortLabel}
                </div>
                <div className="telemetry-num mt-1 text-[10px] text-slate-500">
                  T+{stage.startSec}s
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="relative space-y-3 pl-1">
      {milestones.map((stage, idx) => {
        const done = stageOrder > stage.order;
        const current = stageOrder === stage.order;
        const isLast = idx === milestones.length - 1;

        return (
          <div key={stage.id} className="relative flex gap-3.5">
            {/* Connector line */}
            {!isLast && (
              <div
                className={`absolute left-[13px] top-7 h-[calc(100%-6px)] w-[2px] ${
                  done ? 'bg-emerald-500/60' : current ? 'bg-cyan-500/40' : 'bg-line'
                }`}
              />
            )}

            {/* Node */}
            <div
              className={`relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                done
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300 shadow-glow-green'
                  : current
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200 shadow-glow-cyan'
                  : 'border-line bg-card text-slate-500'
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : current ? (
                <span className="h-2.5 w-2.5 rounded-full bg-cyan-300 pulse-dot text-cyan-300" />
              ) : (
                <span className="telemetry-num text-[10px] font-semibold">
                  {stage.order}
                </span>
              )}
            </div>

            {/* Body */}
            <div
              className={`flex-1 rounded-lg border p-3 transition-colors ${
                current
                  ? 'border-cyan-500/45 bg-cyan-500/10'
                  : done
                  ? 'border-emerald-500/25 bg-emerald-500/5'
                  : 'border-line/70 bg-card/55'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold text-slate-100">
                  {stage.order}. {stage.label}
                </div>
                <StatusBadge
                  label={done ? 'COMPLETE' : current ? 'ACTIVE' : 'PENDING'}
                  variant={done ? 'nominal' : current ? 'info' : 'neutral'}
                  pulse={current}
                  size="xs"
                />
              </div>
              <p className="mt-1 text-xs text-slate-400">{stage.description}</p>
              <div className="telemetry-num mt-1.5 text-[10px] text-slate-500">
                Simulated window: T+{stage.startSec}s – T+{stage.endSec}s
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
