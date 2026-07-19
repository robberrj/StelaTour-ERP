import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Skeleton,
  Chip,
} from '@mui/material';
import {
  AttachMoney,
  ShoppingCart,
  TrendingUp,
  People,
  Warning,
  FlightTakeoff,
  EmojiEvents,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import PageHeader from '@stelatour/ui/PageHeader';
import StatCard from '@stelatour/ui/StatCard';
import { dashboardService } from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [ranking, setRanking] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, chartRes, rankRes] = await Promise.allSettled([
        dashboardService.getStats(),
        dashboardService.getSalesChart(),
        dashboardService.getRanking(),
      ]);

      if (statsRes.status === 'fulfilled' && statsRes.value.data.success) {
        setStats(statsRes.value.data.data);
      }
      if (chartRes.status === 'fulfilled' && chartRes.value.data.success) {
        setChartData(chartRes.value.data.data || []);
      }
      if (rankRes.status === 'fulfilled' && rankRes.value.data.success) {
        setRanking(rankRes.value.data.data || []);
      }
    } catch {
      // Dashboard will show empty state
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Visão geral do sistema"
      />

      {/* Stat Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Vendas Hoje"
            value={stats ? stats.salesToday?.toString() || '0' : '...'}
            icon={<ShoppingCart />}
            color="#1976d2"
            subtitle={stats ? `${formatCurrency(stats.revenueToday || 0)}` : undefined}
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Vendas no Mês"
            value={stats ? stats.salesMonth?.toString() || '0' : '...'}
            icon={<TrendingUp />}
            color="#2e7d32"
            subtitle={stats ? `${formatCurrency(stats.revenueMonth || 0)}` : undefined}
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Ticket Médio"
            value={stats ? formatCurrency(stats.avgTicket || 0) : '...'}
            icon={<AttachMoney />}
            color="#ed6c02"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Lucro Estimado"
            value={stats ? formatCurrency(stats.profit || 0) : '...'}
            icon={<People />}
            color="#9c27b0"
            loading={loading}
          />
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Receitas e Lucro Mensal
              </Typography>
              {loading ? (
                <Skeleton variant="rectangular" height={300} />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  {chartData.length > 0 ? (
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} />
                      <Tooltip
                        formatter={(value: number) => formatCurrency(value)}
                        labelStyle={{ fontWeight: 600 }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        name="Receita"
                        stroke="#1976d2"
                        strokeWidth={2}
                        dot={{ r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="profit"
                        name="Lucro"
                        stroke="#2e7d32"
                        strokeWidth={2}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  ) : (
                    <BarChart data={[{ month: 'Sem dados', value: 0 }]}>
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Bar dataKey="value" fill="#e0e0e0" />
                    </BarChart>
                  )}
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Ranking */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <EmojiEvents sx={{ color: '#ed6c02' }} />
                <Typography variant="h6" fontWeight={600}>
                  Ranking de Vendedores
                </Typography>
              </Box>
              {loading ? (
                <>
                  <Skeleton variant="text" />
                  <Skeleton variant="text" />
                  <Skeleton variant="text" />
                </>
              ) : ranking.length > 0 ? (
                <List dense>
                  {ranking.map((item: any, idx: number) => (
                    <ListItem key={item.id || idx}>
                      <ListItemIcon>
                        <Chip
                          label={idx + 1}
                          size="small"
                          color={idx === 0 ? 'warning' : 'default'}
                          sx={{ fontWeight: 700, minWidth: 32 }}
                        />
                      </ListItemIcon>
                      <ListItemText
                        primary={item.name}
                        secondary={`${item.sales || 0} vendas - ${formatCurrency(item.revenue || 0)}`}
                        primaryTypographyProps={{ fontWeight: 500, fontSize: 14 }}
                        secondaryTypographyProps={{ fontSize: 12 }}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                  Nenhum dado de ranking disponível
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Bottom Row */}
      <Grid container spacing={3}>
        {/* Overdue accounts */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Warning color="error" />
                <Typography variant="h6" fontWeight={600}>
                  Contas a Vencer (Próximas)
                </Typography>
              </Box>
              {stats?.overdueAccounts?.length > 0 ? (
                <List dense>
                  {stats.overdueAccounts.map((acc: any) => (
                    <ListItem key={acc.id}>
                      <ListItemText
                        primary={acc.description || 'Conta'}
                        secondary={`Vencimento: ${acc.dueDate || '-'}`}
                      />
                      <Chip
                        label={formatCurrency(acc.amount || 0)}
                        color="error"
                        size="small"
                        variant="outlined"
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                  Nenhuma conta vencida
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Upcoming departures */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <FlightTakeoff color="primary" />
                <Typography variant="h6" fontWeight={600}>
                  Próximas Saídas
                </Typography>
              </Box>
              {stats?.upcomingDepartures?.length > 0 ? (
                <List dense>
                  {stats.upcomingDepartures.map((dep: any) => (
                    <ListItem key={dep.id}>
                      <ListItemText
                        primary={dep.destination || 'Destino'}
                        secondary={`Data: ${dep.departureDate || '-'} | Cliente: ${dep.clientName || '-'}`}
                      />
                      <Chip label={dep.status || 'Confirmado'} size="small" color="success" variant="outlined" />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                  Nenhuma saída próxima
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}

export default Dashboard;
