import React, { useState } from 'react';
import { useSimulation } from './hooks/useSimulation.js';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import Overview from './pages/Overview.jsx';
import Telemetry from './pages/Telemetry.jsx';
import Graphs from './pages/Graphs.jsx';
import GyroscopeOrientation from './pages/GyroscopeOrientation.jsx';
import MissionLogs from './pages/MissionLogs.jsx';
import Settings from './pages/Settings.jsx';

const PAGE_TITLES = {
  overview: 'CanSat Ground Station',
  telemetry: 'Telemetry Table',
  graphs: 'Live Graphs',
  orientation: 'Gyroscope Orientation',
  logs: 'Event Logs & Warnings',
  settings: 'Receiver & Settings',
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
            telemetryRecords={sim.telemetryRecords}
            dataSourceMode={sim.dataSourceMode}
            wsUrl={sim.wsUrl}
            receiverStatus={sim.receiverStatus}
            receiverDetail={sim.receiverDetail}
            onConnectReceiver={sim.connectReceiver}
            onDisconnectReceiver={sim.disconnectReceiver}
            onSwitchToDemo={sim.switchToDemoMode}
            receivedPackets={sim.receivedPackets}
            lostPackets={sim.lostPackets}
            corruptedPackets={sim.corruptedPackets}
            packetReceptionRate={sim.packetReceptionRate}
            lastPacket={sim.lastPacket}
            commWarning={sim.commWarning}
            unitSystem={unitSystem}
            showGrid={showGrid}
          />
        );
      case 'telemetry':
        return (
          <Telemetry
            frame={sim.currentFrame}
            telemetryRecords={sim.telemetryRecords}
            dataSourceMode={sim.dataSourceMode}
            unitSystem={unitSystem}
          />
        );
      case 'graphs':
        return (
          <Graphs
            history={sim.history}
            dataSourceMode={sim.dataSourceMode}
            unitSystem={unitSystem}
            showGrid={showGrid}
          />
        );
      case 'orientation':
        return (
          <GyroscopeOrientation
            frame={sim.currentFrame}
            dataSourceMode={sim.dataSourceMode}
            isRunning={sim.isRunning}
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
    <div className="mission-bg flex min-h-screen w-full text-slate-900">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        unackedAlertCount={sim.unackedAlertCount}
        dataSourceMode={sim.dataSourceMode}
        receiverStatus={sim.receiverStatus}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          frame={sim.currentFrame}
          dataSourceMode={sim.dataSourceMode}
          receiverStatus={sim.receiverStatus}
          lastPacket={sim.lastPacket}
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
