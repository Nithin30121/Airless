import React from 'react';
import {
  altitudeUnit,
  convertAltitude,
  convertVelocity,
  velocityUnit,
} from '../utils/formatters.js';

/**
 * Interactive SVG altitude & two-stage recovery visualizer (display-only simulation).
 */
export default function CanisterVisualizer({ frame, unitSystem = 'metric' }) {
  const maxAlt = 130;
  const plotTop = 34;
  const plotBottom = 278;
  const plotHeight = plotBottom - plotTop;

  const altToY = (alt) =>
    plotBottom - (Math.max(0, Math.min(maxAlt, alt)) / maxAlt) * plotHeight;

  const droneY = altToY(frame.droneAltitudeM);
  const payloadY = altToY(frame.altitudeM);
  const targetY = altToY(120);

  const { drogueDeployed, mainDeployed, payloadReleased, landed } = frame.recovery;
  const droneX = payloadReleased ? 92 : 175;
  const payloadX = 175;

  return (
    <div className="panel corner-ticks flex h-full flex-col p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-semibold tracking-wide text-slate-100">
            Live Recovery Profile
          </h3>
          <p className="text-[11px] text-slate-400">
            Simulated vertical column (0–120 m) • Display only
          </p>
        </div>
        <span className="rounded border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
          {frame.payloadStatus}
        </span>
      </div>

      <div className="relative flex-1 overflow-hidden rounded-lg border border-line/80 bg-[#050A14]">
        <svg viewBox="0 0 280 310" className="h-full min-h-[280px] w-full">
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0C1C38" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#040812" stopOpacity="0.95" />
            </linearGradient>
            <radialGradient id="chuteMainGlow" cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.1" />
            </radialGradient>
            <radialGradient id="chuteDrogueGlow" cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.1" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="280" height="310" fill="url(#skyGrad)" />

          {/* Altitude reference gridlines */}
          {[0, 30, 60, 90, 120].map((alt) => {
            const y = altToY(alt);
            return (
              <g key={alt}>
                <line
                  x1="46"
                  y1={y}
                  x2="262"
                  y2={y}
                  stroke={alt === 120 ? '#22D3EE' : '#1E2F4D'}
                  strokeDasharray={alt === 120 ? '4 3' : '2 4'}
                  strokeWidth={alt === 120 ? 1.2 : 0.9}
                  opacity={alt === 120 ? 0.85 : 0.6}
                />
                <text
                  x="40"
                  y={alt === 0 ? y - 4 : y + 3}
                  textAnchor="end"
                  fill={alt === 120 ? '#22D3EE' : '#64748B'}
                  fontSize="9"
                  fontFamily="JetBrains Mono"
                >
                  {Math.round(convertAltitude(alt, unitSystem))}
                  {altitudeUnit(unitSystem)}
                </text>
              </g>
            );
          })}

          {/* Target label */}
          <text
            x="258"
            y={targetY - 6}
            textAnchor="end"
            fill="#22D3EE"
            fontSize="8"
            fontFamily="JetBrains Mono"
            opacity="0.9"
          >
            TARGET RELEASE ALT
          </text>

          {/* Ground plane */}
          <rect x="0" y={plotBottom} width="280" height="32" fill="#0B1320" />
          <line x1="0" y1={plotBottom} x2="280" y2={plotBottom} stroke="#10B981" strokeWidth="1.5" opacity="0.65" />
          <text
            x="140"
            y={plotBottom + 19}
            textAnchor="middle"
            fill="#64748B"
            fontSize="9"
            fontFamily="JetBrains Mono"
          >
            GROUND LEVEL • SIMULATED RANGE ALPHA
          </text>

          {/* Drop guide line */}
          <line
            x1={payloadX}
            y1={targetY}
            x2={payloadX}
            y2={plotBottom}
            stroke="#38BDF8"
            strokeWidth="1"
            strokeDasharray="3 4"
            opacity="0.28"
          />

          {/* Carrier Drone */}
          <g transform={`translate(${droneX}, ${droneY - 16})`}>
            <line x1="-22" y1="0" x2="22" y2="0" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="-26" y1="-4" x2="-14" y2="-4" stroke="#22D3EE" strokeWidth="2" />
            <line x1="14" y1="-4" x2="26" y2="-4" stroke="#22D3EE" strokeWidth="2" />
            <rect x="-8" y="-3" width="16" height="7" rx="2" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.4" />
            <circle cx="0" cy="0.5" r="1.5" fill="#10B981" />
            <text
              x="0"
              y="-10"
              textAnchor="middle"
              fill="#7DD3FC"
              fontSize="8"
              fontFamily="JetBrains Mono"
            >
              DRONE
            </text>
          </g>

          {/* Payload Canister + Parachute Canopies */}
          <g transform={`translate(${payloadX}, ${payloadY})`}>
            {/* Main Canopy (Stage 2) */}
            {mainDeployed && !landed && (
              <g transform="translate(0, -46)">
                <g className="canopy-sway">
                  <path
                    d="M-30,10 C-30,-16 30,-16 30,10 Z"
                    fill="url(#chuteMainGlow)"
                    stroke="#34D399"
                    strokeWidth="1.8"
                  />
                  <line x1="-26" y1="10" x2="-4" y2="36" stroke="#34D399" strokeWidth="1" opacity="0.75" />
                  <line x1="0" y1="10" x2="0" y2="36" stroke="#34D399" strokeWidth="1" opacity="0.75" />
                  <line x1="26" y1="10" x2="4" y2="36" stroke="#34D399" strokeWidth="1" opacity="0.75" />
                </g>
              </g>
            )}

            {/* Drogue Canopy (Stage 1) */}
            {drogueDeployed && !mainDeployed && !landed && (
              <g transform="translate(0, -34)">
                <g className="canopy-sway">
                  <path
                    d="M-16,8 C-16,-9 16,-9 16,8 Z"
                    fill="url(#chuteDrogueGlow)"
                    stroke="#A78BFA"
                    strokeWidth="1.7"
                  />
                  <line x1="-13" y1="8" x2="-3" y2="24" stroke="#A78BFA" strokeWidth="1" opacity="0.8" />
                  <line x1="13" y1="8" x2="3" y2="24" stroke="#A78BFA" strokeWidth="1" opacity="0.8" />
                </g>
              </g>
            )}

            {/* Tether line when attached */}
            {!payloadReleased && (
              <line x1="0" y1="-12" x2="0" y2="-8" stroke="#F59E0B" strokeWidth="1.8" />
            )}

            {/* Cylindrical Canister */}
            <rect
              x="-7"
              y="-10"
              width="14"
              height="18"
              rx="3"
              fill={landed ? '#064E3B' : '#0F172A'}
              stroke={landed ? '#10B981' : payloadReleased ? '#F59E0B' : '#22D3EE'}
              strokeWidth="1.8"
            />
            <line
              x1="-7"
              y1="-3"
              x2="7"
              y2="-3"
              stroke={landed ? '#34D399' : '#38BDF8'}
              strokeWidth="1"
              opacity="0.7"
            />
            <circle cx="0" cy="2" r="1.8" fill={landed ? '#34D399' : '#22D3EE'} />

            {/* Live callout */}
            <g transform="translate(22, -6)">
              <rect x="0" y="-10" width="66" height="22" rx="4" fill="#0B1322" stroke="#1E3A5F" strokeWidth="1" />
              <text x="5" y="0" fill="#E2E8F0" fontSize="8.5" fontFamily="JetBrains Mono" fontWeight="600">
                {convertAltitude(frame.altitudeM, unitSystem).toFixed(1)} {altitudeUnit(unitSystem)}
              </text>
              <text x="5" y="9" fill="#94A3B8" fontSize="7.5" fontFamily="JetBrains Mono">
                {convertVelocity(frame.verticalVelocityMps, unitSystem).toFixed(1)} {velocityUnit(unitSystem)}
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Quick legend */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          Canister
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-violet-400" />
          Drogue (S1)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Main (S2)
        </span>
      </div>
    </div>
  );
}
