import React, { useState } from 'react';
import { useSimulation } from './hooks/useSimulation.js';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import Overview from './pages/Overview.jsx';
import Telemetry from './pages/Telemetry.jsx';
import Graphs from './pages/Graphs.jsx';
import Sensors from './pages/Sensors.jsx';
import GPSTracking from './pages/GPSTracking.jsx';
import PayloadRecovery from './pages/PayloadRecovery.jsx';
import MissionLogs from './pages/MissionLogs.jsx';
import Settings from './pages/Settings.jsx';

const PAGE_TITLES = {
  overview: 'Mission Overview',
  telemetry: 'Flight Telemetry',
  graphs: 'Telemetry Graphs',
  sensors: 'Sensor Monitoring',
  gps: 'GPS Tracking',
  recovery: 'Payload & Recovery',
  logs: 'Mission Logs & Alerts',
  settings: 'Simulation & System Settings',
};

export default function App() {
  const [activePage, setActivePage] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unitSystem, setUnitSystem] = useState('metric');
  const [showGrid, setShowGrid] = useState(true);

  const sim = useSimulation();

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return (
          <Overview
            frame={sim.currentFrame}
            history={sim.history}
            alerts={sim.alerts}
            onAcknowledgeAlert={sim.acknowledgeAlert}
            onClearAckAlerts={sim.clearAcknowledgedAlerts}
            unitSystem={unitSystem}
            showGrid={showGrid}
            onNavigate={setActivePage}
          />
        );
      case 'telemetry':
        return (
          <Telemetry
            frame={sim.currentFrame}
            history={sim.history}
            telemetryRecords={sim.telemetryRecords}
            unitSystem={unitSystem}
            showGrid={showGrid}
          />
        );
      case 'graphs':
        return (
          <Graphs
            history={sim.history}
            unitSystem={unitSystem}
            showGrid={showGrid}
          />
        );
      case 'sensors':
        return (
          <Sensors
            frame={sim.currentFrame}
            history={sim.history}
            showGrid={showGrid}
          />
        );
      case 'gps':
        return (
          <GPSTracking
            frame={sim.currentFrame}
            droneTrack={sim.droneTrack}
            payloadTrack={sim.payloadTrack}
          />
        );
      case 'recovery':
        return (
          <PayloadRecovery
            frame={sim.currentFrame}
            history={sim.history}
            unitSystem={unitSystem}
            showGrid={showGrid}
          />
        );
      case 'logs':
        return (
          <MissionLogs
            logs={sim.logs}
            alerts={sim.alerts}
            onAcknowledgeAlert={sim.acknowledgeAlert}
            onClearAckAlerts={sim.clearAcknowledgedAlerts}
          />
        );
      case 'settings':
        return (
          <Settings
            speed={sim.speed}
            onChangeSpeed={sim.setSpeed}
            tickIntervalMs={sim.tickIntervalMs}
            onChangeTickInterval={sim.setTickIntervalMs}
            loopMission={sim.loopMission}
            onToggleLoop={() => sim.setLoopMission((v) => !v)}
            faults={sim.faults}
            onToggleFault={sim.toggleFault}
            onJumpToTime={sim.jumpToTime}
            elapsedSec={sim.elapsedSec}
            unitSystem={unitSystem}
            onChangeUnitSystem={setUnitSystem}
            showGrid={showGrid}
            onToggleGrid={() => setShowGrid((v) => !v)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="mission-bg flex min-h-screen w-full text-slate-100">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        unackedAlertCount={sim.unackedAlertCount}
        linkOnline={sim.currentFrame.linkOnline}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          frame={sim.currentFrame}
          isRunning={sim.isRunning}
          speed={sim.speed}
          onStart={sim.start}
          onPause={sim.pause}
          onReset={sim.reset}
          onChangeSpeed={sim.setSpeed}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          unackedAlertCount={sim.unackedAlertCount}
          onOpenAlerts={() => setActivePage('logs')}
          pageTitle={PAGE_TITLES[activePage]}
        />

        <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-5 lg:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
