import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';
import Header from './components/Layout/Header';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './pages/Dashboard';
import PatientSearch from './pages/PatientSearch';
import AgentConsole from './pages/AgentConsole';
import RealAgentConsole from './pages/RealAgentConsole';
import ConversationHistory from './pages/ConversationHistory';
import AgentCommunicationHistory from './pages/AgentCommunicationHistory';
import Settings from './pages/Settings';

const App: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box className="workspace-layout">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <Box className="workspace-body">
        <Header onMenu={() => setMobileOpen(true)} />
        <Box component="main" className="workspace-main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients" element={<PatientSearch />} />
            <Route path="/agents" element={<AgentConsole />} />
            <Route path="/real-agents" element={<RealAgentConsole />} />
            <Route path="/conversations" element={<ConversationHistory />} />
            <Route path="/agent-communications" element={<AgentCommunicationHistory />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Box>
      </Box>
    </Box>
  );
};

export default App;
