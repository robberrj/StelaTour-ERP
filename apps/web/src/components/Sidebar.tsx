import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Divider,
  Tooltip,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Handshake,
  ShoppingCart,
  Event,
  People,
  Flight,
  Business,
  AttachMoney,
  Assessment,
  Person,
  Paid,
  Settings as SettingsIcon,
  BugReport,
  Lan,
} from '@mui/icons-material';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';

const SIDEBAR_WIDTH = 260;
const SIDEBAR_COLLAPSED_WIDTH = 72;

interface MenuItemDef {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  module?: string;
}

const menuItems: MenuItemDef[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { id: 'crm', label: 'CRM', icon: <Handshake />, path: '/crm', module: 'crm' },
  { id: 'sales', label: 'Vendas', icon: <ShoppingCart />, path: '/vendas', module: 'sales' },
  { id: 'reservations', label: 'Reservas', icon: <Event />, path: '/reservas', module: 'reservations' },
  { id: 'clients', label: 'Clientes', icon: <People />, path: '/clientes', module: 'clients' },
  { id: 'products', label: 'Produtos', icon: <Flight />, path: '/produtos', module: 'products' },
  { id: 'suppliers', label: 'Fornecedores', icon: <Business />, path: '/fornecedores', module: 'suppliers' },
  { id: 'financial', label: 'Financeiro', icon: <AttachMoney />, path: '/financeiro', module: 'financial' },
  { id: 'reports', label: 'Relatórios', icon: <Assessment />, path: '/relatorios', module: 'reports' },
  { id: 'sellers', label: 'Vendedores', icon: <Person />, path: '/vendedores', module: 'users' },
  { id: 'commissions', label: 'Comissões', icon: <Paid />, path: '/comissoes', module: 'commissions' },
  { id: 'settings', label: 'Configurações', icon: <SettingsIcon />, path: '/configuracoes', module: 'settings' },
  // Admin tools
  { id: 'logs', label: 'Logs de Auditoria', icon: <BugReport />, path: '/logs', module: 'audit_logs' },
  { id: 'network', label: 'Rede', icon: <Lan />, path: '/rede', module: 'network' },
];

function Sidebar() {
  const { sidebarOpen } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const { hasPermission, isAdmin } = useAuth();

  const handleNavigate = (path: string) => {
    navigate(path);
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  // Filter menu based on permissions
  const visibleItems = menuItems.filter((item) => {
    if (!item.module) return true; // Dashboard always visible
    if (['logs', 'network'].includes(item.id)) return isAdmin;
    return hasPermission(item.module, 'view');
  });

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: sidebarOpen ? SIDEBAR_WIDTH : SIDEBAR_COLLAPSED_WIDTH,
        flexShrink: 0,
        transition: 'width 0.3s',
        '& .MuiDrawer-paper': {
          width: sidebarOpen ? SIDEBAR_WIDTH : SIDEBAR_COLLAPSED_WIDTH,
          transition: 'width 0.3s',
          overflowX: 'hidden',
          borderRight: '1px solid',
          borderColor: 'divider',
        },
      }}
    >
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: sidebarOpen ? 'flex-start' : 'center',
          minHeight: 64,
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            backgroundColor: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 700,
            fontSize: 20,
            flexShrink: 0,
          }}
        >
          S
        </Box>
        {sidebarOpen && (
          <Typography variant="h6" sx={{ ml: 1.5, fontWeight: 700, color: 'primary.main' }}>
            StelaTour
          </Typography>
        )}
      </Box>

      <Divider />

      <List sx={{ px: 1, py: 1 }}>
        {visibleItems.map((item) => {
          const active = isActive(item.path);
          const button = (
            <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigate(item.path)}
                sx={{
                  borderRadius: 2,
                  minHeight: 44,
                  justifyContent: sidebarOpen ? 'initial' : 'center',
                  backgroundColor: active ? 'primary.main' : 'transparent',
                  color: active ? 'white' : 'text.primary',
                  '&:hover': {
                    backgroundColor: active ? 'primary.dark' : 'action.hover',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: active ? 'white' : 'text.secondary',
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {sidebarOpen && <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: active ? 600 : 400 }} />}
              </ListItemButton>
            </ListItem>
          );
          return sidebarOpen ? button : <Tooltip key={item.id} title={item.label} placement="right">{button}</Tooltip>;
        })}
      </List>
    </Drawer>
  );
}

export default Sidebar;
