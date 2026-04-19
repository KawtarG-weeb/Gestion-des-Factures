import React, { ReactNode } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Box,
} from '@mui/material';
import {
  Dashboard,
  People,
  Receipt,
  Settings,
  CheckCircle,
  Logout,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const drawerWidth = 240;

interface LayoutProps {
  children: ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Layout = ({ children, currentPage, onNavigate }: LayoutProps) => {
  const { user, logout, isAdmin } = useAuth();

  const userMenuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: <Dashboard /> },
    { id: 'clients', label: 'Clients', icon: <People /> },
    { id: 'factures', label: 'Factures', icon: <Receipt /> },
  ];

  const adminMenuItems = [
    { id: 'admin-dashboard', label: 'Tableau de bord', icon: <Dashboard /> },
    { id: 'validation', label: 'Validation Factures', icon: <CheckCircle /> },
    { id: 'settings', label: 'Paramètres', icon: <Settings /> },
  ];

  const menuItems = isAdmin ? adminMenuItems : userMenuItems;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Gestion de Factures
          </Typography>
          <Typography variant="body2" sx={{ mr: 2 }}>
            {user?.nom} ({user?.role})
          </Typography>
          <Button color="inherit" onClick={logout} startIcon={<Logout />}>
            Déconnexion
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto', mt: 2 }}>
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.id} disablePadding>
                <ListItemButton
                  selected={currentPage === item.id}
                  onClick={() => onNavigate(item.id)}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
};
