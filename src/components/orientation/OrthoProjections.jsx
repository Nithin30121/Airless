import React from 'react';

function buildAngleArcPath(cx, cy, r, deg, startOffsetDeg = -90) {
  const clamped = Math.max(-179.9, Math.min(179.9, deg));
  if (Math.abs(clamped) < 0.5) return '';
  const a0 = (startOffsetDeg * Math.PI) / 180;
  const a1 = ((startOffsetDeg + clamped) * Math.PI) / 180;
  const x0 = cx + r * Math.cos(a0);
  const y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const sweep = clamped >= 0 ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 ${sweep} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

function ProjectionCard({ title, axisLabel, color, angleDeg, children }) {
  const formatted = `${angleDeg >= 0 ? '+' : ''}${angleDeg.toFixed(1)}°`;
  return (
    <div className="panel flex flex-col p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: color }}
          />
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        </div>
        <span
          className="telemetry-num rounded-md border px-2 py-0.5 text-sm font-bold"
          style={{
            color,
            borderColor: `${color}55`,
            backgroundColor: `${color}12`,
          }}
        >
          {formatted}
        </span>
      </div>
      <div className="flex items-center justify-center rounded-md border border-slate-200 bg-slate-50 py-2">
        {children}
      </div>
      <div className="mt-2 text-center font-mono text-xs font-medium text-slate-600">
        {axisLabel}
      </div>
    </div>
  );
}

function CanSatSideSilhouette({ color }) {
  return (
    <g>
      {/* Parachute shroud lines */}
      <line x1="-16" y1="-28" x2="0" y2="-56" stroke="#64748b" strokeWidth="1.2" />
      <line x1="16" y1="-28" x2="0" y2="-56" stroke="#64748b" strokeWidth="1.2" />
      <circle cx="0" cy="-56" r="2.2" fill="#475569" />
      {/* Antenna */}
      <line x1="7" y1="-29" x2="7" y2="-46" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
      <circle cx="7" cy="-47" r="2" fill={color} />
      {/* Main orange CanSat body */}
      <rect x="-18" y="-22" width="36" height="44" rx="3" fill="#ea580c" stroke="#9a3412" strokeWidth="1.5" />
      {/* Vertical stripe */}
      <rect x="-5" y="-22" width="10" height="44" fill="#fb923c" opacity="0.5" />
      {/* Dark top cap */}
      <rect x="-19" y="-29" width="38" height="8" rx="2" fill="#1e293b" />
      {/* Bottom sensor bay */}
      <rect x="-18" y="21" width="36" height="9" rx="2" fill="#334155" />
      <circle cx="-8" cy="25.5" r="2.2" fill="#94a3b8" />
      <circle cx="0" cy="25.5" r="2.2" fill={color} />
      <circle cx="8" cy="25.5" r="2.2" fill="#94a3b8" />
    </g>
  );
}

export default function OrthoProjections({ roll, pitch, yaw }) {
  const cx = 100;
  const cy = 86;
  const arcR = 54;

  const rollArc = buildAngleArcPath(cx, cy, arcR, roll, -90);
  const pitchArc = buildAngleArcPath(cx, cy, arcR, pitch, -90);
  const yawArc = buildAngleArcPath(cx, cy, arcR, yaw, -90);

  return (
    <section
      aria-label="2D Orthographic Axis Projections"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      {/* Front View: X / Roll */}
      <ProjectionCard
        title="Front View — X / Roll"
        axisLabel="Local X-axis (wing-to-wing bank)"
        color="#e11d48"
        angleDeg={roll}
      >
        <svg viewBox="0 0 200 172" className="h-44 w-full max-w-[230px]" role="img" aria-label={`Front view roll ${roll.toFixed(1)} degrees`}>
          {/* Dashed reference crosshairs */}
          <line x1="16" y1={cy} x2="184" y2={cy} stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
          <line x1={cx} y1="12" x2={cx} y2="160" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx={cx} cy={cy} r={arcR} fill="none" stroke="#e2e8f0" strokeWidth="1.2" />
          {/* Colored angle arc */}
          {rollArc && (
            <path d={rollArc} fill="none" stroke="#e11d48" strokeWidth="3.2" strokeLinecap="round" />
          )}
          {/* Zero reference tick */}
          <line x1={cx} y1={cy - arcR - 5} x2={cx} y2={cy - arcR + 5} stroke="#475569" strokeWidth="1.5" />
          <text x={cx + 6} y="22" fontSize="10" fill="#475569" fontFamily="JetBrains Mono">0°</text>
          {/* Rotated CanSat silhouette */}
          <g transform={`translate(${cx}, ${cy}) rotate(${roll})`}>
            <CanSatSideSilhouette color="#e11d48" />
          </g>
        </svg>
      </ProjectionCard>

      {/* Side View: Y / Pitch */}
      <ProjectionCard
        title="Side View — Y / Pitch"
        axisLabel="Local Y-axis (nose up / down tilt)"
        color="#16a34a"
        angleDeg={pitch}
      >
        <svg viewBox="0 0 200 172" className="h-44 w-full max-w-[230px]" role="img" aria-label={`Side view pitch ${pitch.toFixed(1)} degrees`}>
          <line x1="16" y1={cy} x2="184" y2={cy} stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
          <line x1={cx} y1="12" x2={cx} y2="160" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx={cx} cy={cy} r={arcR} fill="none" stroke="#e2e8f0" strokeWidth="1.2" />
          {pitchArc && (
            <path d={pitchArc} fill="none" stroke="#16a34a" strokeWidth="3.2" strokeLinecap="round" />
          )}
          <line x1={cx} y1={cy - arcR - 5} x2={cx} y2={cy - arcR + 5} stroke="#475569" strokeWidth="1.5" />
          <text x={cx + 6} y="22" fontSize="10" fill="#475569" fontFamily="JetBrains Mono">0°</text>
          <g transform={`translate(${cx}, ${cy}) rotate(${pitch})`}>
            <CanSatSideSilhouette color="#16a34a" />
          </g>
        </svg>
      </ProjectionCard>

      {/* Top View: Z / Yaw */}
      <ProjectionCard
        title="Top View — Z / Yaw"
        axisLabel="Local Z-axis (heading rotation)"
        color="#2563eb"
        angleDeg={yaw}
      >
        <svg viewBox="0 0 200 172" className="h-44 w-full max-w-[230px]" role="img" aria-label={`Top view yaw ${yaw.toFixed(1)} degrees`}>
          <line x1="16" y1={cy} x2="184" y2={cy} stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
          <line x1={cx} y1="12" x2={cx} y2="160" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx={cx} cy={cy} r={arcR} fill="none" stroke="#e2e8f0" strokeWidth="1.2" />
          {yawArc && (
            <path d={yawArc} fill="none" stroke="#2563eb" strokeWidth="3.2" strokeLinecap="round" />
          )}
          <text x={cx - 4} y="22" fontSize="10" fill="#475569" fontFamily="JetBrains Mono" fontWeight="700">N</text>
          <text x="172" y={cy + 3} fontSize="10" fill="#475569" fontFamily="JetBrains Mono">E</text>
          <text x={cx - 4} y="160" fontSize="10" fill="#475569" fontFamily="JetBrains Mono">S</text>
          <text x="16" y={cy + 3} fontSize="10" fill="#475569" fontFamily="JetBrains Mono">W</text>
          {/* Top-down circular CanSat */}
          <g transform={`translate(${cx}, ${cy}) rotate(${yaw})`}>
            <circle cx="0" cy="0" r="30" fill="#ea580c" stroke="#9a3412" strokeWidth="2" />
            <circle cx="0" cy="0" r="24" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
            {/* Heading arrow */}
            <line x1="0" y1="0" x2="0" y2="-42" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
            <polygon points="0,-48 -6,-36 6,-36" fill="#2563eb" />
            {/* Antenna dot */}
            <circle cx="10" cy="-8" r="3.5" fill="#94a3b8" stroke="#ffffff" strokeWidth="1" />
            {/* Shroud anchor dots */}
            <circle cx="-14" cy="-14" r="2" fill="#e2e8f0" />
            <circle cx="14" cy="-14" r="2" fill="#e2e8f0" />
            <circle cx="-14" cy="14" r="2" fill="#e2e8f0" />
            <circle cx="14" cy="14" r="2" fill="#e2e8f0" />
          </g>
        </svg>
      </ProjectionCard>
    </section>
  );
}
