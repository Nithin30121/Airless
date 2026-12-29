import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ALERT_CATALOG,
  MISSION_META,
  STAGE_LOG_MESSAGES,
} from '../data/mockData.js';
import { SimulatedTelemetryAdapter } from '../services/telemetryAdapter.js';
import {
  formatClockTimestamp,
  formatGpsTime,
  formatMissionTime,
} from '../utils/formatters.js';

const MAX_HISTORY_POINTS = 260;
const MAX_TELEMETRY_RECORDS = 120;
const TELEMETRY_SAMPLE_INTERVAL_SEC = 2;
const BASE_EPOCH_MS = Date.UTC(2026, 11, 26, 15, 0, 0);

function getTelemetryStatus(frame) {
  if (!frame.linkOnline) return { label: 'COMM LOST', variant: 'critical' };
  if (frame.sensors?.imu?.status === 'critical') return { label: 'SENSOR ERR', variant: 'critical' };
  switch (frame.stageId) {
    case 'PRE_FLIGHT':
      return { label: 'STANDBY', variant: 'neutral' };
    case 'TAKEOFF':
      return { label: 'ASCENDING', variant: 'info' };
    case 'TARGET_REACHED':
      return { label: 'HOLDING', variant: 'warning' };
    case 'PAYLOAD_RELEASED':
    case 'DROGUE_DEPLOYED':
    case 'MAIN_DEPLOYED':
      return { label: 'DESCENDING', variant: 'critical' };
    case 'LANDED':
      return { label: 'LANDED', variant: 'nominal' };
    default:
      return { label: frame.payloadStatus || 'ACTIVE', variant: 'info' };
  }
}

function makeTelemetryRecord(seq, sampleSec, frame) {
  const status = getTelemetryStatus(frame);
  const gpsHasFix = frame.droneGps?.lat !== null && frame.droneGps?.lon !== null;
  return {
    seq,
    sampleSec,
    gpsTime: gpsHasFix ? formatGpsTime(BASE_EPOCH_MS, sampleSec) : 'NO FIX',
    gpsHasFix,
    altitudeM: frame.altitudeM,
    pressureHpa: frame.pressureHpa,
    temperatureC: frame.temperatureC,
    accelX: frame.accelX,
    accelY: frame.accelY,
    accelZ: frame.accelZ,
    gyroX: frame.gyroX,
    gyroY: frame.gyroY,
    gyroZ: frame.gyroZ,
    statusLabel: status.label,
    statusVariant: status.variant,
    stageId: frame.stageId,
  };
}

const INITIAL_FAULTS = {
  lowBattery: false,
  gpsLoss: false,
  commLoss: false,
  sensorMalfunction: false,
};

function makeLogEntry(id, elapsedSec, { severity, category, event, detail, stageId }) {
  return {
    id,
    elapsedSec,
    missionTime: formatMissionTime(elapsedSec),
    utcTime: formatClockTimestamp(BASE_EPOCH_MS, elapsedSec),
    severity,
    category,
    event,
    detail,
    stageId,
    source: 'SIMULATED',
  };
}

function makeAlertEntry(template, elapsedSec) {
  return {
    ...template,
    uid: `${template.id}-${elapsedSec.toFixed(1)}`,
    missionTime: formatMissionTime(elapsedSec),
    utcTime: formatClockTimestamp(BASE_EPOCH_MS, elapsedSec),
    simulated: true,
    acknowledged: false,
  };
}

