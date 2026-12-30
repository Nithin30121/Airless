import React, { useEffect, useRef, useState } from 'react';
import { Eye, Layers } from 'lucide-react';
import { DEG2RAD, rotateVecByQuat } from './orientationMath.js';

const SNAP_VIEWS = [
  { id: 'orbit', label: '3D Orbit', az: 38, el: 24, dist: 5.8 },
  { id: 'front', label: 'Front (X / Roll)', az: 0, el: 0, dist: 5.2 },
  { id: 'side', label: 'Side (Y / Pitch)', az: 90, el: 0, dist: 5.2 },
  { id: 'top', label: 'Top (Z / Yaw)', az: 0, el: 86, dist: 5.4 },
];

function shadeHex(hex, factor) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((num & 255) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

export default function CanSat3DCanvas({ quaternion }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [activeView, setActiveView] = useState('orbit');
  const [showGimbals, setShowGimbals] = useState(true);

  const cameraRef = useRef({ az: 38, el: 24, dist: 5.8 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const sizeRef = useRef({ w: 600, h: 400 });
  const quatRef = useRef(quaternion);
  const gimbalsRef = useRef(showGimbals);

  useEffect(() => {
    quatRef.current = quaternion;
  }, [quaternion]);

  useEffect(() => {
    gimbalsRef.current = showGimbals;
  }, [showGimbals]);

  const handleSnapView = (view) => {
    setActiveView(view.id);
    cameraRef.current = { az: view.az, el: view.el, dist: view.dist };
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        sizeRef.current = {
          w: Math.max(240, Math.floor(entry.contentRect.width)),
          h: Math.max(280, Math.floor(entry.contentRect.height)),
        };
      }
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let rafId = null;

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const { w, h } = sizeRef.current;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Clean light ground-station background
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);

      const cam = cameraRef.current;
      const activeQuat = quatRef.current;
      const activeGimbals = gimbalsRef.current;
      const az = cam.az * DEG2RAD;
      const el = cam.el * DEG2RAD;
      const dist = cam.dist;

      // World Z-up camera transform
      const cosAz = Math.cos(az);
      const sinAz = Math.sin(az);
      const cosEl = Math.cos(el);
      const sinEl = Math.sin(el);

      const fov = Math.min(w, h) * 0.92;

      const project = (pt) => {
        // Rotate world around Z by -az so az=0 looks along +Y toward origin
        const x1 = pt.x * cosAz - pt.y * sinAz;
        const y1 = pt.x * sinAz + pt.y * cosAz;
        const z1 = pt.z;

        // Elevation tilt around X
        const depth = y1 * cosEl + z1 * sinEl;
        const screenYWorld = -y1 * sinEl + z1 * cosEl;

        const zCam = dist - depth;
        const safeZ = Math.max(0.4, zCam);
        const scale = fov / safeZ;

        return {
          x: w / 2 + x1 * scale,
          y: h / 2 - screenYWorld * scale + 12,
          depth: zCam,
          scale,
        };
      };

      const groundZ = -1.65;

      // 1. Perspective ground grid
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      const gridLim = 2.4;
      const gridStep = 0.6;
      for (let g = -gridLim; g <= gridLim + 0.001; g += gridStep) {
        const a = project({ x: g, y: -gridLim, z: groundZ });
        const b = project({ x: g, y: gridLim, z: groundZ });
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        const c = project({ x: -gridLim, y: g, z: groundZ });
        const d = project({ x: gridLim, y: g, z: groundZ });
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }

      // 2. N/E/S/W compass ring underneath
      const ringR = 1.95;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= 64; i += 1) {
        const ang = (i / 64) * Math.PI * 2;
        const p = project({ x: Math.cos(ang) * ringR, y: Math.sin(ang) * ringR, z: groundZ });
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();

      const cardinals = [
        { label: 'N', x: 0, y: ringR + 0.28, color: '#dc2626' },
        { label: 'E', x: ringR + 0.28, y: 0, color: '#334155' },
        { label: 'S', x: 0, y: -ringR - 0.28, color: '#334155' },
        { label: 'W', x: -ringR - 0.28, y: 0, color: '#334155' },
      ];
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const c of cardinals) {
        const p = project({ x: c.x, y: c.y, z: groundZ });
        ctx.fillStyle = c.color;
        ctx.fillText(c.label, p.x, p.y);
      }

      // Soft ground shadow beneath CanSat
      const shadowP = project({ x: 0, y: 0, z: groundZ });
      ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.beginPath();
      ctx.ellipse(shadowP.x, shadowP.y, 0.7 * shadowP.scale, 0.45 * shadowP.scale * Math.max(0.25, Math.abs(sinEl) + 0.2), 0, 0, Math.PI * 2);
      ctx.fill();

      // 3. Toggleable colored gimbal rings (world-aligned references)
      const drawRing = (ptsFn, color, dashed = false) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.globalAlpha = 0.55;
        if (dashed) ctx.setLineDash([5, 4]);
        ctx.beginPath();
        for (let i = 0; i <= 60; i += 1) {
          const ang = (i / 60) * Math.PI * 2;
          const p = project(ptsFn(ang));
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.restore();
      };

      if (activeGimbals) {
        const gr = 1.48;
        // X (Roll) ring in YZ plane
        drawRing((a) => ({ x: 0, y: Math.cos(a) * gr, z: Math.sin(a) * gr }), '#e11d48', true);
        // Y (Pitch) ring in XZ plane
        drawRing((a) => ({ x: Math.cos(a) * gr, y: 0, z: Math.sin(a) * gr }), '#16a34a', true);
        // Z (Yaw) ring in XY plane
        drawRing((a) => ({ x: Math.cos(a) * gr, y: Math.sin(a) * gr, z: 0 }), '#2563eb', false);
      }

      // 4. Build CanSat 3D geometry (body cylinder, dark top cap, bottom sensor bay)
      const segs = 24;
      const bodyR = 0.52;
      const faces = [];

      const lightDir = { x: 0.45, y: 0.55, z: 0.7 };
      const lightLen = Math.hypot(lightDir.x, lightDir.y, lightDir.z);
      const lN = { x: lightDir.x / lightLen, y: lightDir.y / lightLen, z: lightDir.z / lightLen };

      const pushCylinder = (zBot, zTop, r, baseColor, addTop = false, addBot = false) => {
        for (let i = 0; i < segs; i += 1) {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 1) / segs) * Math.PI * 2;
          const midA = (a0 + a1) / 2;

          const p0 = rotateVecByQuat({ x: Math.cos(a0) * r, y: Math.sin(a0) * r, z: zBot }, activeQuat);
          const p1 = rotateVecByQuat({ x: Math.cos(a1) * r, y: Math.sin(a1) * r, z: zBot }, activeQuat);
          const p2 = rotateVecByQuat({ x: Math.cos(a1) * r, y: Math.sin(a1) * r, z: zTop }, activeQuat);
          const p3 = rotateVecByQuat({ x: Math.cos(a0) * r, y: Math.sin(a0) * r, z: zTop }, activeQuat);

          const normal = rotateVecByQuat({ x: Math.cos(midA), y: Math.sin(midA), z: 0 }, activeQuat);
          const diff = Math.max(0, normal.x * lN.x + normal.y * lN.y + normal.z * lN.z);
          const shade = 0.62 + diff * 0.45;

          const pp = [p0, p1, p2, p3].map(project);
          const avgDepth = (pp[0].depth + pp[1].depth + pp[2].depth + pp[3].depth) / 4;
          faces.push({
            pts: pp,
            depth: avgDepth,
            fill: shadeHex(baseColor, shade),
            stroke: shadeHex(baseColor, shade * 0.78),
          });
        }

        if (addTop) {
          const capPts = [];
          let sumD = 0;
          for (let i = 0; i < segs; i += 1) {
            const a = (i / segs) * Math.PI * 2;
            const p = project(rotateVecByQuat({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: zTop }, activeQuat));
            capPts.push(p);
            sumD += p.depth;
          }
          const n = rotateVecByQuat({ x: 0, y: 0, z: 1 }, activeQuat);
          const diff = Math.max(0, n.x * lN.x + n.y * lN.y + n.z * lN.z);
          faces.push({
            pts: capPts,
            depth: sumD / segs,
            fill: shadeHex(baseColor, 0.75 + diff * 0.3),
            stroke: '#0f172a',
          });
        }

        if (addBot) {
          const botPts = [];
          let sumD = 0;
          for (let i = 0; i < segs; i += 1) {
            const a = (i / segs) * Math.PI * 2;
            const p = project(rotateVecByQuat({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: zBot }, activeQuat));
            botPts.push(p);
            sumD += p.depth;
          }
          const n = rotateVecByQuat({ x: 0, y: 0, z: -1 }, activeQuat);
          const diff = Math.max(0, n.x * lN.x + n.y * lN.y + n.z * lN.z);
          faces.push({
            pts: botPts,
            depth: sumD / segs,
            fill: shadeHex(baseColor, 0.55 + diff * 0.35),
            stroke: '#1e293b',
          });
        }
      };

      // Bottom sensor bay (slate dark)
      pushCylinder(-0.82, -0.58, bodyR * 0.96, '#334155', false, true);
      // Orange main body
      pushCylinder(-0.58, 0.58, bodyR, '#f97316', false, false);
      // Dark top cap
      pushCylinder(0.58, 0.8, bodyR * 1.04, '#1e293b', true, false);

      // Painter's sort back-to-front
      faces.sort((a, b) => b.depth - a.depth);
      for (const f of faces) {
        ctx.beginPath();
        f.pts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fillStyle = f.fill;
        ctx.fill();
        ctx.strokeStyle = f.stroke;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      // 5. Antenna sticking out top cap
      const antBase = project(rotateVecByQuat({ x: 0.18, y: 0.08, z: 0.8 }, activeQuat));
      const antTip = project(rotateVecByQuat({ x: 0.18, y: 0.08, z: 1.48 }, activeQuat));
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(antBase.x, antBase.y);
      ctx.lineTo(antTip.x, antTip.y);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(antTip.x, antTip.y, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // 6. Parachute shroud lines converging upward
      const shroudApex = project(rotateVecByQuat({ x: 0, y: 0, z: 1.65 }, activeQuat));
      const anchorAngles = [0.6, 2.1, 3.7, 5.2];
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.75)';
      ctx.lineWidth = 1.25;
      for (const a of anchorAngles) {
        const anchor = project(
          rotateVecByQuat(
            { x: Math.cos(a) * bodyR * 0.92, y: Math.sin(a) * bodyR * 0.92, z: 0.8 },
            activeQuat
          )
        );
        ctx.beginPath();
        ctx.moveTo(anchor.x, anchor.y);
        ctx.lineTo(shroudApex.x, shroudApex.y);
        ctx.stroke();
      }
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(shroudApex.x, shroudApex.y, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // 7. Color-coded local axis arrows (X Roll red, Y Pitch green, Z Yaw blue)
      const origin = project({ x: 0, y: 0, z: 0 });
      const drawAxis = (dirVec, color, label) => {
        const tipW = rotateVecByQuat(dirVec, activeQuat);
        const tip = project(tipW);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(tip.x, tip.y);
        ctx.stroke();

        // Arrowhead
        const ang = Math.atan2(tip.y - origin.y, tip.x - origin.x);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(tip.x, tip.y);
        ctx.lineTo(tip.x - 10 * Math.cos(ang - 0.45), tip.y - 10 * Math.sin(ang - 0.45));
        ctx.lineTo(tip.x - 10 * Math.cos(ang + 0.45), tip.y - 10 * Math.sin(ang + 0.45));
        ctx.closePath();
        ctx.fill();

        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillText(label, tip.x + Math.cos(ang) * 14, tip.y + Math.sin(ang) * 14);
      };

      drawAxis({ x: 1.55, y: 0, z: 0 }, '#e11d48', 'X (Roll)');
      drawAxis({ x: 0, y: 1.55, z: 0 }, '#16a34a', 'Y (Pitch)');
      drawAxis({ x: 0, y: 0, z: 1.92 }, '#2563eb', 'Z (Yaw)');

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const onPointerDown = (e) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    cameraRef.current = {
      ...cameraRef.current,
      az: cameraRef.current.az - dx * 0.55,
      el: Math.max(-25, Math.min(88, cameraRef.current.el + dy * 0.45)),
    };
    setActiveView('orbit');
  };

  const onPointerUp = (e) => {
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if not captured
    }
  };

  const onWheel = (e) => {
    e.preventDefault();
    cameraRef.current = {
      ...cameraRef.current,
      dist: Math.max(3.4, Math.min(9.5, cameraRef.current.dist + e.deltaY * 0.004)),
    };
  };

  return (
    <div className="panel flex h-full flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-red-600" />
          <h3 className="text-sm font-bold text-slate-900">
            Interactive 3D CanSat Model
          </h3>
          <span className="hidden text-xs text-slate-500 sm:inline">
            (drag to orbit, scroll to zoom)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {SNAP_VIEWS.map((view) => (
            <button
              key={view.id}
              type="button"
              onClick={() => handleSnapView(view)}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                activeView === view.id
                  ? 'border-red-600 bg-red-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {view.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowGimbals((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
              showGimbals
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Gimbals
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div ref={containerRef} className="relative h-[390px] w-full flex-1 bg-slate-50 lg:h-[440px]">
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onWheel={onWheel}
          className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
          aria-label="Interactive 3D CanSat Orientation Model"
        />

        {/* Compact Legend */}
        <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-2 rounded-md border border-slate-200 bg-white/90 px-2.5 py-1.5 font-mono text-xs font-semibold shadow-sm">
          <span className="text-[#e11d48]">● X Roll</span>
          <span className="text-[#16a34a]">● Y Pitch</span>
          <span className="text-[#2563eb]">● Z Yaw</span>
        </div>
      </div>
    </div>
  );
}
