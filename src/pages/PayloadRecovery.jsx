import React, { useMemo } from 'react';
import {
  Anchor,
  ArrowDown,
  Lock,
  Package,
  ShieldCheck,
  Umbrella,
} from 'lucide-react';
import { convertVelocity, velocityUnit } from '../utils/formatters.js';
import CanisterVisualizer from '../components/CanisterVisualizer.jsx';
import MissionTimeline from '../components/MissionTimeline.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import TelemetryChart from '../components/TelemetryChart.jsx';

export default function PayloadRecovery({ frame, history, unitSystem, showGrid }) {
  const { recovery } = frame;

  const descentData = useMemo(
    () =>
      history
        .filter((h) => h.timestampSec >= 38)
        .map((h) => ({
          timestampSec: h.timestampSec,
          descentSpeed: Number(convertVelocity(Math.abs(Math.min(0, h.verticalVelocityMps)), unitSystem).toFixed(2)),
          safeTarget: Number(convertVelocity(2.5, unitSystem).toFixed(2)),
        })),
    [history, unitSystem]
  );

  const velU = velocityUnit(unitSystem);

  const statusCards = [
    {
      label: 'Payload Attachment',
      value: recovery.attachmentStatus,
      badge: recovery.payloadAttached ? 'LOCKED' : 'DETACHED',
      icon: Lock,
      variant: recovery.payloadAttached ? 'info' : 'warning',
      note: recovery.payloadAttached
        ? 'Canister secured beneath carrier drone'
        : 'Separation detected at drop altitude',
    },
    {
      label: 'Payload Release',
      value: recovery.releaseStatus,
      badge: recovery.payloadReleased ? 'RELEASED' : 'STANDBY',
      icon: Package,
      variant: recovery.payloadReleased ? 'warning' : 'neutral',
      note: recovery.payloadReleased
        ? 'Release event logged (monitoring only)'
        : 'Holding prior to 120 m target zone',
    },
    {
      label: 'Parachute 1 (Drogue)',
      value: recovery.parachute1Status,
      badge: recovery.drogueDeployed ? 'ACTIVE' : 'STOWED',
      icon: Umbrella,
      variant: recovery.drogueDeployed ? 'violet' : 'neutral',
      note: recovery.drogueDeployed
        ? 'Stage-1 stabilization canopy active'
        : 'Stowed in canister bay',
    },
    {
      label: 'Parachute 2 (Main)',
      value: recovery.parachute2Status,
      badge: recovery.mainDeployed ? 'ACTIVE' : 'STOWED',
      icon: Umbrella,
      variant: recovery.mainDeployed ? 'nominal' : 'neutral',
      note: recovery.mainDeployed
        ? 'Stage-2 main canopy reducing descent speed'
        : 'Awaiting Stage-2 deployment event',
    },
    {
      label: 'Descent Velocity',
      value: `${convertVelocity(recovery.descentVelocityMps, unitSystem).toFixed(2)} ${velU}`,
      badge: recovery.descentVelocityMps > 6 ? 'FAST' : recovery.descentVelocityMps > 0 ? 'CONTROLLED' : 'ZERO',
      icon: ArrowDown,
      variant:
        recovery.descentVelocityMps > 6
          ? 'warning'
          : recovery.descentVelocityMps > 0
          ? 'info'
          : 'nominal',
      note:
        recovery.descentVelocityMps > 6
          ? 'Elevated free-fall/braking speed'
          : recovery.descentVelocityMps > 0
          ? 'Controlled parachute descent'
          : 'Zero vertical descent rate',
    },
    {
      label: 'Landing Status',
      value: recovery.landingStatus,
      badge: recovery.landed ? 'LANDED' : recovery.payloadReleased ? 'DESCENDING' : 'AIRBORNE',
      icon: Anchor,
      variant: recovery.landed ? 'nominal' : recovery.payloadReleased ? 'info' : 'neutral',
      note: recovery.landed
        ? 'Touchdown confirmed on simulated range'
        : 'Monitoring altitude & impact IMU',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Strictly Read-Only Monitoring Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/8 px-4 py-3">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <div className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-emerald-300">
              Read-Only Recovery Telemetry
            </div>
            <p className="text-xs text-slate-300">
              This console visualizes simulated payload separation &amp; two-stage parachute events
              only. No release commands or parachute activation controls exist in this interface.
            </p>
          </div>
        </div>
        <StatusBadge label="MONITOR ONLY" variant="nominal" size="xs" />
      </div>

      {/* 6 Status Cards */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {statusCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="panel-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-slate-900/70 text-cyan-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    {card.label}
                  </span>
                </div>
                <StatusBadge
                  label={card.badge}
                  variant={card.variant}
                  size="xs"
                />
              </div>
              <div className="telemetry-num mt-3 text-lg font-bold text-slate-100">
                {card.value}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">{card.note}</div>
            </div>
          );
        })}
      </section>

      {/* Main Split: Mission Timeline + Visual Recovery Column */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="panel p-4 sm:p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-semibold tracking-wide text-slate-100">
                Mission-State Recovery Timeline
              </h3>
              <p className="text-[11px] text-slate-400">
                Live progress through all six simulated flight &amp; recovery milestones
              </p>
            </div>
            <span className="rounded border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-amber-300">
              SIMULATED
            </span>
          </div>
          <MissionTimeline stageOrder={frame.stageOrder} orientation="vertical" />
        </div>

        <div className="xl:col-span-5">
          <CanisterVisualizer frame={frame} unitSystem={unitSystem} />
        </div>
      </section>

      {/* Descent Velocity Comparison */}
      <section>
        <TelemetryChart
          title="Descent Speed Envelope (Post-Release)"
          subtitle={
            descentData.length > 0
              ? `Simulated canister descent magnitude (${velU}) vs illustrative safe landing guideline`
              : 'Curve populates once simulation progresses past T+38s (approaching release window)'
          }
          data={
            descentData.length > 0
              ? descentData
              : [{ timestampSec: 38, descentSpeed: 0, safeTarget: Number(convertVelocity(2.5, unitSystem).toFixed(2)) }]
          }
          yUnit={velU}
          height={240}
          showGrid={showGrid}
          series={[
            {
              key: 'descentSpeed',
              name: 'Descent Speed',
              color: '#F59E0B',
              strokeWidth: 2.2,
            },
            {
              key: 'safeTarget',
              name: 'Safe Touchdown Ref',
              color: '#10B981',
              dashed: true,
              fill: false,
              strokeWidth: 1.5,
            },
          ]}
        />
      </section>
    </div>
  );
}
