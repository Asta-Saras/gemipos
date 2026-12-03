import React, { useEffect, useState } from 'react';
import { Box, Chip, IconButton, Menu, MenuItem, Tooltip, Typography } from '@mui/material';
import { SettingsOutlined, Menu as MenuIcon, NotificationsNoneOutlined, CheckCircleOutline, ChevronRight } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { RootState } from '../../store/store';
import { setConnected } from '../../store/slices/conversationSlice';
import { workspaceNavigation } from './Sidebar';

export default function Header({ onMenu }: { onMenu: () => void }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const { isConnected, conversationHistory } = useSelector((state: RootState) => state.conversations);
  const { currentPatient } = useSelector((state: RootState) => state.patients);
  const [activityAnchor, setActivityAnchor] = useState<HTMLElement | null>(null);
  const title = workspaceNavigation.find((item) => item.path === pathname)?.text ?? 'Workspace';

  useEffect(() => {
    const controller = new AbortController();
    const checkBackend = async () => {
      let healthy = false;
      try {
        const response = await fetch('/api/health', { headers: { Accept: 'application/json' }, signal: controller.signal });
        healthy = response.ok && (await response.json()).status === 'healthy';
      } catch {
        // Demo conversations remain available when the backend is offline.
      }
      if (!controller.signal.aborted) dispatch(setConnected(healthy));
    };
    void checkBackend();
    const interval = window.setInterval(checkBackend, 30_000);
    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [dispatch]);

  return (
    <Box component="header" className="workspace-topbar">
      <Box className="workspace-breadcrumb">
        <IconButton aria-label="Open navigation" onClick={onMenu} sx={{ display: { xs: 'inline-flex', md: 'none' } }}><MenuIcon /></IconButton>
        <Typography component="span" className="workspace-breadcrumb-root">Workspace</Typography>
        <ChevronRight className="workspace-breadcrumb-root" sx={{ fontSize: 16, color: 'text.secondary' }} />
        <Typography component="span" fontWeight={800} noWrap>{title}</Typography>
      </Box>

      <Box className="workspace-topbar-actions">
        <span className={isConnected ? 'backend-pill online' : 'backend-pill'} role="status">
          <span aria-hidden="true" />{isConnected ? 'Backend connected' : 'Backend offline'}
        </span>
        {currentPatient && (
          <Chip label={currentPatient.name} size="small" variant="outlined" aria-label={'Selected patient: ' + currentPatient.name}
            sx={{ maxWidth: 150, display: { xs: 'none', lg: 'inline-flex' } }} />
        )}
        <Tooltip title="Recent activity">
          <IconButton aria-label="Recent activity" className="topbar-icon" onClick={(event) => setActivityAnchor(event.currentTarget)}>
            <NotificationsNoneOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
        <Menu anchorEl={activityAnchor} open={Boolean(activityAnchor)} onClose={() => setActivityAnchor(null)}>
          <MenuItem disabled sx={{ minWidth: 235 }}>Recent activity</MenuItem>
          {conversationHistory.length ? conversationHistory.slice(-3).reverse().map((entry) => (
            <MenuItem key={entry.conversation_id} onClick={() => { setActivityAnchor(null); navigate('/conversations'); }}>
              <CheckCircleOutline sx={{ mr: 1, fontSize: 17, color: 'primary.main' }} />
              {entry.patient_name || 'Patient'} · Conversation saved
            </MenuItem>
          )) : <MenuItem disabled>No saved conversations yet</MenuItem>}
        </Menu>
        <Tooltip title="Settings">
          <IconButton aria-label="Settings" className="topbar-icon" onClick={() => navigate('/settings')}>
            <SettingsOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
}