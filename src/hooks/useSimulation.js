import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ALERT_CATALOG,
  MISSION_META,
  STAGE_LOG_MESSAGES,
} from '../data/mockData.js';
import {
  SimulatedTelemetryAdapter,
  createWebSocketTelemetryClient,
  mapStageToFlightStatus,
} from '../services/telemetryAdapter.js';
import { formatClockTimestamp, formatMissionTime } from '../utils/formatters.js';

const MAX_HISTORY_POINTS = 300;
const MAX_TELEMETRY_RECORDS = 5000;
const TELEMETRY_SAMPLE_INTERVAL_SEC = 2;
const BASE_EPOCH_MS = Date.UTC(2026, 11, 26, 0, 0, 0);
const DEFAULT_WS_URL = 'ws://localhost:8000/ws/telemetry';

const INITIAL_FAULTS = {
  lowBattery: false,
  gpsLoss: false,
  commLoss: false,
  sensorMalfunction: false,
};

function formatElapsedHms(elapsedSec) {
  const safe = Math.max(0, Math.floor(elapsedSec));
  const hrs = String(Math.floor(safe / 3600)).padStart(2, '0');
  const mins = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

function getFlightStatusVariant(status) {
  switch (status) {
    case 'ON PAD':
      return 'neutral';
    case 'RELEASED':
      return 'warning';
    case 'DESCENDING':
      return 'critical';
    case 'LANDED':
      return 'nominal';
    default:
      return 'neutral';
  }
}

function makeLogEntry(id, elapsedSec, { severity, category, event, detail, stageId }, source = 'DEMO') {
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
    source,
  };
}

