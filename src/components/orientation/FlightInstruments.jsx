import React from 'react';
import { RotateCcw, RotateCw } from 'lucide-react';
import { wrap360 } from './orientationMath.js';

export default function FlightInstruments({ roll, pitch, yaw, gz }) {
  const heading = wrap360(yaw);
  const spinning = Math.abs(gz) > 10;
  const spinDir = gz >= 0 ? 'CW' : 'CCW';

  // Pitch ladder offset (2.2 px per degree)
  const pitchOffset = Math.max(-55, Math.min(55, pitch * 1.6));
  const pitchMarks = [-30, -20, -10, 10, 20, 30];

  return (
    <div className="flex flex-col gap-4">
      {/* Artificial Horizon (Attitude Indicator) */}
      <div className="panel flex flex-col p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Artificial Horizon</h3>
          <span className="telemetry-num text-xs font-semibold text-slate-600">
            R {roll.toFixed(0)}° / P {pitch.toFixed(0)}°
          </span>
        </div>
        <div className="flex items-center justify-center rounded-md border border-slate-200 bg-slate-50 py-3">
          <svg viewBox="0 0 200 200" className="h-44 w-44" role="img" aria-label="Artificial Horizon Attitude Indicator">
            <defs>
              <clipPath id="horizon-clip">
                <circle cx="100" cy="100" r="82" />
              </clipPath>
            </defs>

            {/* Outer bezel */}
            <circle cx="100" cy="100" r="88" fill="#1e293b" stroke="#475569" strokeWidth="2" />

            {/* Moving sky & ground */}
            <g clipPath="url(#horizon-clip)">
              <g transform={`translate(100, 100) rotate(${-roll}) translate(0, ${pitchOffset})`}>
                {/* Sky */}
                <rect x="-180" y="-220" width="360" height="220" fill="#2563eb" />
                {/* Ground */}
                <rect x="-180" y="0" width="360" height="220" fill="#9a3412" />
                {/* Horizon line */}
                <line x1="-180" y1="0" x2="180" y2="0" stroke="#ffffff" strokeWidth="2.5" />
                {/* Pitch ladder */}
                {pitchMarks.map((deg) => {
                  const y = -deg * 1.6;
                  const halfW = Math.abs(deg) === 20 ? 22 : Math.abs(deg) === 30 ? 28 : 16;
                  return (
                    <g key={deg}>
                      <line x1={-halfW} y1={y} x2={halfW} y2={y} stroke="#ffffff" strokeWidth="1.6" />
                      <text
                        x={halfW + 5}
                        y={y + 3}
                        fontSize="9"
                        fill="#ffffff"
                        fontFamily="JetBrains Mono"
                      >
                        {Math.abs(deg)}
                      </text>
                      <text
                        x={-halfW - 18}
                        y={y + 3}
                        fontSize="9"
                        fill="#ffffff"
                        fontFamily="JetBrains Mono"
                      >
                        {Math.abs(deg)}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Top bank ticks */}
              {[-60, -45, -30, -15, 0, 15, 30, 45, 60].map((a) => (
                <g key={a} transform={`translate(100, 100) rotate(${a})`}>
                  <line
                    x1="0"
                    y1="-82"
                    x2="0"
                    y2={a === 0 || Math.abs(a) === 30 || Math.abs(a) === 60 ? '-72' : '-76'}
                    stroke={a === 0 ? '#facc15' : '#ffffff'}
                    strokeWidth={a === 0 ? '2.5' : '1.4'}
                  />
                </g>
              ))}
            </g>

            {/* Fixed CanSat reticle */}
            <g stroke="#facc15" strokeWidth="3" fill="none" strokeLinecap="round">
              <path d="M 58 100 L 82 100 L 82 108" />
              <path d="M 142 100 L 118 100 L 118 108" />
              <circle cx="100" cy="100" r="3" fill="#facc15" />
            </g>
          </svg>
        </div>
      </div>

      {/* Compass / Heading Dial */}
      <div className="panel flex flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">Compass / Heading</h3>
          <span className="telemetry-num text-sm font-bold text-blue-700">
            {heading.toFixed(0).padStart(3, '0')}°
          </span>
        </div>

        <div className="flex items-center justify-center rounded-md border border-slate-200 bg-slate-50 py-3">
          <svg viewBox="0 0 200 200" className="h-44 w-44" role="img" aria-label={`Compass heading ${heading.toFixed(0)} degrees`}>
            <circle cx="100" cy="100" r="88" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2.5" />
            <circle cx="100" cy="100" r="78" fill="none" stroke="#e2e8f0" strokeWidth="1" />

            {/* Tick marks */}
            {Array.from({ length: 36 }).map((_, i) => {
              const ang = i * 10;
              const isMajor = ang % 90 === 0;
              const isMid = ang % 30 === 0;
              return (
                <line
                  key={ang}
                  x1="100"
                  y1={isMajor ? '16' : isMid ? '18' : '21'}
                  x2="100"
                  y2="27"
                  stroke={ang === 0 ? '#dc2626' : isMajor ? '#0f172a' : '#64748b'}
                  strokeWidth={isMajor ? '2.5' : '1.2'}
                  transform={`rotate(${ang}, 100, 100)`}
                />
              );
            })}

            {/* Cardinal labels */}
            <text x="100" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill="#dc2626" fontFamily="JetBrains Mono">N</text>
            <text x="162" y="104" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155" fontFamily="JetBrains Mono">E</text>
            <text x="100" y="168" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155" fontFamily="JetBrains Mono">S</text>
            <text x="38" y="104" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155" fontFamily="JetBrains Mono">W</text>

            {/* Rotating heading needle */}
            <g transform={`translate(100, 100) rotate(${heading})`}>
              <polygon points="0,-56 -8,4 8,4" fill="#2563eb" />
              <polygon points="0,42 -6,4 6,4" fill="#94a3b8" />
              <circle cx="0" cy="0" r="6" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
            </g>
          </svg>
        </div>

        {/* Spin-direction indicator when |gz| > 10°/s */}
        <div
          className={`mt-2 flex items-center justify-center gap-2 rounded-md border px-3 py-1.5 text-xs font-bold ${
            spinning
              ? 'border-amber-300 bg-amber-50 text-amber-900'
              : 'border-slate-200 bg-slate-50 text-slate-600'
          }`}
        >
          {spinning ? (
            <>
              {gz >= 0 ? <RotateCw className="h-4 w-4 text-amber-700" /> : <RotateCcw className="h-4 w-4 text-amber-700" />}
              <span>
                SPINNING {spinDir} ({gz >= 0 ? '+' : ''}{gz.toFixed(1)} °/s)
              </span>
            </>
          ) : (
            <span>No Significant Spin (|gz| ≤ 10 °/s)</span>
          )}
        </div>
      </div>
    </div>
  );
}
