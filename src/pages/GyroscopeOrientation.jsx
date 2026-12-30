import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileSpreadsheet,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import CanSat3DCanvas from '../components/orientation/CanSat3DCanvas.jsx';
import FlightInstruments from '../components/orientation/FlightInstruments.jsx';
import OrthoProjections from '../components/orientation/OrthoProjections.jsx';
import {
  computeTotalTiltDeg,
  eulerDegToQuaternion,
  getOrientationStatus,
  integrateGyroStep,
  parseOrientationCsv,
  quaternionToEulerDeg,
  wrap180,
} from '../components/orientation/orientationMath.js';

const PRESETS = [
  { id: 'nominal', label: 'Nominal Descent', roll: 2, pitch: -3, yaw: 15, gx: 1.2, gy: -0.8, gz: 4.5 },
  { id: 'gust', label: 'Wind Gust', roll: 26, pitch: -18, yaw: 62, gx: 38.0, gy: -24.5, gz: 22.0 },
  { id: 'spin', label: 'Parachute Spin', roll: 14, pitch: 11, yaw: 110, gx: 12.0, gy: -9.5, gz: 96.0 },
  { id: 'tumble', label: 'Free-Fall Tumble', roll: -58, pitch: 42, yaw: -135, gx: 145.0, gy: -112.0, gz: 184.0 },
];