function makeAlertEntry(template, elapsedSec, source = 'DEMO') {
  return {
    ...template,
    uid: `${template.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    missionTime: formatMissionTime(elapsedSec),
    utcTime: formatClockTimestamp(BASE_EPOCH_MS, elapsedSec),
    simulated: source !== 'LIVE',
    acknowledged: false,
  };
}

function frameToPacket(packetNo, sampleSec, frame) {
  const status = mapStageToFlightStatus(frame.stageId);
  return {
    packet_no: packetNo,
    seq: packetNo,
    sampleSec,
    timestamp: formatElapsedHms(sampleSec),
    gpsTime: formatElapsedHms(sampleSec),
    altitude: frame.altitudeM,
    altitudeM: frame.altitudeM,
    pressure: frame.pressureHpa,
    pressureHpa: frame.pressureHpa,
    temperature: frame.temperatureC,
    temperatureC: frame.temperatureC,
    accel_x: frame.accelX,
    accelX: frame.accelX,
    accel_y: frame.accelY,
    accelY: frame.accelY,
    accel_z: frame.accelZ,
    accelZ: frame.accelZ,
    gyro_x: frame.gyroX,
    gyroX: frame.gyroX,
    gyro_y: frame.gyroY,
    gyroY: frame.gyroY,
    gyro_z: frame.gyroZ,
    gyroZ: frame.gyroZ,
    flight_status: status,
    statusLabel: status,
    statusVariant: getFlightStatusVariant(status),
    stageId: frame.stageId,
    incomplete: false,
    receivedAtMs: Date.now(),
    source: 'DEMO',
  };
}

function livePacketToRecord(packet, sampleSec) {
  return {
    ...packet,
    seq: packet.packet_no,
    sampleSec,
    gpsTime: packet.timestamp,
    altitudeM: packet.altitude,
    pressureHpa: packet.pressure,
    temperatureC: packet.temperature,
    accelX: packet.accel_x,
    accelY: packet.accel_y,
    accelZ: packet.accel_z,
    gyroX: packet.gyro_x,
    gyroY: packet.gyro_y,
    gyroZ: packet.gyro_z,
    statusLabel: packet.flight_status,
    statusVariant: getFlightStatusVariant(packet.flight_status),
    stageId: packet.flight_status,
  };
}

export function useSimulation() {
  // Data source mode: 'demo' (clearly labeled offline test data) or 'live' (FastAPI WebSocket)
  const [dataSourceMode, setDataSourceMode] = useState('demo');
  const [wsUrl, setWsUrl] = useState(DEFAULT_WS_URL);
  const [receiverStatus, setReceiverStatus] = useState('DISCONNECTED');
  const [receiverDetail, setReceiverDetail] = useState(
    'No hardware receiver connected. Live mode connects to ws://localhost:8000/ws/telemetry.'
  );

  // Demo simulation controls
  const [isRunning, setIsRunning] = useState(true);
  const [speed, setSpeed] = useState(2);
  const [tickIntervalMs, setTickIntervalMs] = useState(250);
  const [loopMission, setLoopMission] = useState(false);
  const [faults, setFaults] = useState(INITIAL_FAULTS);

  const [elapsedSec, setElapsedSec] = useState(0);
  const [currentFrame, setCurrentFrame] = useState(() =>
    SimulatedTelemetryAdapter.getFrame(0, INITIAL_FAULTS)
  );
  const [history, setHistory] = useState(() => {
    const f = SimulatedTelemetryAdapter.getFrame(0, INITIAL_FAULTS);
    return [{ ...f, flightStatus: mapStageToFlightStatus(f.stageId) }];
  });
  const [telemetryRecords, setTelemetryRecords] = useState(() => {
    const f = SimulatedTelemetryAdapter.getFrame(0, INITIAL_FAULTS);
    return [frameToPacket(1, 0, f)];
  });

  // Live hardware / receiver monitoring metrics
  const [receivedPackets, setReceivedPackets] = useState(1);
  const [lostPackets, setLostPackets] = useState(0);
  const [corruptedPackets, setCorruptedPackets] = useState(0);
  const [lastPacket, setLastPacket] = useState(() => {
    const f = SimulatedTelemetryAdapter.getFrame(0, INITIAL_FAULTS);
    return {
      packet_no: 1,
      timestamp: '00:00:00',
      receivedAtMs: Date.now(),
      flight_status: mapStageToFlightStatus(f.stageId),
    };
  });
  const [commWarning, setCommWarning] = useState('');

  // Track arrays for optional legacy views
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
      id: 'demo-notice',
      uid: 'demo-notice-0',
      title: 'Demonstration Data Active',
      message:
        'Live LoRa receiver is DISCONNECTED. Displaying clearly labeled simulated telemetry for offline verification.',
      severity: 'warning',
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
  const lastLivePacketNoRef = useRef(null);
  const elapsedRef = useRef(0);
  const faultsRef = useRef(INITIAL_FAULTS);
  const wsClientRef = useRef(null);
  const liveSampleIndexRef = useRef(0);

  useEffect(() => {
    faultsRef.current = faults;
  }, [faults]);

  const appendLog = useCallback((entryData, tSec, stageId, source = 'DEMO') => {
    logCounterRef.current += 1;
    const entry = makeLogEntry(
      `log-${logCounterRef.current}`,
      tSec,
      { ...entryData, stageId },
      source
    );
    setLogs((prev) => [entry, ...prev].slice(0, 300));
  }, []);

  const pushAlert = useCallback((template, tSec, source = 'DEMO') => {
    setAlerts((prev) => {
      const exists = prev.some((a) => a.id === template.id && !a.acknowledged);
      if (exists) return prev;
      return [makeAlertEntry(template, tSec, source), ...prev].slice(0, 50);
    });
  }, []);

  const disconnectReceiver = useCallback(() => {
    if (wsClientRef.current) {
      wsClientRef.current.disconnect();
      wsClientRef.current = null;
    }
    setReceiverStatus('DISCONNECTED');
  }, []);

  const handleIncomingLivePacket = useCallback(
    (packet) => {
      const prevNo = lastLivePacketNoRef.current;
      let droppedHere = 0;
      if (prevNo !== null && packet.packet_no > prevNo + 1) {
        droppedHere = packet.packet_no - prevNo - 1;
        setLostPackets((prev) => prev + droppedHere);
        setCommWarning(
          `Packet gap detected: jumped from #${prevNo} to #${packet.packet_no} (${droppedHere} lost).`
        );
        appendLog(
          {
            severity: 'warning',
            category: 'COMMS',
            event: 'Packet Loss Detected',
            detail: `Expected packet #${prevNo + 1}, received #${packet.packet_no} (${droppedHere} missed).`,
          },
          liveSampleIndexRef.current,
          packet.flight_status,
          'LIVE'
        );
      } else {
        setCommWarning(
          packet.incomplete
            ? `Packet #${packet.packet_no} received with missing/incomplete fields.`
            : ''
        );
      }

      lastLivePacketNoRef.current = packet.packet_no;
      liveSampleIndexRef.current += 1;
      const sampleSec = liveSampleIndexRef.current;

      const record = livePacketToRecord(packet, sampleSec);
      setTelemetryRecords((prev) => [record, ...prev].slice(0, MAX_TELEMETRY_RECORDS));
      setReceivedPackets((prev) => prev + 1);
      setLastPacket({
        packet_no: packet.packet_no,
        timestamp: packet.timestamp,
        receivedAtMs: packet.receivedAtMs,
        flight_status: packet.flight_status,
      });

      setElapsedSec(sampleSec);
      elapsedRef.current = sampleSec;

      // Update current display frame safely (preserving null for missing values!)
      setCurrentFrame((prev) => ({
        ...prev,
        simulated: false,
        timestampSec: sampleSec,
        stageId: packet.flight_status,
        stageLabel: packet.flight_status,
        flightStatus: packet.flight_status,
        missionStatus: packet.flight_status,
        altitudeM: packet.altitude,
        pressureHpa: packet.pressure,
        temperatureC: packet.temperature,
        accelX: packet.accel_x,
        accelY: packet.accel_y,
        accelZ: packet.accel_z,
        gyroX: packet.gyro_x,
        gyroY: packet.gyro_y,
        gyroZ: packet.gyro_z,
        linkOnline: true,
        payloadStatus: packet.flight_status,
      }));

      setHistory((prev) =>
        [
          ...prev,
          {
            timestampSec: sampleSec,
            timestampLabel: packet.timestamp,
            altitudeM: packet.altitude,
            droneAltitudeM: null,
            verticalVelocityMps: 0,
            pressureHpa: packet.pressure,
            temperatureC: packet.temperature,
            accelX: packet.accel_x,
            accelY: packet.accel_y,
            accelZ: packet.accel_z,
            gyroX: packet.gyro_x,
            gyroY: packet.gyro_y,
            gyroZ: packet.gyro_z,
            flightStatus: packet.flight_status,
          },
        ].slice(-MAX_HISTORY_POINTS)
      );
    },
    [appendLog]
  );

  const connectReceiver = useCallback(
    (targetUrl) => {
      const urlToUse = (targetUrl || wsUrl || DEFAULT_WS_URL).trim();
      setWsUrl(urlToUse);
      disconnectReceiver();
      setIsRunning(false);
      setDataSourceMode('live');
      setCommWarning('');

      // Clear demo records when switching to live receiver so real and demo data NEVER mix
      setTelemetryRecords([]);
      setHistory([]);
      setReceivedPackets(0);
      setLostPackets(0);
      setCorruptedPackets(0);
      setLastPacket(null);
      lastLivePacketNoRef.current = null;
      liveSampleIndexRef.current = 0;

      const client = createWebSocketTelemetryClient({
        url: urlToUse,
        onPacket: handleIncomingLivePacket,
        onInvalidPacket: (msg, fatal) => {
          if (fatal) {
            setCorruptedPackets((prev) => prev + 1);
          }
          setCommWarning(msg);
          appendLog(
            {
              severity: fatal ? 'critical' : 'warning',
              category: 'COMMS',
              event: fatal ? 'Corrupted Packet Skipped' : 'Incomplete Packet',
              detail: msg,
            },
            elapsedRef.current,
            'COMMS',
            'LIVE'
          );
        },
        onStatusChange: (status, detail) => {
          setReceiverStatus(status);
          setReceiverDetail(detail);
          if (status === 'ERROR' || status === 'DISCONNECTED') {
            setCommWarning(detail || 'Receiver disconnected.');
          } else if (status === 'CONNECTED') {
            setCommWarning('');
            appendLog(
              {
                severity: 'nominal',
                category: 'COMMS',
                event: 'Receiver Connected',
                detail,
              },
              elapsedRef.current,
              'LIVE',
              'LIVE'
            );
          }
        },
      });

      wsClientRef.current = client;
      client.connect();
    },
    [wsUrl, disconnectReceiver, handleIncomingLivePacket, appendLog]
  );

  const switchToDemoMode = useCallback(() => {
    disconnectReceiver();
    setDataSourceMode('demo');
    setCommWarning('');
    lastStageRef.current = 'PRE_FLIGHT';
    recordSeqRef.current = 1;
    lastSampleBucketRef.current = 0;
    elapsedRef.current = 0;
    const f = SimulatedTelemetryAdapter.getFrame(0, faultsRef.current);
    const pkt = frameToPacket(1, 0, f);
    setElapsedSec(0);
    setCurrentFrame({ ...f, flightStatus: mapStageToFlightStatus(f.stageId) });
    setHistory([{ ...f, flightStatus: mapStageToFlightStatus(f.stageId) }]);
    setTelemetryRecords([pkt]);
    setReceivedPackets(1);
    setLostPackets(0);
    setCorruptedPackets(0);
    setLastPacket({
      packet_no: 1,
      timestamp: pkt.timestamp,
      receivedAtMs: pkt.receivedAtMs,
      flight_status: pkt.flight_status,
    });
    setIsRunning(true);
  }, [disconnectReceiver]);

  // Warn if live receiver stops sending packets for > 5 seconds
  useEffect(() => {
    if (dataSourceMode !== 'live' || receiverStatus !== 'CONNECTED') return undefined;
    const watcher = setInterval(() => {
      if (!lastPacket) return;
      const ageMs = Date.now() - lastPacket.receivedAtMs;
      if (ageMs > 5000) {
        setCommWarning(
          `No telemetry packet received for ${(ageMs / 1000).toFixed(0)}s. Check LoRa link.`
        );
      }
    }, 1500);
    return () => clearInterval(watcher);
  }, [dataSourceMode, receiverStatus, lastPacket]);

  useEffect(() => {
    return () => {
      if (wsClientRef.current) {
        wsClientRef.current.disconnect();
      }
    };
  }, []);

  const applyDemoFrame = useCallback(
    (nextT, activeFaults) => {
      const frame = SimulatedTelemetryAdapter.getFrame(nextT, activeFaults);
      const flightStatus = mapStageToFlightStatus(frame.stageId);
      setElapsedSec(nextT);
      elapsedRef.current = nextT;
      setCurrentFrame({ ...frame, flightStatus });

      setHistory((prev) => {
        const last = prev[prev.length - 1];
        if (last && Math.abs(last.timestampSec - frame.timestampSec) < 0.05) {
          return prev;
        }
        return [...prev, { ...frame, flightStatus }].slice(-MAX_HISTORY_POINTS);
      });

      const currentBucket = Math.floor(nextT / TELEMETRY_SAMPLE_INTERVAL_SEC);
      if (currentBucket > lastSampleBucketRef.current) {
        const newEntries = [];
        for (let b = lastSampleBucketRef.current + 1; b <= currentBucket; b += 1) {
          const sampleSec = b * TELEMETRY_SAMPLE_INTERVAL_SEC;
          const sampledFrame = SimulatedTelemetryAdapter.getFrame(sampleSec, activeFaults);
          recordSeqRef.current += 1;
          if (activeFaults.commLoss) {
            // Simulate realistic packet loss when communication loss fault is toggled
            setLostPackets((prev) => prev + 1);
            setCommWarning(
              `Simulated packet #${recordSeqRef.current} dropped (Communication Loss fault active).`
            );
          } else {
            const pkt = frameToPacket(recordSeqRef.current, sampleSec, sampledFrame);
            newEntries.unshift(pkt);
            setReceivedPackets((prev) => prev + 1);
            setLastPacket({
              packet_no: pkt.packet_no,
              timestamp: pkt.timestamp,
              receivedAtMs: pkt.receivedAtMs,
              flight_status: pkt.flight_status,
            });
            setCommWarning('');
          }
        }
        lastSampleBucketRef.current = currentBucket;
        if (newEntries.length > 0) {
          setTelemetryRecords((prev) => [...newEntries, ...prev].slice(0, MAX_TELEMETRY_RECORDS));
        }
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
    if (dataSourceMode === 'live') {
      setTelemetryRecords([]);
      setHistory([]);
      setReceivedPackets(0);
      setLostPackets(0);
      setCorruptedPackets(0);
      setLastPacket(null);
      setCommWarning('');
      lastLivePacketNoRef.current = null;
      liveSampleIndexRef.current = 0;
      return;
    }

    lastStageRef.current = 'PRE_FLIGHT';
    logCounterRef.current = 1;
    recordSeqRef.current = 1;
    lastSampleBucketRef.current = 0;
    elapsedRef.current = 0;
    const f = SimulatedTelemetryAdapter.getFrame(0, faultsRef.current);
    const pkt = frameToPacket(1, 0, f);
    setElapsedSec(0);
    setCurrentFrame({ ...f, flightStatus: mapStageToFlightStatus(f.stageId) });
    setHistory([{ ...f, flightStatus: mapStageToFlightStatus(f.stageId) }]);
    setTelemetryRecords([pkt]);
    setReceivedPackets(1);
    setLostPackets(0);
    setCorruptedPackets(0);
    setLastPacket({
      packet_no: 1,
      timestamp: pkt.timestamp,
      receivedAtMs: pkt.receivedAtMs,
      flight_status: pkt.flight_status,
    });
    setCommWarning('');
    setDroneTrack(f.droneGps.lat !== null ? [[f.droneGps.lat, f.droneGps.lon]] : []);
    setPayloadTrack([]);
    setLogs([
      makeLogEntry('init-reset', 0, {
        ...STAGE_LOG_MESSAGES.PRE_FLIGHT,
        stageId: 'PRE_FLIGHT',
      }),
    ]);
    setIsRunning(false);
  }, [dataSourceMode]);

  useEffect(() => {
    if (dataSourceMode !== 'demo' || !isRunning) return undefined;

    const timer = setInterval(() => {
      const stepSec = (tickIntervalMs / 1000) * speed;
      const candidate = elapsedRef.current + stepSec;

      if (candidate >= MISSION_META.totalDurationSec) {
        if (loopMission) {
          lastStageRef.current = 'PRE_FLIGHT';
          recordSeqRef.current = 1;
          lastSampleBucketRef.current = 0;
          const startFrame = SimulatedTelemetryAdapter.getFrame(0, faultsRef.current);
          const pkt = frameToPacket(1, 0, startFrame);
          setHistory([]);
          setTelemetryRecords([pkt]);
          setReceivedPackets(1);
          setLostPackets(0);
          setLastPacket({
            packet_no: 1,
            timestamp: pkt.timestamp,
            receivedAtMs: pkt.receivedAtMs,
            flight_status: pkt.flight_status,
          });
          setDroneTrack([]);
          setPayloadTrack([]);
          applyDemoFrame(0, faultsRef.current);
        } else {
          applyDemoFrame(MISSION_META.totalDurationSec, faultsRef.current);
          setIsRunning(false);
        }
        return;
      }

      applyDemoFrame(candidate, faultsRef.current);
    }, tickIntervalMs);

    return () => clearInterval(timer);
  }, [dataSourceMode, isRunning, speed, tickIntervalMs, loopMission, applyDemoFrame]);

  const start = useCallback(() => {
    if (dataSourceMode === 'live') return;
    if (elapsedRef.current >= MISSION_META.totalDurationSec) {
      reset();
    }
    setIsRunning(true);
  }, [dataSourceMode, reset]);

  const pause = useCallback(() => setIsRunning(false), []);

  const toggleFault = useCallback(
    (key) => {
      setFaults((prev) => {
        const nextVal = !prev[key];
        const nextFaults = { ...prev, [key]: nextVal };
        const t = elapsedRef.current;
        const frame = SimulatedTelemetryAdapter.getFrame(t, nextFaults);
        setCurrentFrame({ ...frame, flightStatus: mapStageToFlightStatus(frame.stageId) });

        const catalog = ALERT_CATALOG[key];
        if (nextVal && catalog) {
          pushAlert(catalog, t);
          appendLog(
            {
              severity: catalog.severity,
              category: catalog.category,
              event: `[DEMO FAULT] ${catalog.title}`,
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
              detail: 'Simulated fault condition cleared.',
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
      if (dataSourceMode !== 'demo') return;
      const clamped = Math.max(0, Math.min(MISSION_META.totalDurationSec, targetSec));
      const pts = [];
      const step = Math.max(0.5, clamped / 80);
      for (let s = 0; s <= clamped; s += step) {
        const fr = SimulatedTelemetryAdapter.getFrame(s, faultsRef.current);
        pts.push({ ...fr, flightStatus: mapStageToFlightStatus(fr.stageId) });
      }
      const endFrame = SimulatedTelemetryAdapter.getFrame(clamped, faultsRef.current);
      const endStatus = mapStageToFlightStatus(endFrame.stageId);
      pts.push({ ...endFrame, flightStatus: endStatus });
      setHistory(pts.slice(-MAX_HISTORY_POINTS));

      const maxBucket = Math.floor(clamped / TELEMETRY_SAMPLE_INTERVAL_SEC);
      const rebuiltRecords = [];
      for (let b = 0; b <= maxBucket; b += 1) {
        const sampleSec = b * TELEMETRY_SAMPLE_INTERVAL_SEC;
        const fr = SimulatedTelemetryAdapter.getFrame(sampleSec, faultsRef.current);
        rebuiltRecords.unshift(frameToPacket(b + 1, sampleSec, fr));
      }
      recordSeqRef.current = maxBucket + 1;
      lastSampleBucketRef.current = maxBucket;
      setTelemetryRecords(rebuiltRecords.slice(0, MAX_TELEMETRY_RECORDS));
      setReceivedPackets(maxBucket + 1);
      setLostPackets(0);
      if (rebuiltRecords[0]) {
        setLastPacket({
          packet_no: rebuiltRecords[0].packet_no,
          timestamp: rebuiltRecords[0].timestamp,
          receivedAtMs: rebuiltRecords[0].receivedAtMs,
          flight_status: rebuiltRecords[0].flight_status,
        });
      }
      lastStageRef.current = endFrame.stageId;
      elapsedRef.current = clamped;
      setElapsedSec(clamped);
      setCurrentFrame({ ...endFrame, flightStatus: endStatus });
    },
    [dataSourceMode]
  );

  const totalExpected = receivedPackets + lostPackets;
  const packetReceptionRate =
    totalExpected > 0 ? (receivedPackets / totalExpected) * 100 : 0;

  return {
    dataSourceMode,
    wsUrl,
    setWsUrl,
    receiverStatus,
    receiverDetail,
    connectReceiver,
    disconnectReceiver,
    switchToDemoMode,
    receivedPackets,
    lostPackets,
    corruptedPackets,
    packetReceptionRate,
    lastPacket,
    commWarning,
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
    unackedAlertCount: alerts.filter(
      (a) => !a.acknowledged && (a.severity === 'critical' || a.severity === 'warning')
    ).length,
    start,
    pause,
    reset,
    jumpToTime,
    acknowledgeAlert,
    clearAcknowledgedAlerts,
  };
}