export function useSimulation() {
  const [isRunning, setIsRunning] = useState(true);
  const [speed, setSpeed] = useState(2); // Default 2x so demo unfolds crisply
  const [tickIntervalMs, setTickIntervalMs] = useState(250);
  const [loopMission, setLoopMission] = useState(false);
  const [faults, setFaults] = useState(INITIAL_FAULTS);

  const [elapsedSec, setElapsedSec] = useState(0);
  const [currentFrame, setCurrentFrame] = useState(() =>
    SimulatedTelemetryAdapter.getFrame(0, INITIAL_FAULTS)
  );
  const [history, setHistory] = useState(() => [
    SimulatedTelemetryAdapter.getFrame(0, INITIAL_FAULTS),
  ]);
  const [telemetryRecords, setTelemetryRecords] = useState(() => {
    const f = SimulatedTelemetryAdapter.getFrame(0, INITIAL_FAULTS);
    return [makeTelemetryRecord(1, 0, f)];
  });
  const [droneTrack, setDroneTrack] = useState(() => {
    const f = SimulatedTelemetryAdapter.getFrame(0, INITIAL_FAULTS);
    return f.droneGps.lat !== null ? [[f.droneGps.lat, f.droneGps.lon]] : [];
  });
  const [payloadTrack, setPayloadTrack] = useState(() => {
    const f = SimulatedTelemetryAdapter.getFrame(0, INITIAL_FAULTS);
    return f.payloadGps.lat !== null ? [[f.payloadGps.lat, f.payloadGps.lon]] : [];
  });

  const [logs, setLogs] = useState(() => [
    makeLogEntry('init-0', 0, {
      ...STAGE_LOG_MESSAGES.PRE_FLIGHT,
      stageId: 'PRE_FLIGHT',
    }),
  ]);

  const [alerts, setAlerts] = useState(() => [
    {
      id: 'sim-notice',
      uid: 'sim-notice-0',
      title: 'Simulation Mode Active',
      message: 'Displaying illustrative Phase 1 telemetry data. No live hardware connected.',
      severity: 'info',
      category: 'SYSTEM',
      missionTime: 'T+00:00.0',
      utcTime: formatClockTimestamp(BASE_EPOCH_MS, 0),
      simulated: true,
      acknowledged: false,
    },
  ]);

  const lastStageRef = useRef('PRE_FLIGHT');
  const logCounterRef = useRef(1);
  const recordSeqRef = useRef(1);
  const lastSampleBucketRef = useRef(0);
  const elapsedRef = useRef(0);
  const faultsRef = useRef(INITIAL_FAULTS);

  useEffect(() => {
    faultsRef.current = faults;
  }, [faults]);

  const appendLog = useCallback((entryData, tSec, stageId) => {
    logCounterRef.current += 1;
    const entry = makeLogEntry(`log-${logCounterRef.current}`, tSec, {
      ...entryData,
      stageId,
    });
    setLogs((prev) => [entry, ...prev].slice(0, 200));
  }, []);

  const pushAlert = useCallback((template, tSec) => {
    setAlerts((prev) => {
      const exists = prev.some((a) => a.id === template.id && !a.acknowledged);
      if (exists) return prev;
      return [makeAlertEntry(template, tSec), ...prev].slice(0, 40);
    });
  }, []);

  const applyFrame = useCallback(
    (nextT, activeFaults) => {
      const frame = SimulatedTelemetryAdapter.getFrame(nextT, activeFaults);
      setElapsedSec(nextT);
      elapsedRef.current = nextT;
      setCurrentFrame(frame);

      setHistory((prev) => {
        const last = prev[prev.length - 1];
        if (last && Math.abs(last.timestampSec - frame.timestampSec) < 0.05) {
          return prev;
        }
        return [...prev, frame].slice(-MAX_HISTORY_POINTS);
      });

      const currentBucket = Math.floor(nextT / TELEMETRY_SAMPLE_INTERVAL_SEC);
      if (currentBucket > lastSampleBucketRef.current) {
        const newEntries = [];
        for (let b = lastSampleBucketRef.current + 1; b <= currentBucket; b += 1) {
          const sampleSec = b * TELEMETRY_SAMPLE_INTERVAL_SEC;
          const sampledFrame = SimulatedTelemetryAdapter.getFrame(sampleSec, activeFaults);
          recordSeqRef.current += 1;
          newEntries.unshift(makeTelemetryRecord(recordSeqRef.current, sampleSec, sampledFrame));
        }
        lastSampleBucketRef.current = currentBucket;
        setTelemetryRecords((prev) => [...newEntries, ...prev].slice(0, MAX_TELEMETRY_RECORDS));
      }

      if (frame.droneGps.lat !== null && frame.droneGps.lon !== null) {
        setDroneTrack((prev) => {
          const last = prev[prev.length - 1];
          if (
            last &&
            Math.abs(last[0] - frame.droneGps.lat) < 0.000008 &&
            Math.abs(last[1] - frame.droneGps.lon) < 0.000008
          ) {
            return prev;
          }
          return [...prev, [frame.droneGps.lat, frame.droneGps.lon]].slice(-240);
        });
      }

      if (
        frame.recovery.payloadReleased &&
        frame.payloadGps.lat !== null &&
        frame.payloadGps.lon !== null
      ) {
        setPayloadTrack((prev) => {
          const last = prev[prev.length - 1];
          if (
            last &&
            Math.abs(last[0] - frame.payloadGps.lat) < 0.000008 &&
            Math.abs(last[1] - frame.payloadGps.lon) < 0.000008
          ) {
            return prev;
          }
          return [...prev, [frame.payloadGps.lat, frame.payloadGps.lon]].slice(-240);
        });
      }

      if (frame.stageId !== lastStageRef.current) {
        lastStageRef.current = frame.stageId;
        const msg = STAGE_LOG_MESSAGES[frame.stageId];
        if (msg) {
          appendLog(msg, nextT, frame.stageId);
        }
        if (frame.stageId === 'PAYLOAD_RELEASED') {
          pushAlert(ALERT_CATALOG.payloadReleased, nextT);
        } else if (frame.stageId === 'DROGUE_DEPLOYED') {
          pushAlert(ALERT_CATALOG.drogueDeployed, nextT);
        } else if (frame.stageId === 'MAIN_DEPLOYED') {
          pushAlert(ALERT_CATALOG.mainDeployed, nextT);
        } else if (frame.stageId === 'LANDED') {
          pushAlert(ALERT_CATALOG.landingDetected, nextT);
        }
      }
    },
    [appendLog, pushAlert]
  );

  const reset = useCallback(() => {
    lastStageRef.current = 'PRE_FLIGHT';
    logCounterRef.current = 1;
    recordSeqRef.current = 1;
    lastSampleBucketRef.current = 0;
    elapsedRef.current = 0;
    const f = SimulatedTelemetryAdapter.getFrame(0, faultsRef.current);
    setElapsedSec(0);
    setCurrentFrame(f);
    setHistory([f]);
    setTelemetryRecords([makeTelemetryRecord(1, 0, f)]);
    setDroneTrack(f.droneGps.lat !== null ? [[f.droneGps.lat, f.droneGps.lon]] : []);
    setPayloadTrack([]);
    setLogs([
      makeLogEntry('init-reset', 0, {
        ...STAGE_LOG_MESSAGES.PRE_FLIGHT,
        stageId: 'PRE_FLIGHT',
      }),
    ]);
    setAlerts([
      {
        id: 'sim-notice',
        uid: `sim-notice-${Date.now()}`,
        title: 'Simulation Reset',
        message: 'Timeline reset to T+00:00.0 with simulated Phase 1 telemetry.',
        severity: 'info',
        category: 'SYSTEM',
        missionTime: 'T+00:00.0',
        utcTime: formatClockTimestamp(BASE_EPOCH_MS, 0),
        simulated: true,
        acknowledged: false,
      },
    ]);
    setIsRunning(false);
  }, []);

  useEffect(() => {
    if (!isRunning) return undefined;

    const timer = setInterval(() => {
      const stepSec = (tickIntervalMs / 1000) * speed;
      const candidate = elapsedRef.current + stepSec;

      if (candidate >= MISSION_META.totalDurationSec) {
        if (loopMission) {
          lastStageRef.current = 'PRE_FLIGHT';
          recordSeqRef.current = 1;
          lastSampleBucketRef.current = 0;
          const startFrame = SimulatedTelemetryAdapter.getFrame(0, faultsRef.current);
          setHistory([]);
          setTelemetryRecords([makeTelemetryRecord(1, 0, startFrame)]);
          setDroneTrack([]);
          setPayloadTrack([]);
          applyFrame(0, faultsRef.current);
        } else {
          applyFrame(MISSION_META.totalDurationSec, faultsRef.current);
          setIsRunning(false);
        }
        return;
      }

      applyFrame(candidate, faultsRef.current);
    }, tickIntervalMs);

    return () => clearInterval(timer);
  }, [isRunning, speed, tickIntervalMs, loopMission, applyFrame]);

  const start = useCallback(() => {
    if (elapsedRef.current >= MISSION_META.totalDurationSec) {
      reset();
    }
    setIsRunning(true);
  }, [reset]);

  const pause = useCallback(() => setIsRunning(false), []);

  const toggleFault = useCallback(
    (key) => {
      setFaults((prev) => {
        const nextVal = !prev[key];
        const nextFaults = { ...prev, [key]: nextVal };
        const t = elapsedRef.current;
        const frame = SimulatedTelemetryAdapter.getFrame(t, nextFaults);
        setCurrentFrame(frame);

        const catalog = ALERT_CATALOG[key];
        if (nextVal && catalog) {
          pushAlert(catalog, t);
          appendLog(
            {
              severity: catalog.severity,
              category: catalog.category,
              event: `[SIM FAULT] ${catalog.title}`,
              detail: catalog.message,
            },
            t,
            frame.stageId
          );
        } else if (!nextVal && catalog) {
          appendLog(
            {
              severity: 'nominal',
              category: catalog.category,
              event: `[CLEARED] ${catalog.title}`,
              detail: 'Simulated fault condition cleared. Monitoring resumed.',
            },
            t,
            frame.stageId
          );
          setAlerts((prevAlerts) =>
            prevAlerts.map((a) => (a.id === catalog.id ? { ...a, acknowledged: true } : a))
          );
        }
        return nextFaults;
      });
    },
    [appendLog, pushAlert]
  );

  const acknowledgeAlert = useCallback((uid) => {
    setAlerts((prev) => prev.map((a) => (a.uid === uid ? { ...a, acknowledged: true } : a)));
  }, []);

  const clearAcknowledgedAlerts = useCallback(() => {
    setAlerts((prev) => prev.filter((a) => !a.acknowledged));
  }, []);

  const jumpToTime = useCallback(
    (targetSec) => {
      const clamped = Math.max(0, Math.min(MISSION_META.totalDurationSec, targetSec));
      // Rebuild sampled history up to targetSec for clean charts
      const pts = [];
      const dTrack = [];
      const pTrack = [];
      const step = Math.max(0.5, clamped / 80);
      for (let s = 0; s <= clamped; s += step) {
        const fr = SimulatedTelemetryAdapter.getFrame(s, faultsRef.current);
        pts.push(fr);
        if (fr.droneGps.lat !== null) dTrack.push([fr.droneGps.lat, fr.droneGps.lon]);
        if (fr.recovery.payloadReleased && fr.payloadGps.lat !== null) {
          pTrack.push([fr.payloadGps.lat, fr.payloadGps.lon]);
        }
      }
      const endFrame = SimulatedTelemetryAdapter.getFrame(clamped, faultsRef.current);
      pts.push(endFrame);
      setHistory(pts.slice(-MAX_HISTORY_POINTS));
      const maxBucket = Math.floor(clamped / TELEMETRY_SAMPLE_INTERVAL_SEC);
      const rebuiltRecords = [];
      for (let b = 0; b <= maxBucket; b += 1) {
        const sampleSec = b * TELEMETRY_SAMPLE_INTERVAL_SEC;
        const fr = SimulatedTelemetryAdapter.getFrame(sampleSec, faultsRef.current);
        rebuiltRecords.unshift(makeTelemetryRecord(b + 1, sampleSec, fr));
      }
      recordSeqRef.current = maxBucket + 1;
      lastSampleBucketRef.current = maxBucket;
      setTelemetryRecords(rebuiltRecords.slice(0, MAX_TELEMETRY_RECORDS));
      setDroneTrack(dTrack.slice(-240));
      setPayloadTrack(pTrack.slice(-240));
      lastStageRef.current = endFrame.stageId;
      elapsedRef.current = clamped;
      setElapsedSec(clamped);
      setCurrentFrame(endFrame);
      appendLog(
        {
          severity: 'info',
          category: 'SYSTEM',
          event: 'Simulation Scrubbed',
          detail: `Jumped to ${formatMissionTime(clamped)} (${endFrame.stageLabel}).`,
        },
        clamped,
        endFrame.stageId
      );
    },
    [appendLog]
  );

  return {
    isRunning,
    speed,
    setSpeed,
    tickIntervalMs,
    setTickIntervalMs,
    loopMission,
    setLoopMission,
    faults,
    toggleFault,
    elapsedSec,
    totalDurationSec: MISSION_META.totalDurationSec,
    currentFrame,
    history,
    telemetryRecords,
    droneTrack,
    payloadTrack,
    logs,
    alerts,
    unackedAlertCount: alerts.filter((a) => !a.acknowledged && (a.severity === 'critical' || a.severity === 'warning')).length,
    start,
    pause,
    reset,
    jumpToTime,
    acknowledgeAlert,
    clearAcknowledgedAlerts,
  };
}