export default function GyroscopeOrientation({
  frame,
  dataSourceMode = 'demo',
  isRunning = false,
}) {
  // 'telemetry' (follows live/demo stream) | 'manual' (sliders/presets/sim spin) | 'csv' (CSV replay)
  const [inputMode, setInputMode] = useState('telemetry');

  const [roll, setRoll] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [yaw, setYaw] = useState(0);
  const [gx, setGx] = useState(0);
  const [gy, setGy] = useState(0);
  const [gz, setGz] = useState(0);

  const [isSpinSim, setIsSpinSim] = useState(false);

  // CSV replay state
  const [csvFrames, setCsvFrames] = useState([]);
  const [csvMode, setCsvMode] = useState(null);
  const [csvFileName, setCsvFileName] = useState('');
  const [csvError, setCsvError] = useState('');
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replayIndex, setReplayIndex] = useState(0);
  const fileInputRef = useRef(null);

  // Refs for smooth telemetry integration
  const liveQuatRef = useRef({ w: 1, x: 0, y: 0, z: 0 });
  const lastFrameTimeRef = useRef(null);

  const quaternion = useMemo(
    () => eulerDegToQuaternion(roll, pitch, yaw),
    [roll, pitch, yaw]
  );
  const tiltDeg = useMemo(() => computeTotalTiltDeg(quaternion), [quaternion]);
  const status = useMemo(
    () => getOrientationStatus(tiltDeg, gx, gy, gz),
    [tiltDeg, gx, gy, gz]
  );

  // Follow live/demo telemetry stream when inputMode === 'telemetry'
  useEffect(() => {
    if (inputMode !== 'telemetry' || !frame) return;

    const frameGx = Number.isFinite(Number(frame.gyroX)) ? Number(frame.gyroX) : 0;
    const frameGy = Number.isFinite(Number(frame.gyroY)) ? Number(frame.gyroY) : 0;
    const frameGz = Number.isFinite(Number(frame.gyroZ)) ? Number(frame.gyroZ) : 0;
    const tSec = Number(frame.timestampSec) || 0;

    setGx(frameGx);
    setGy(frameGy);
    setGz(frameGz);

    // If simulation was reset back to t=0, reset attitude cleanly
    if (tSec === 0 && lastFrameTimeRef.current !== null && lastFrameTimeRef.current > 0.5) {
      liveQuatRef.current = { w: 1, x: 0, y: 0, z: 0 };
      setRoll(0);
      setPitch(0);
      setYaw(0);
      lastFrameTimeRef.current = 0;
      return;
    }

    const prevT = lastFrameTimeRef.current;
    lastFrameTimeRef.current = tSec;

    if (prevT === null || (!isRunning && dataSourceMode === 'demo')) {
      return;
    }

    const rawDt = tSec - prevT;
    if (rawDt <= 0 || rawDt > 10) return;

    // Integrate live gyro rates via quaternion (no gimbal lock).
    // In demo mode, boost angular gain slightly so subtle simulated motion is clearly visible.
    const gain = dataSourceMode === 'demo' ? 6.0 : 1.0;
    const nextQ = integrateGyroStep(
      liveQuatRef.current,
      frameGx * gain,
      frameGy * gain,
      frameGz * gain,
      rawDt
    );
    liveQuatRef.current = nextQ;
    const euler = quaternionToEulerDeg(nextQ);
    setRoll(euler.roll);
    setPitch(euler.pitch);
    setYaw(euler.yaw);
  }, [inputMode, frame, isRunning, dataSourceMode]);

  // Continuous "Simulate Spin" loop
  useEffect(() => {
    if (!isSpinSim) return undefined;
    let lastTs = performance.now();
    let rafId = null;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      setRoll((r) => wrap180(r + Math.sin(now * 0.0014) * 28 * dt));
      setPitch((p) => Math.max(-89, Math.min(89, p + Math.cos(now * 0.0011) * 18 * dt)));
      setYaw((y) => wrap180(y + 52 * dt));
      setGx(Math.sin(now * 0.0014) * 28);
      setGy(Math.cos(now * 0.0011) * 18);
      setGz(52);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isSpinSim]);

  // CSV replay playback loop
  useEffect(() => {
    if (!replayPlaying || csvFrames.length === 0) return undefined;
    const timer = setInterval(() => {
      setReplayIndex((idx) => {
        const next = idx + 1;
        if (next >= csvFrames.length) {
          setReplayPlaying(false);
          return idx;
        }
        return next;
      });
    }, 180);
    return () => clearInterval(timer);
  }, [replayPlaying, csvFrames.length]);

  // Sync current state from active CSV replay frame
  useEffect(() => {
    if (inputMode !== 'csv' || csvFrames.length === 0) return;
    const f = csvFrames[Math.max(0, Math.min(csvFrames.length - 1, replayIndex))];
    if (!f) return;
    setRoll(f.roll);
    setPitch(f.pitch);
    setYaw(f.yaw);
    setGx(f.gx);
    setGy(f.gy);
    setGz(f.gz);
  }, [inputMode, csvFrames, replayIndex]);

  const handleReset = () => {
    setIsSpinSim(false);
    setReplayPlaying(false);
    liveQuatRef.current = { w: 1, x: 0, y: 0, z: 0 };
    lastFrameTimeRef.current = null;
    setRoll(0);
    setPitch(0);
    setYaw(0);
    setGx(0);
    setGy(0);
    setGz(0);
  };

  const applyPreset = (preset) => {
    setInputMode('manual');
    setIsSpinSim(false);
    setReplayPlaying(false);
    setRoll(preset.roll);
    setPitch(preset.pitch);
    setYaw(preset.yaw);
    setGx(preset.gx);
    setGy(preset.gy);
    setGz(preset.gz);
  };

  const handleCsvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const parsed = parseOrientationCsv(text);
      if (!parsed.ok) {
        setCsvError(parsed.error);
        setCsvFrames([]);
        setCsvMode(null);
        setCsvFileName('');
        setReplayPlaying(false);
        return;
      }
      setInputMode('csv');
      setIsSpinSim(false);
      setReplayPlaying(false);
      setCsvError('');
      setCsvFrames(parsed.frames);
      setCsvMode(parsed.mode);
      setCsvFileName(file.name);
      setReplayIndex(0);
    };
    reader.readAsText(file);
  };

  const handleClearCsv = () => {
    setReplayPlaying(false);
    setCsvFrames([]);
    setCsvMode(null);
    setCsvFileName('');
    setCsvError('');
    setReplayIndex(0);
    setInputMode('telemetry');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const activeCsvFrame = csvFrames[replayIndex];

  return (
    <div className="space-y-5">
      {/* Header Status Strip */}
      <section className="panel flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Gyroscope Orientation
          </h2>
          <p className="text-sm text-slate-600">
            {inputMode === 'telemetry'
              ? dataSourceMode === 'live'
                ? 'Following live WebSocket gyroscope stream (gx, gy, gz)'
                : isRunning
                ? 'Following demo telemetry stream — click START/PAUSE in top bar to control'
                : 'Telemetry paused — click START in top bar to rotate with incoming data'
              : inputMode === 'csv'
              ? 'Replaying uploaded CSV telemetry file'
              : 'Manual attitude & preset inspection mode'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Source mode toggle */}
          <div className="inline-flex items-center rounded-md border border-slate-300 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => {
                setIsSpinSim(false);
                setReplayPlaying(false);
                lastFrameTimeRef.current = frame?.timestampSec ?? null;
                setInputMode('telemetry');
              }}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-bold transition ${
                inputMode === 'telemetry'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              Follow Telemetry
            </button>
            <button
              type="button"
              onClick={() => {
                setReplayPlaying(false);
                setInputMode('manual');
              }}
              className={`rounded px-2.5 py-1 text-xs font-bold transition ${
                inputMode === 'manual'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              Manual
            </button>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-sm font-bold ${status.badgeClass}`}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${status.dotClass}`} />
            {status.label}
          </span>
          <span className="telemetry-num rounded-md border border-slate-300 bg-slate-50 px-3 py-1 text-sm font-bold text-slate-900">
            Tilt: {tiltDeg.toFixed(1)}°
          </span>
        </div>
      </section>

      {/* 1. Top Row: 2D Orthographic Axis Projections */}
      <OrthoProjections roll={roll} pitch={pitch} yaw={yaw} />

      {/* 2. Main Row: Interactive 3D CanSat + 2D Flight Instruments */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <CanSat3DCanvas quaternion={quaternion} />
        </div>
        <div className="xl:col-span-4">
          <FlightInstruments roll={roll} pitch={pitch} yaw={yaw} gz={gz} />
        </div>
      </section>

      {/* 3. Controls, Presets & Readouts */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Interactive Sliders + Presets */}
        <div className="panel p-4 sm:p-5 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">
              Manual Attitude Controls
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setInputMode('manual');
                  setReplayPlaying(false);
                  setIsSpinSim((v) => !v);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-semibold transition ${
                  isSpinSim
                    ? 'border-amber-500 bg-amber-100 text-amber-900 hover:bg-amber-200'
                    : 'border-red-600 bg-red-600 text-white hover:bg-red-700'
                }`}
              >
                {isSpinSim ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isSpinSim ? 'Pause Spin' : 'Simulate Spin'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:border-slate-500 hover:bg-slate-100"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Zero
              </button>
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-sm font-semibold">
                <label htmlFor="slider-roll" className="text-[#e11d48]">
                  Roll (X-Axis)
                </label>
                <span className="telemetry-num text-slate-900">{roll.toFixed(1)}°</span>
              </div>
              <input
                id="slider-roll"
                type="range"
                min={-180}
                max={180}
                step={0.5}
                value={roll}
                onChange={(e) => {
                  setInputMode('manual');
                  setIsSpinSim(false);
                  setRoll(Number(e.target.value));
                }}
                className="h-2 w-full cursor-pointer accent-[#e11d48]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-sm font-semibold">
                <label htmlFor="slider-pitch" className="text-[#16a34a]">
                  Pitch (Y-Axis)
                </label>
                <span className="telemetry-num text-slate-900">{pitch.toFixed(1)}°</span>
              </div>
              <input
                id="slider-pitch"
                type="range"
                min={-89}
                max={89}
                step={0.5}
                value={pitch}
                onChange={(e) => {
                  setInputMode('manual');
                  setIsSpinSim(false);
                  setPitch(Number(e.target.value));
                }}
                className="h-2 w-full cursor-pointer accent-[#16a34a]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-sm font-semibold">
                <label htmlFor="slider-yaw" className="text-[#2563eb]">
                  Yaw (Z-Axis)
                </label>
                <span className="telemetry-num text-slate-900">{yaw.toFixed(1)}°</span>
              </div>
              <input
                id="slider-yaw"
                type="range"
                min={-180}
                max={180}
                step={0.5}
                value={yaw}
                onChange={(e) => {
                  setInputMode('manual');
                  setIsSpinSim(false);
                  setYaw(Number(e.target.value));
                }}
                className="h-2 w-full cursor-pointer accent-[#2563eb]"
              />
            </div>
          </div>

          {/* Flight Presets */}
          <div className="mt-5 border-t border-slate-200 pt-4">
            <div className="mb-2.5 text-sm font-bold text-slate-800">
              Flight Presets
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-center text-xs font-bold text-slate-800 transition hover:border-red-500 hover:bg-red-50 hover:text-red-700"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quaternion & Angular Velocity Readout */}
        <div className="panel p-4 sm:p-5 xl:col-span-5">
          <h3 className="mb-3 text-base font-bold text-slate-900">
            Quaternion &amp; Angular Velocity
          </h3>

          <div className="space-y-4">
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                Unit Quaternion (ZYX Intrinsic — No Gimbal Lock)
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  { label: 'qw', val: quaternion.w },
                  { label: 'qx', val: quaternion.x },
                  { label: 'qy', val: quaternion.y },
                  { label: 'qz', val: quaternion.z },
                ].map((q) => (
                  <div key={q.label} className="rounded-md border border-slate-200 bg-slate-50 p-2.5 text-center">
                    <div className="font-mono text-xs font-semibold text-slate-500">{q.label}</div>
                    <div className="telemetry-num mt-0.5 text-base font-bold text-slate-900">
                      {q.val.toFixed(4)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                Angular Velocity (°/s)
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label: 'gx', val: gx, color: 'text-[#e11d48]' },
                  { label: 'gy', val: gy, color: 'text-[#16a34a]' },
                  { label: 'gz', val: gz, color: 'text-[#2563eb]' },
                ].map((g) => (
                  <div key={g.label} className="rounded-md border border-slate-200 bg-slate-50 p-2.5 text-center">
                    <div className={`font-mono text-xs font-bold ${g.color}`}>{g.label}</div>
                    <div className="telemetry-num mt-0.5 text-base font-bold text-slate-900">
                      {g.val >= 0 ? `+${g.val.toFixed(1)}` : g.val.toFixed(1)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm">
              <span className="font-semibold text-slate-700">Total Tilt from Vertical</span>
              <span className="telemetry-num text-lg font-bold text-slate-900">
                {tiltDeg.toFixed(1)}°
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CSV Telemetry Replay */}
      <section className="panel p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-red-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                CSV Telemetry Replay
              </h3>
              <p className="text-xs text-slate-600">
                Upload columns like <code className="rounded bg-slate-100 px-1">timestamp,roll,pitch,yaw</code> or{' '}
                <code className="rounded bg-slate-100 px-1">t,gx,gy,gz</code> (gyro rates are quaternion-integrated over dt)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              id="csv-orientation-upload"
              name="csv-orientation-upload"
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-900 bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white hover:border-red-600 hover:bg-red-600"
            >
              <Upload className="h-4 w-4" />
              Upload CSV
            </button>
            {csvFrames.length > 0 && (
              <button
                type="button"
                onClick={handleClearCsv}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:border-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
                Clear
              </button>
            )}
          </div>
        </div>

        {csvError && (
          <div className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">
            {csvError}
          </div>
        )}

        {csvFrames.length > 0 && (
          <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-900">{csvFileName}</span>
                <span className="rounded border border-slate-300 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                  {csvMode === 'gyro-integrated' ? 'Gyro Integrated (dt)' : 'Euler Angles'}
                </span>
              </div>
              <div className="telemetry-num text-sm font-semibold text-slate-700">
                Frame {replayIndex + 1} / {csvFrames.length} • t = {activeCsvFrame?.timestamp ?? '—'}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setInputMode('csv');
                  setIsSpinSim(false);
                  if (replayIndex >= csvFrames.length - 1) setReplayIndex(0);
                  setReplayPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-red-600 bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                {replayPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {replayPlaying ? 'Pause' : 'Play'}
              </button>

              <input
                aria-label="CSV Replay Frame Scrubber"
                type="range"
                min={0}
                max={Math.max(0, csvFrames.length - 1)}
                value={replayIndex}
                onChange={(e) => {
                  setInputMode('csv');
                  setReplayPlaying(false);
                  setReplayIndex(Number(e.target.value));
                }}
                className="h-2 flex-1 cursor-pointer accent-red-600"
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
