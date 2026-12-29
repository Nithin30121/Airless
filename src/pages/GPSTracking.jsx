import React, { useEffect, useState } from 'react';
import L from 'leaflet';
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  Marker,
  useMap,
} from 'react-leaflet';
import { Compass, Crosshair, Layers, MapPin, Navigation, Radio } from 'lucide-react';
import { MISSION_META } from '../data/mockData.js';
import {
  bearingDegrees,
  formatCoord,
  haversineDistanceMeters,
} from '../utils/formatters.js';
import StatusBadge from '../components/StatusBadge.jsx';

function makeSvgIcon(color, label, ring = false) {
  return L.divIcon({
    className: 'airlift-custom-marker',
    html: `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;width:28px;height:28px;">
        ${
          ring
            ? `<span style="position:absolute;inset:-4px;border-radius:9999px;border:2px solid ${color};opacity:0.45;"></span>`
            : ''
        }
        <span style="width:14px;height:14px;border-radius:9999px;background:${color};border:2px solid #04070e;box-shadow:0 0 12px ${color};"></span>
        <span style="position:absolute;top:24px;white-space:nowrap;background:rgba(5,9,19,0.9);border:1px solid ${color};color:${color};font-family:JetBrains Mono,monospace;font-size:9px;font-weight:700;padding:1px 5px;border-radius:4px;">${label}</span>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

const padIcon = makeSvgIcon('#38BDF8', 'PAD (SIM)');
const droneIcon = makeSvgIcon('#22D3EE', 'DRONE', true);
const payloadIcon = makeSvgIcon('#10B981', 'PAYLOAD', true);
const landedIcon = makeSvgIcon('#F59E0B', 'TOUCHDOWN', true);

function MapController({ center, shouldRecenter, onRecenterDone }) {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => map.invalidateSize(), 120);
  }, [map]);

  useEffect(() => {
    if (shouldRecenter && center) {
      map.flyTo(center, 16, { duration: 0.7 });
      onRecenterDone();
    }
  }, [shouldRecenter, center, map, onRecenterDone]);

  return null;
}

export default function GPSTracking({ frame, droneTrack, payloadTrack }) {
  const [tileMode, setTileMode] = useState('dark'); // 'dark' | 'grid'
  const [recenterFlag, setRecenterFlag] = useState(false);

  const pad = MISSION_META.launchPad;
  const hasFix = frame.droneGps.lat !== null && frame.droneGps.lon !== null;

  const dronePos = hasFix ? [frame.droneGps.lat, frame.droneGps.lon] : null;
  const payloadPos =
    hasFix && frame.payloadGps.lat !== null ? [frame.payloadGps.lat, frame.payloadGps.lon] : null;

  const distDrone = hasFix
    ? haversineDistanceMeters(pad.lat, pad.lon, frame.droneGps.lat, frame.droneGps.lon)
    : null;
  const distPayload = hasFix
    ? haversineDistanceMeters(pad.lat, pad.lon, frame.payloadGps.lat, frame.payloadGps.lon)
    : null;
  const bearing = hasFix
    ? bearingDegrees(pad.lat, pad.lon, frame.payloadGps.lat, frame.payloadGps.lon)
    : null;

  return (
    <div className="space-y-5">
      {/* Top GPS Telemetry Readout Bar */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="panel-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
              Drone Position (SIM)
            </span>
            <StatusBadge
              label={hasFix ? 'LOCK' : 'NO FIX'}
              variant={hasFix ? 'info' : 'critical'}
              size="xs"
            />
          </div>
          <div className="telemetry-num mt-2 text-xs font-semibold text-cyan-200">
            LAT: {formatCoord(frame.droneGps.lat, 'N', 'S')}
          </div>
          <div className="telemetry-num mt-0.5 text-xs font-semibold text-cyan-200">
            LON: {formatCoord(frame.droneGps.lon, 'E', 'W')}
          </div>
        </div>

        <div className="panel-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
              Payload Position (SIM)
            </span>
            <StatusBadge
              label={frame.recovery.payloadReleased ? 'SEPARATED' : 'ATTACHED'}
              variant={frame.recovery.landed ? 'nominal' : frame.recovery.payloadReleased ? 'warning' : 'neutral'}
              size="xs"
            />
          </div>
          <div className="telemetry-num mt-2 text-xs font-semibold text-emerald-300">
            LAT: {formatCoord(frame.payloadGps.lat, 'N', 'S')}
          </div>
          <div className="telemetry-num mt-0.5 text-xs font-semibold text-emerald-300">
            LON: {formatCoord(frame.payloadGps.lon, 'E', 'W')}
          </div>
        </div>

        <div className="panel-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
              Distance &amp; Bearing
            </span>
            <Compass className="h-4 w-4 text-sky-400" />
          </div>
          <div className="telemetry-num mt-2 text-sm font-bold text-slate-100">
            {distPayload !== null ? `${distPayload.toFixed(1)} m` : 'NO FIX'}
            <span className="ml-2 text-xs font-normal text-slate-400">
              BRG {bearing !== null ? `${bearing.toFixed(0)}°` : '--'}
            </span>
          </div>
          <div className="telemetry-num mt-0.5 text-[11px] text-slate-500">
            Drone offset: {distDrone !== null ? `${distDrone.toFixed(1)} m` : '--'}
          </div>
        </div>

        <div className="panel-card p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
              Kinematics (SIM)
            </span>
            <Navigation className="h-4 w-4 text-violet-400" />
          </div>
          <div className="telemetry-num mt-2 text-sm font-bold text-slate-100">
            {frame.groundSpeedMps.toFixed(2)} m/s
            <span className="ml-2 text-xs font-normal text-slate-400">
              HDG {frame.headingDeg}°
            </span>
          </div>
          <div className="telemetry-num mt-0.5 text-[11px] text-slate-500">
            Sats: {frame.sensors.gps.satellites} • HDOP {frame.sensors.gps.hdop}
          </div>
        </div>
      </section>

      {/* Main Leaflet Map Container */}
      <section className="panel corner-ticks overflow-hidden p-3 sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2">
            <MapPin className="h-4 w-4 text-cyan-400" />
            <h3 className="font-display text-sm font-semibold text-slate-100">
              Live Flight Track Map
            </h3>
            <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
              <Radio className="h-3 w-3" />
              All Coordinates Simulated
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTileMode(tileMode === 'dark' ? 'grid' : 'dark')}
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-card px-2.5 py-1.5 font-mono text-[11px] text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-200"
            >
              <Layers className="h-3.5 w-3.5" />
              {tileMode === 'dark' ? 'Tactical Grid' : 'Dark Map'}
            </button>
            <button
              type="button"
              onClick={() => setRecenterFlag(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1.5 font-mono text-[11px] text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <Crosshair className="h-3.5 w-3.5" />
              Recenter
            </button>
          </div>
        </div>

        <div
          className={`relative h-[460px] w-full overflow-hidden rounded-lg border border-line/80 ${
            tileMode === 'grid' ? 'tactical-map-grid' : ''
          }`}
        >
          {!hasFix && (
            <div className="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center bg-black/55 backdrop-blur-[2px]">
              <div className="rounded-xl border border-red-500/50 bg-[#0B0F1A]/95 px-6 py-4 text-center shadow-glow-red">
                <div className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-red-400">
                  GPS Signal Unavailable
                </div>
                <div className="mt-1 text-xs text-slate-300">
                  Simulated GNSS fault active — markers paused until signal recovery.
                </div>
              </div>
            </div>
          )}

          <MapContainer
            center={[pad.lat + 0.0006, pad.lon + 0.0009]}
            zoom={16}
            scrollWheelZoom
            className="h-full w-full"
            style={{ background: tileMode === 'grid' ? 'transparent' : '#060b16' }}
          >
            {tileMode === 'dark' && (
              <TileLayer
                className="airlift-dark-tiles"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
            )}

            <MapController
              center={payloadPos || [pad.lat, pad.lon]}
              shouldRecenter={recenterFlag}
              onRecenterDone={() => setRecenterFlag(false)}
            />

            {/* Range rings around simulated launch pad */}
            <CircleMarker
              center={[pad.lat, pad.lon]}
              radius={68}
              pathOptions={{ color: '#1E3A5F', weight: 1, dashArray: '4 4', fillOpacity: 0.03 }}
            />
            <CircleMarker
              center={[pad.lat, pad.lon]}
              radius={136}
              pathOptions={{ color: '#1E3A5F', weight: 1, dashArray: '4 6', fillOpacity: 0.01 }}
            />

            {/* Launch Pad Marker */}
            <Marker position={[pad.lat, pad.lon]} icon={padIcon}>
              <Popup>
                <div className="space-y-1 text-xs">
                  <div className="font-mono font-bold text-sky-300">{pad.label}</div>
                  <div className="telemetry-num">
                    {formatCoord(pad.lat, 'N', 'S')}, {formatCoord(pad.lon, 'E', 'W')}
                  </div>
                  <div className="text-amber-300">SIMULATED COORDINATES</div>
                </div>
              </Popup>
            </Marker>

            {/* Drone flight path */}
            {droneTrack.length > 1 && (
              <Polyline
                positions={droneTrack}
                pathOptions={{ color: '#38BDF8', weight: 2.5, dashArray: '6 5', opacity: 0.9 }}
              />
            )}

            {/* Payload recovery descent path */}
            {payloadTrack.length > 1 && (
              <Polyline
                positions={payloadTrack}
                pathOptions={{ color: '#10B981', weight: 3, opacity: 0.95 }}
              />
            )}

            {/* Drone Live Marker */}
            {dronePos && (
              <Marker position={dronePos} icon={droneIcon}>
                <Popup>
                  <div className="space-y-1 text-xs">
                    <div className="font-mono font-bold text-cyan-300">
                      Carrier Drone ({MISSION_META.vehicleId})
                    </div>
                    <div>Status: {frame.droneStatus}</div>
                    <div className="telemetry-num">Alt: {frame.droneAltitudeM.toFixed(1)} m</div>
                    <div className="telemetry-num">
                      {formatCoord(dronePos[0], 'N', 'S')}, {formatCoord(dronePos[1], 'E', 'W')}
                    </div>
                    <div className="text-[10px] text-amber-300">SIMULATED</div>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Payload Live Marker */}
            {payloadPos && frame.recovery.payloadReleased && (
              <Marker
                position={payloadPos}
                icon={frame.recovery.landed ? landedIcon : payloadIcon}
              >
                <Popup>
                  <div className="space-y-1 text-xs">
                    <div className="font-mono font-bold text-emerald-300">
                      Payload Canister ({MISSION_META.payloadId})
                    </div>
                    <div>Status: {frame.payloadStatus}</div>
                    <div className="telemetry-num">Alt: {frame.altitudeM.toFixed(1)} m</div>
                    <div className="telemetry-num">
                      {formatCoord(payloadPos[0], 'N', 'S')}, {formatCoord(payloadPos[1], 'E', 'W')}
                    </div>
                    <div className="text-[10px] text-amber-300">SIMULATED</div>
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* Map Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" />
              Launch Pad
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-5 border-t-2 border-dashed border-sky-400" />
              Drone Flight Path
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-5 bg-emerald-400" />
              Payload Descent Track
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Touchdown
            </span>
          </div>
          <span className="font-mono text-[10px] text-slate-500">
            Range Alpha: {pad.lat.toFixed(4)}°N, {pad.lon.toFixed(4)}°E (Simulated)
          </span>
        </div>
      </section>
    </div>
  );
}
