import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  InputBase,
  Badge,
  Menu,
  MenuItem,
  Box,
  Avatar,
  Divider,
  ListItemIcon,
  Paper,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Search as SearchIcon,
  Notifications as NotificationsIcon,
  AccountCircle,
  Logout,
  Settings,
  Brightness4,
  Brightness7,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useApp } from '../contexts/AppContext';
import { useAppTheme } from '../theme/ThemeProvider';
import { dashboardService } from '../services/api';

function TopBar() {
  const { user, logout } = useAuth();
  const { toggleSidebar } = useApp();
  const { mode, toggleTheme } = useAppTheme();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notifAnchor, setNotifAnchor] = useState<null | HTMLElement>(null);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      const { data } = await dashboardService.getNotifications();
      if (data.success) setNotifications(data.data);
    } catch {}
  };

  const handleLogout = async () => {
    setAnchorEl(null);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <AppBar
      position="sticky"
      color="default"
      elevation={0}
      sx={{ borderBottom: '1px solid', borderColor: 'divider', backgroundColor: 'background.paper' }}
    >
      <Toolbar>
        <IconButton onClick={toggleSidebar} edge="start" sx={{ mr: 2 }}>
          <MenuIcon />
        </IconButton>

        {/* Global search */}
        <Paper
          sx={{
            display: 'flex',
            alignItems: 'center',
            px: 2,
            py: 0.5,
            flexGrow: 1,
            maxWidth: 500,
            borderRadius: 2,
            backgroundColor: 'background.default',
          }}
          elevation={0}
        >
          <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
          <InputBase
            placeholder="Pesquisar clientes, vendas, reservas..."
            sx={{ flexGrow: 1, fontSize: 14 }}
          />
        </Paper>

        <Box sx={{ flexGrow: 1 }} />

        <IconButton onClick={toggleTheme} sx={{ mx: 1 }}>
          {mode === 'light' ? <Brightness4 /> : <Brightness7 />}
        </IconButton>

        <IconButton onClick={(e) => setNotifAnchor(e.currentTarget)} sx={{ mx: 1 }}>
          <Badge badgeContent={notifications.length} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>

        <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ ml: 1 }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14 }}>
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </Avatar>
        </IconButton>

        {/* User menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem disabled>
            <Typography variant="body2" fontWeight={600}>
              {user?.name}
            </Typography>
          </MenuItem>
          <MenuItem disabled>
            <Typography variant="caption" color="text.secondary">
              {user?.roles?.join(', ')}
            </Typography>
          </MenuItem>
          <Divider />
          <MenuItem onClick={() => { setAnchorEl(null); navigate('/configuracoes'); }}>
            <ListItemIcon><Settings fontSize="small" /></ListItemIcon>
            Configurações
          </MenuItem>
          <MenuItem onClick={handleLogout}>
            <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
            Sair
          </MenuItem>
        </Menu>

        {/* Notifications menu */}
        <Menu
          anchorEl={notifAnchor}
          open={Boolean(notifAnchor)}
          onClose={() => setNotifAnchor(null)}
          PaperProps={{ sx: { width: 360, maxHeight: 400 } }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem disabled>
            <Typography fontWeight={600}>Notificações</Typography>
          </MenuItem>
          <Divider />
          {notifications.length === 0 ? (
            <MenuItem disabled>
              <Typography variant="body2" color="text.secondary">
                Nenhuma notificação
              </Typography>
            </MenuItem>
          ) : (
            <List dense>
              {notifications.map((n) => (
                <ListItem key={n.id}>
                  <ListItemText
                    primary={n.title}
                    secondary={n.message}
                    primaryTypographyProps={{ fontWeight: 500, fontSize: 14 }}
                    secondaryTypographyProps={{ fontSize: 12 }}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </Menu>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
