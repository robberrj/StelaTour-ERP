import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  CircularProgress,
} from '@mui/material';
import {
  Save,
  Backup,
  Palette,
  Business,
  Storage,
  Restore,
} from '@mui/icons-material';
import PageHeader from '@stelatour/ui/PageHeader';
import { settingsService } from '../services/api';
import { useAppTheme } from '../theme/ThemeProvider';

function Settings() {
  const [tab, setTab] = useState(0);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [backups, setBackups] = useState<any[]>([]);
  const [message, setMessage] = useState({ type: '' as 'success' | 'error', text: '' });
  const { mode, toggleTheme } = useAppTheme();

  useEffect(() => {
    loadSettings();
    loadBackups();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const { data } = await settingsService.getAll();
      if (data.success) {
        const map: Record<string, string> = {};
        (data.data || []).forEach((s: any) => { map[s.key] = s.value; });
        setSettings(map);
      }
    } catch {
      // Silent
    } finally {
      setLoading(false);
    }
  };

  const loadBackups = async () => {
    try {
      const { data } = await settingsService.listBackups();
      if (data.success) setBackups(data.data || []);
    } catch {
      // Silent
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      await settingsService.update(settings);
      setMessage({ type: 'success', text: 'Configurações salvas com sucesso!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Erro ao salvar' });
    } finally {
      setSaving(false);
    }
  };

  const handleBackup = async () => {
    setBackingUp(true);
    try {
      await settingsService.triggerBackup();
      setMessage({ type: 'success', text: 'Backup realizado com sucesso!' });
      loadBackups();
    } catch {
      setMessage({ type: 'error', text: 'Erro ao realizar backup' });
    } finally {
      setBackingUp(false);
    }
  };

  const handleRestore = async (id: string) => {
    try {
      await settingsService.restoreBackup(id);
      setMessage({ type: 'success', text: 'Backup restaurado com sucesso!' });
      loadSettings();
    } catch {
      setMessage({ type: 'error', text: 'Erro ao restaurar backup' });
    }
  };

  const updateField = (key: string, value: string) => {
    setSettings((prev: Record<string, string>) => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <PageHeader title="Configurações" subtitle="Configurações do sistema e empresa" />

      {message.text && (
        <Alert
          severity={message.type}
          onClose={() => setMessage({ type: '', text: '' })}
          sx={{ mb: 2 }}
        >
          {message.text}
        </Alert>
      )}

      <Card>
        <Tabs value={tab} onChange={(_: React.SyntheticEvent, v: number) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab icon={<Business />} iconPosition="start" label="Empresa" />
          <Tab icon={<Palette />} iconPosition="start" label="Aparência" />
          <Tab icon={<Storage />} iconPosition="start" label="Sistema" />
          <Tab icon={<Backup />} iconPosition="start" label="Backup" />
        </Tabs>

        <CardContent sx={{ p: 3 }}>
          {/* Company Tab */}
          {tab === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Nome da Empresa"
                  fullWidth
                  value={settings['company.name'] || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('company.name', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="CNPJ"
                  fullWidth
                  value={settings['company.cnpj'] || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('company.cnpj', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Email"
                  fullWidth
                  value={settings['company.email'] || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('company.email', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Telefone"
                  fullWidth
                  value={settings['company.phone'] || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('company.phone', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Endereço"
                  fullWidth
                  value={settings['company.address'] || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('company.address', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="SMTP Host"
                  fullWidth
                  value={settings['smtp.host'] || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('smtp.host', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="SMTP Porta"
                  fullWidth
                  value={settings['smtp.port'] || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('smtp.port', e.target.value)}
                />
              </Grid>
            </Grid>
          )}

          {/* Appearance Tab */}
          {tab === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom>Tema</Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={mode === 'dark'}
                    onChange={toggleTheme}
                  />
                }
                label={`Modo escuro ${mode === 'dark' ? '(ativo)' : '(desativado)'}`}
              />
              <Divider sx={{ my: 3 }} />
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Cor Primária"
                    fullWidth
                    value={settings['theme.primaryColor'] || '#1976d2'}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('theme.primaryColor', e.target.value)}
                    helperText="Ex: #1976d2"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Cor Secundária"
                    fullWidth
                    value={settings['theme.secondaryColor'] || '#9c27b0'}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('theme.secondaryColor', e.target.value)}
                    helperText="Ex: #9c27b0"
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {/* System Tab */}
          {tab === 2 && (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Porta do Servidor"
                  fullWidth
                  value={settings['server.port'] || '3000'}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('server.port', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Modo (server/client)"
                  fullWidth
                  value={settings['server.mode'] || 'server'}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('server.mode', e.target.value)}
                  helperText="server = este é o servidor, client = conectar a outro IP"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="IP do Servidor (modo client)"
                  fullWidth
                  value={settings['server.remoteIp'] || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('server.remoteIp', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Session Timeout (minutos)"
                  fullWidth
                  value={settings['session.timeout'] || '480'}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('session.timeout', e.target.value)}
                />
              </Grid>
            </Grid>
          )}

          {/* Backup Tab */}
          {tab === 3 && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Button
                  variant="contained"
                  startIcon={backingUp ? <CircularProgress size={20} color="inherit" /> : <Backup />}
                  onClick={handleBackup}
                  disabled={backingUp}
                >
                  {backingUp ? 'Realizando backup...' : 'Fazer Backup Agora'}
                </Button>
              </Box>
              <Typography variant="h6" gutterBottom>Backups Anteriores</Typography>
              {backups.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Nenhum backup encontrado
                </Typography>
              ) : (
                <List>
                  {backups.map((b: any) => (
                    <ListItem key={b.id}>
                      <ListItemText
                        primary={b.filename || `Backup ${b.id}`}
                        secondary={`Criado em: ${new Date(b.createdAt).toLocaleString('pt-BR')} | Tamanho: ${b.size || '-'}`}
                      />
                      <ListItemSecondaryAction>
                        <IconButton onClick={() => handleRestore(b.id)} size="small">
                          <Restore />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          )}

          {/* Save button */}
          <Divider sx={{ my: 3 }} />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <Save />}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Salvando...' : 'Salvar Configurações'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </>
  );
}

export default Settings;
