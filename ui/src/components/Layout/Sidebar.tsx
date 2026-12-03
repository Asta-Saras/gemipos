import React from 'react';
import { Box, ButtonBase, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { SpaceDashboardOutlined, PersonSearchOutlined, ForumOutlined, HubOutlined, HistoryOutlined, TimelineOutlined, SettingsOutlined, MonitorHeartOutlined, ArrowOutward } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

export const sidebarWidth = 232;

export const workspaceNavigation = [
  { text: 'Overview', icon: SpaceDashboardOutlined, path: '/' },
  { text: 'Patient Search', icon: PersonSearchOutlined, path: '/patients' },
  { text: 'Demo Console', icon: ForumOutlined, path: '/agents' },
  { text: 'Real Agent Console', icon: HubOutlined, path: '/real-agents' },
  { text: 'Conversation History', icon: HistoryOutlined, path: '/conversations' },
  { text: 'Agent Communications', icon: TimelineOutlined, path: '/agent-communications' },
  { text: 'Settings', icon: SettingsOutlined, path: '/settings' },
];

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const go = (path: string) => {
    navigate(path);
    onClose();
  };

  const renderLink = ({ text, icon: Icon, path }: typeof workspaceNavigation[number]) => (
    <ListItemButton key={path} selected={pathname === path} aria-current={pathname === path ? 'page' : undefined}
      onClick={() => go(path)} className="workspace-nav-link">
      <ListItemIcon><Icon fontSize="small" /></ListItemIcon>
      <ListItemText primary={text} primaryTypographyProps={{ fontSize: 13, fontWeight: pathname === path ? 700 : 500 }} />
    </ListItemButton>
  );

  const navigation = (
    <Box className="workspace-sidebar">
      <ButtonBase className="workspace-brand" onClick={() => go('/')} aria-label="Healthcare AI overview">
        <span className="workspace-brand-mark"><MonitorHeartOutlined fontSize="small" /></span>
        <span><strong>Healthcare AI</strong><small>Care workspace</small></span>
      </ButtonBase>

      <Box component="nav" aria-label="Workspace navigation">
        <Typography className="workspace-nav-caption" component="div">Workspace</Typography>
        <List disablePadding>{workspaceNavigation.slice(0, 4).map(renderLink)}</List>
        <Typography className="workspace-nav-caption workspace-nav-caption-spaced" component="div">Activity</Typography>
        <List disablePadding>{workspaceNavigation.slice(4).map(renderLink)}</List>
      </Box>

      <ButtonBase className="sidebar-demo-link" onClick={() => go('/agents')}>
        <ForumOutlined fontSize="small" />
        <span><strong>Try the demo</strong><small>Practice with sample patients</small></span>
        <ArrowOutward sx={{ fontSize: 15 }} />
      </ButtonBase>
    </Box>
  );

  return (
    <>
      <Drawer variant="permanent" sx={{
        display: { xs: 'none', md: 'block' }, width: sidebarWidth, flexShrink: 0,
        '& .MuiDrawer-paper': { width: sidebarWidth, border: 0 },
      }}>
        {navigation}
      </Drawer>
      <Drawer variant="temporary" open={mobileOpen} onClose={onClose} sx={{
        display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: sidebarWidth, border: 0 },
      }}>
        {navigation}
      </Drawer>
    </>
  );
}