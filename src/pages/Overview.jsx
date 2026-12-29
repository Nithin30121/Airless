import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Compass,
  Gauge,
  Move3d,
  Plug,
  Radio,
  Thermometer,
  Unplug,
  Wind,
} from 'lucide-react';
import {
  altitudeUnit,
  convertAltitude,
  convertTemp,
  tempUnit,
} from '../utils/formatters.js';
import LiveTelemetryTable from '../components/LiveTelemetryTable.jsx';
import MetricCard from '../components/MetricCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import TelemetryChart from '../components/TelemetryChart.jsx';

function formatSafe(value, decimals = 2) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '—';
  }
  return Number(value).toFixed(decimals);
}

function getFlightStatusStyle(status) {
  switch (status) {
    case 'DESCENDING':
      return 'border-red-600 bg-red-600 text-white';
    case 'RELEASED':
      return 'border-amber-500 bg-amber-100 text-amber-900';
    case 'LANDED':
      return 'border-emerald-600 bg-emerald-100 text-emerald-900';
    default:
      return 'border-slate-400 bg-slate-100 text-slate-800';
  }
}

export default function Overview({
  frame,
  history,
  telemetryRecords,
  dataSourceMode,
  wsUrl,
  receiverStatus,
  receiverDetail,
  onConnectReceiver,
  onDisconnectReceiver,
  onSwitchToDemo,
  receivedPackets,
  lostPackets,
  corruptedPackets,
  packetReceptionRate,
  lastPacket,
  commWarning,
  unitSystem,
  showGrid,
}) {
  const [urlInput, setUrlInput] = useState(wsUrl);
  const isDemo = dataSourceMode !== 'live';
  const isConnected = dataSourceMode === 'live' && receiverStatus === 'CONNECTED';

  const altU = altitudeUnit(unitSystem);
  const tmpU = tempUnit(unitSystem);

  const chartData = history.map((h) => ({
    timestampSec: h.timestampSec,
    altitude:
      h.altitudeM !== null && h.altitudeM !== undefined
        ? Number(convertAltitude(h.altitudeM, unitSystem).toFixed(2))
        : null,
    pressure:
      h.pressureHpa !== null && h.pressureHpa !== undefined
        ? Number(Number(h.pressureHpa).toFixed(2))
        : null,
    temperature:
      h.temperatureC !== null && h.temperatureC !== undefined
        ? Number(convertTemp(h.temperatureC, unitSystem).toFixed(2))
        : null,
    accelX: h.accelX,
    accelY: h.accelY,
    accelZ: h.accelZ,
    gyroX: h.gyroX,
    gyroY: h.gyroY,
    gyroZ: h.gyroZ,
  }));

  const flightStatus = frame.flightStatus || frame.payloadStatus || 'ON PAD';
  const receiverVariant = isConnected
    ? 'nominal'
    : receiverStatus === 'CONNECTING'
    ? 'warning'
    : 'critical';

  return (
    <div className="space-y-5">
      {/* Truthful Data Source & Communication Warning Banner */}
      {!isConnected && (
        <div
          role="alert"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
            isDemo
              ? 'border-amber-400 bg-amber-50 text-amber-950'
              : 'border-red-400 bg-red-50 text-red-950'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                isDemo ? 'text-amber-700' : 'text-red-600'
              }`}
            />
            <div>
              <span className="font-bold">
                {isDemo
                  ? 'DEMONSTRATION DATA — LIVE RECEIVER DISCONNECTED: '
                  : `RECEIVER ${receiverStatus}: `}
              </span>
              <span>
                {isDemo
                  ? 'Displayed values are simulated for offline verification. Connect the Python FastAPI + PySerial WebSocket backend for real LoRa flight telemetry.'
                  : commWarning || receiverDetail}
              </span>
            </div>
          </div>
          {!isDemo && (
            <button
              type="button"
              onClick={onSwitchToDemo}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              Switch to Demo
            </button>
          )}
        </div>
      )}

      {isConnected && commWarning && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-red-400 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
          <span>{commWarning}</span>
        </div>
      )}

      {/* Flight Information Summary Bar */}
      <section className="panel p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold uppercase tracking-wider text-slate-800">
            Flight Information
          </h2>
          <span className="font-mono text-sm text-slate-600">
            {isDemo ? 'Source: DEMO SIMULATION' : `Source: LIVE (${wsUrl})`}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-sm font-medium text-slate-600">Flight Status</div>
            <div className="mt-2">
              <span
                className={`inline-flex items-center rounded-md border px-3.5 py-1 font-mono text-base font-bold uppercase tracking-wider ${getFlightStatusStyle(
                  flightStatus
                )}`}
              >
                {flightStatus}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-sm font-medium text-slate-600">Received Packets</div>
            <div className="telemetry-num mt-1 text-2xl font-bold text-slate-900">
              {receivedPackets}
            </div>
          </div>

          <div
            className={`rounded-lg border p-3.5 ${
              lostPackets > 0
                ? 'border-red-300 bg-red-50'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div
              className={`text-sm font-medium ${
                lostPackets > 0 ? 'text-red-700' : 'text-slate-600'
              }`}
            >
              Lost Packets
            </div>
            <div
              className={`telemetry-num mt-1 text-2xl font-bold ${
                lostPackets > 0 ? 'text-red-700' : 'text-slate-900'
              }`}
            >
              {lostPackets}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-sm font-medium text-slate-600">Latest Packet Timestamp</div>
            <div className="telemetry-num mt-1 text-2xl font-bold text-slate-900">
              {lastPacket?.timestamp ?? '—'}
            </div>
          </div>
        </div>
      </section>

      {/* Environmental + Motion Telemetry Panels */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Environmental Telemetry */}
        <div className="panel p-4 sm:p-5 xl:col-span-5">
          <h2 className="mb-3 text-base font-bold uppercase tracking-wider text-slate-800">
            Environmental Telemetry
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 xl:grid-cols-1">
            <MetricCard
              label="Altitude"
              value={
                frame.altitudeM !== null && frame.altitudeM !== undefined
                  ? convertAltitude(frame.altitudeM, unitSystem).toFixed(1)
                  : '—'
              }
              unit={altU}
              icon={Activity}
              accent="red"
              subtitle={isDemo ? 'Simulated barometric height' : 'Live telemetry'}
            />
            <MetricCard
              label="Atmospheric Pressure"
              value={formatSafe(frame.pressureHpa, 1)}
              unit="hPa"
              icon={Wind}
              accent="cyan"
              subtitle={isDemo ? 'Simulated pressure' : 'Live telemetry'}
            />
            <MetricCard
              label="Temperature"
              value={
                frame.temperatureC !== null && frame.temperatureC !== undefined
                  ? convertTemp(frame.temperatureC, unitSystem).toFixed(2)
                  : '—'
              }
              unit={tmpU}
              icon={Thermometer}
              accent="warning"
              subtitle={isDemo ? 'Simulated ambient temp' : 'Live telemetry'}
            />
          </div>
        </div>

        {/* Motion Telemetry */}
        <div className="panel p-4 sm:p-5 xl:col-span-7">
          <h2 className="mb-3 text-base font-bold uppercase tracking-wider text-slate-800">
            Motion Telemetry
          </h2>

          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Move3d className="h-4 w-4 text-red-600" />
                Acceleration (m/s²)
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <MetricCard
                  label="Accel X (Ax)"
                  value={formatSafe(frame.accelX, 2)}
                  unit="m/s²"
                  accent="red"
                />
                <MetricCard
                  label="Accel Y (Ay)"
                  value={formatSafe(frame.accelY, 2)}
                  unit="m/s²"
                  accent="blue"
                />
                <MetricCard
                  label="Accel Z (Az)"
                  value={formatSafe(frame.accelZ, 2)}
                  unit="m/s²"
                  accent="nominal"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Compass className="h-4 w-4 text-slate-700" />
                Gyroscope (°/s)
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <MetricCard
                  label="Gyro X (Gx)"
                  value={formatSafe(frame.gyroX, 2)}
                  unit="°/s"
                  accent="red"
                />
                <MetricCard
                  label="Gyro Y (Gy)"
                  value={formatSafe(frame.gyroY, 2)}
                  unit="°/s"
                  accent="warning"
                />
                <MetricCard
                  label="Gyro Z (Gz)"
                  value={formatSafe(frame.gyroZ, 2)}
                  unit="°/s"
                  accent="cyan"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Communication Monitoring Panel */}
      <section className="panel p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Radio
              className={`h-5 w-5 ${isConnected ? 'text-emerald-600' : 'text-red-600'}`}
            />
            <h2 className="text-base font-bold uppercase tracking-wider text-slate-800">
              Communication Monitoring
            </h2>
            <StatusBadge
              label={isConnected ? 'RECEIVER CONNECTED' : receiverStatus}
              variant={receiverVariant}
              pulse={isConnected}
              size="xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              id="ws-url"
              name="ws-url"
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              aria-label="FastAPI WebSocket URL"
              placeholder="ws://localhost:8000/ws/telemetry"
              className="w-64 rounded-md border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm text-slate-900 outline-none focus:border-red-500"
            />
            {isConnected ? (
              <button
                type="button"
                onClick={onDisconnectReceiver}
                className="inline-flex items-center gap-1.5 rounded-md border border-red-600 bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                <Unplug className="h-4 w-4" />
                Disconnect
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onConnectReceiver(urlInput)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-900 bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600 hover:border-red-600"
              >
                <Plug className="h-4 w-4" />
                Connect Receiver
              </button>
            )}
            {!isDemo && (
              <button
                type="button"
                onClick={onSwitchToDemo}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Demo Mode
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-sm text-slate-600">Last Received Packet</div>
            <div className="telemetry-num mt-1 text-lg font-bold text-slate-900">
              {lastPacket ? `#${lastPacket.packet_no} (${lastPacket.timestamp})` : 'None'}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-sm text-slate-600">Total Received</div>
            <div className="telemetry-num mt-1 text-lg font-bold text-slate-900">
              {receivedPackets}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-sm text-slate-600">Lost Packets</div>
            <div
              className={`telemetry-num mt-1 text-lg font-bold ${
                lostPackets > 0 ? 'text-red-700' : 'text-slate-900'
              }`}
            >
              {lostPackets}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-sm text-slate-600">Reception Rate</div>
            <div
              className={`telemetry-num mt-1 flex items-center gap-1.5 text-lg font-bold ${
                packetReceptionRate < 95 && receivedPackets > 0
                  ? 'text-red-700'
                  : 'text-emerald-700'
              }`}
            >
              <Gauge className="h-4 w-4" />
              {receivedPackets + lostPackets > 0
                ? `${packetReceptionRate.toFixed(1)}%`
                : '—'}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-sm text-slate-600">Corrupted / Skipped</div>
            <div
              className={`telemetry-num mt-1 text-lg font-bold ${
                corruptedPackets > 0 ? 'text-red-700' : 'text-slate-900'
              }`}
            >
              {corruptedPackets}
            </div>
          </div>
        </div>
      </section>

      {/* Live Graphs (all 5 required graphs with labelled axes & units) */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <TelemetryChart
          title="Altitude vs Time"
          data={chartData}
          type="area"
          xLabel="Time (s)"
          yUnit={altU}
          yLabel={`Altitude (${altU})`}
          height={270}
          showGrid={showGrid}
          isDemo={isDemo}
          series={[{ key: 'altitude', name: `Altitude (${altU})`, color: '#DC2626' }]}
        />
        <TelemetryChart
          title="Pressure vs Time"
          data={chartData}
          type="line"
          xLabel="Time (s)"
          yUnit="hPa"
          yLabel="Pressure (hPa)"
          height={270}
          showGrid={showGrid}
          isDemo={isDemo}
          series={[{ key: 'pressure', name: 'Pressure (hPa)', color: '#1D4ED8' }]}
        />
        <TelemetryChart
          title="Temperature vs Time"
          data={chartData}
          type="line"
          xLabel="Time (s)"
          yUnit={tmpU}
          yLabel={`Temp (${tmpU})`}
          height={270}
          showGrid={showGrid}
          isDemo={isDemo}
          series={[{ key: 'temperature', name: `Temperature (${tmpU})`, color: '#B45309' }]}
        />
        <TelemetryChart
          title="Acceleration (X, Y, Z) vs Time"
          data={chartData}
          type="line"
          xLabel="Time (s)"
          yUnit="m/s²"
          yLabel="Accel (m/s²)"
          height={270}
          showGrid={showGrid}
          isDemo={isDemo}
          referenceLines={[{ y: 9.81, color: '#64748B', label: '1g (9.81)' }]}
          series={[
            { key: 'accelX', name: 'Ax (m/s²)', color: '#DC2626', strokeWidth: 2 },
            { key: 'accelY', name: 'Ay (m/s²)', color: '#1D4ED8', strokeWidth: 2 },
            { key: 'accelZ', name: 'Az (m/s²)', color: '#15803D', strokeWidth: 2.2 },
          ]}
        />
        <div className="xl:col-span-2">
          <TelemetryChart
            title="Gyroscope (Gx, Gy, Gz) vs Time"
            data={chartData}
            type="line"
            xLabel="Time (s)"
            yUnit="°/s"
            yLabel="Rate (°/s)"
            height={270}
            showGrid={showGrid}
            isDemo={isDemo}
            referenceLines={[{ y: 0, color: '#64748B', label: '0' }]}
            series={[
              { key: 'gyroX', name: 'Gx (°/s)', color: '#DC2626', strokeWidth: 2 },
              { key: 'gyroY', name: 'Gy (°/s)', color: '#0F172A', strokeWidth: 2 },
              { key: 'gyroZ', name: 'Gz (°/s)', color: '#0369A1', strokeWidth: 2 },
            ]}
          />
        </div>
      </section>

      {/* Live Telemetry Table */}
      <LiveTelemetryTable
        records={telemetryRecords}
        unitSystem={unitSystem}
        dataSourceMode={dataSourceMode}
      />
    </div>
  );
}
