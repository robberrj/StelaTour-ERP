import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Skeleton,
  Grid,
  Button,
} from '@mui/material';
import {
  Computer,
  Wifi,
  Refresh,
  Storage,
  Lan,
} from '@mui/icons-material';
import PageHeader from '@stelatour/ui/PageHeader';
import StatCard from '@stelatour/ui/StatCard';
import { networkService } from '../services/api';

function NetworkPanel() {
  const [clients, setClients] = useState<any[]>([]);
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNetwork();
    const interval = setInterval(loadNetwork, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadNetwork = async () => {
    try {
      const [clientsRes, statusRes] = await Promise.allSettled([
        networkService.getClients(),
        networkService.getStatus(),
      ]);
      if (clientsRes.status === 'fulfilled' && clientsRes.value.data.success) {
        setClients(clientsRes.value.data.data || []);
      }
      if (statusRes.status === 'fulfilled' && statusRes.value.data.success) {
        setStatus(statusRes.value.data.data);
      }
    } catch {
      // Silent
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Painel de Rede"
        subtitle="Clientes conectados e status do servidor"
        extra={
          <Button variant="outlined" startIcon={<Refresh />} onClick={loadNetwork}>
            Atualizar
          </Button>
        }
      />

      {/* Status cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Clientes Conectados"
            value={loading ? '...' : clients.length.toString()}
            icon={<Computer />}
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Modo do Servidor"
            value={status?.mode || (loading ? '...' : 'server')}
            icon={<Storage />}
            color="#2e7d32"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Porta"
            value={status?.port || (loading ? '...' : '3000')}
            icon={<Lan />}
            color="#ed6c02"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="IP Local"
            value={status?.localIp || (loading ? '...' : '-')}
            icon={<Wifi />}
            color="#9c27b0"
          />
        </Grid>
      </Grid>

      {/* Clients List */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Máquinas Conectadas
          </Typography>
          {loading ? (
            <>
              <Skeleton variant="text" />
              <Skeleton variant="text" />
              <Skeleton variant="text" />
            </>
          ) : clients.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              Nenhum cliente conectado no momento
            </Typography>
          ) : (
            <List>
              {clients.map((client: any, idx: number) => (
                <React.Fragment key={client.ip || idx}>
                  <ListItem>
                    <ListItemIcon>
                      <Computer color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={client.hostname || client.ip}
                      secondary={`IP: ${client.ip} | Última atividade: ${client.lastActivity ? new Date(client.lastActivity).toLocaleString('pt-BR') : '-'}`}
                      primaryTypographyProps={{ fontWeight: 500 }}
                    />
                    <Chip
                      label={client.status || 'online'}
                      color="success"
                      size="small"
                      variant="outlined"
                    />
                  </ListItem>
                  {idx < clients.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </>
  );
}

export default NetworkPanel;
