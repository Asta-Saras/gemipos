import React from 'react';
import { Box, Button, Card, Chip, Typography } from '@mui/material';
import {
  ArrowForward, AutoAwesomeOutlined, ForumOutlined, HistoryOutlined, HubOutlined, PersonSearchOutlined,
  SpeedOutlined, ArrowOutward, MonitorHeartOutlined,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { RootState } from '../store/store';

const responseSamples = [
  { time: '09:00', seconds: 1.20 }, { time: '10:00', seconds: 1.10 },
  { time: '11:00', seconds: 1.30 }, { time: '12:00', seconds: 1.00 },
  { time: '13:00', seconds: 1.10 }, { time: '14:00', seconds: 1.20 },
];

const actions = [
  { title: 'Find or add a patient', detail: 'Open FHIR search or add a demo record.', icon: PersonSearchOutlined, path: '/patients' },
  { title: 'Open the demo console', detail: 'Practice a conversation with a sample patient.', icon: ForumOutlined, path: '/agents' },
  { title: 'Review conversation history', detail: 'Return to saved conversations.', icon: HistoryOutlined, path: '/conversations' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { selectedFramework, activeAgents } = useSelector((state: RootState) => state.agents);
  const { conversationHistory, activeConversation } = useSelector((state: RootState) => state.conversations);
  const { recentPatients, demoPatients, currentPatient } = useSelector((state: RootState) => state.patients);
  const busyAgents = activeAgents.filter((agent) => agent.status === 'busy').length;
  const responseAverage = activeAgents.length
    ? (activeAgents.reduce((total, agent) => total + agent.response_time, 0) / activeAgents.length).toFixed(1) + 's'
    : '—';

  const metrics = [
    { label: 'Patients', value: recentPatients.length + demoPatients.length, description: 'Recent and demo records', icon: PersonSearchOutlined, tone: 'mint' },
    { label: 'Conversations', value: conversationHistory.length, description: activeConversation ? 'One conversation open' : 'Saved to history', icon: ForumOutlined, tone: 'lavender' },
    { label: 'Agents', value: activeAgents.length, description: busyAgents ? busyAgents + ' currently busy' : 'Configured roles', icon: HubOutlined, tone: 'lime' },
    { label: 'Response time', value: responseAverage, description: 'Sample agent average', icon: SpeedOutlined, tone: 'sand' },
  ];

  return (
    <div className="care-dashboard">
      <section className="care-hero" aria-labelledby="overview-title">
        <img className="care-hero-image" src={(process.env.PUBLIC_URL || '') + '/images/care-heart.jpg'} alt="" />
        <div className="care-hero-copy">
          <div className="care-hero-label"><MonitorHeartOutlined sx={{ fontSize: 16 }} /> Care overview</div>
          <h1 id="overview-title">Care, in focus.</h1>
          <p>Find patients, work through assessments, and keep agent conversations in view.</p>
          <div className="care-hero-actions">
            <Button variant="contained" endIcon={<ArrowForward />} className="care-hero-primary" onClick={() => navigate('/patients')}>Find patients</Button>
            <Button variant="outlined" startIcon={<AutoAwesomeOutlined />} className="care-hero-secondary" onClick={() => navigate('/agents')}>
              {activeConversation ? 'Resume conversation' : 'Open demo console'}
            </Button>
          </div>
        </div>
      </section>

      <section className="care-metrics" aria-label="Workspace metrics">
        {metrics.map(({ label, value, description, icon: Icon, tone }) => (
          <Card className="care-metric" key={label}>
            <span className={'care-metric-icon ' + tone}><Icon fontSize="small" /></span>
            <div><span className="care-metric-label">{label}</span><strong>{value}</strong><small>{description}</small></div>
          </Card>
        ))}
      </section>

      <div className="care-dashboard-columns">
        <Card component="section" className="care-panel">
          <div className="care-panel-header">
            <div><h2>Agent response trend</h2><p>Example response times in seconds</p></div>
            <Chip size="small" label="Sample data" variant="outlined" />
          </div>
          <div className="care-chart" aria-label="Sample response times range from 1 to 1.3 seconds">
            <ResponsiveContainer width="100%" height={192}>
              <AreaChart data={responseSamples} margin={{ top: 13, right: 12, left: -21, bottom: 0 }}>
                <defs><linearGradient id="care-chart-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#4db49a" stopOpacity={0.31} /><stop offset="100%" stopColor="#4db49a" stopOpacity={0.02} />
                </linearGradient></defs>
                <CartesianGrid vertical={false} stroke="#e7eee9" strokeDasharray="4 4" />
                <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={9} tick={{ fontSize: 11, fill: '#596f67' }} />
                <YAxis domain={[0.9, 1.4]} tickCount={4} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#596f67' }} />
                <Tooltip contentStyle={{ borderRadius: 11, border: '1px solid #dbe7df', fontSize: 13 }} />
                <Area type="monotone" dataKey="seconds" name="Response time" unit=" s" stroke="#18816b" strokeWidth={3} fill="url(#care-chart-fill)" activeDot={{ r: 5 }} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card component="section" className="care-panel">
          <div className="care-panel-header"><div><h2>Quick actions</h2><p>{currentPatient ? 'Selected patient · ' + currentPatient.name : 'Start with a patient or open a previous conversation.'}</p></div></div>
          <div className="care-action-list">
            {actions.map(({ title, detail, icon: Icon, path }) => (
              <button key={path} type="button" className="care-action" onClick={() => navigate(path)}>
                <span className="care-action-icon"><Icon fontSize="small" /></span>
                <span><strong>{title}</strong><small>{detail}</small></span>
                <ArrowOutward sx={{ fontSize: 17 }} />
              </button>
            ))}
          </div>
        </Card>
      </div>

      <div className="care-dashboard-columns lower">
        <Card component="section" className="care-panel">
          <div className="care-panel-header">
            <div><h2>Agent roster</h2><p>{selectedFramework === 'autogen' ? 'AutoGen' : 'CrewAI'} workspace</p></div>
            <Button size="small" onClick={() => navigate('/agent-communications')}>View activity</Button>
          </div>
          <div className="care-detail-list">
            {activeAgents.map((agent) => (
              <div className="care-detail-row" key={agent.id}>
                <HubOutlined sx={{ fontSize: 18, color: 'primary.main' }} />
                <div><strong>{agent.name}</strong><small>{agent.specialty}</small></div>
                <Chip label={agent.status} size="small" color={agent.status === 'busy' ? 'warning' : 'default'} variant="outlined" />
              </div>
            ))}
          </div>
        </Card>

        <Card component="section" className="care-panel">
          <div className="care-panel-header"><div><h2>Recent conversations</h2><p>Last saved in this browser</p></div></div>
          {conversationHistory.length ? (
            <div className="care-detail-list">
              {conversationHistory.slice(-3).reverse().map((entry) => (
                <div className="care-detail-row" key={entry.conversation_id}>
                  <ForumOutlined sx={{ fontSize: 18, color: 'primary.main' }} />
                  <div><strong>{entry.patient_name || 'Patient'}</strong><small>{new Date(entry.timestamp).toLocaleDateString()}</small></div>
                </div>
              ))}
              <Button size="small" onClick={() => navigate('/conversations')}>View all conversations</Button>
            </div>
          ) : (
            <Box className="care-empty">
              <HistoryOutlined sx={{ color: 'primary.main' }} />
              <Typography fontWeight={700} variant="body2">No saved conversations yet</Typography>
              <Button size="small" onClick={() => navigate('/agents')}>Open the demo console</Button>
            </Box>
          )}
        </Card>
      </div>
    </div>
  );
}
