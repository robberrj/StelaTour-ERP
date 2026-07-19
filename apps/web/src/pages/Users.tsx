import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Switch,
  FormControlLabel,
  Alert,
  Tooltip,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  LockReset,
} from '@mui/icons-material';
import PageHeader from '@stelatour/ui/PageHeader';
import DataTable from '@stelatour/ui/DataTable';
import type { DataTableColumn } from '@stelatour/ui/DataTable';
import ConfirmDialog from '@stelatour/ui/ConfirmDialog';
import { usersService } from '../services/api';

const ROLES = ['Administrador', 'Gerente', 'Financeiro', 'Vendedor'];

function Users() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [total, setTotal] = useState(0);
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Form dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '', roleIds: [] as string[] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Confirm delete
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  // Reset password dialog
  const [resetOpen, setResetOpen] = useState(false);
  const [resetUser, setResetUser] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await usersService.list({ page: page + 1, pageSize, sortBy, sortOrder });
      if (data.success) {
        setUsers(data.data || []);
        setTotal(data.total || 0);
      }
    } catch {
      // Silent fail
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortBy, sortOrder]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openCreateDialog = () => {
    setEditingUser(null);
    setForm({ name: '', username: '', email: '', password: '', roleIds: [] });
    setError('');
    setDialogOpen(true);
  };

  const openEditDialog = (user: any) => {
    setEditingUser(user);
    setForm({
      name: user.name || '',
      username: user.username || '',
      email: user.email || '',
      password: '',
      roleIds: user.roles?.map((r: any) => r.id || r) || [],
    });
    setError('');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setError('');
    if (!form.name || !form.username) {
      setError('Nome e usuário são obrigatórios');
      return;
    }
    if (!editingUser && !form.password) {
      setError('Senha é obrigatória para novos usuários');
      return;
    }
    setSaving(true);
    try {
      if (editingUser) {
        await usersService.update(editingUser.id, form);
      } else {
        await usersService.create(form);
      }
      setDialogOpen(false);
      loadUsers();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await usersService.remove(deleteTarget.id);
      setDeleteTarget(null);
      loadUsers();
    } catch {
      // Silent fail
    }
  };

  const handleToggleActive = async (user: any) => {
    try {
      await usersService.toggleActive(user.id);
      loadUsers();
    } catch {
      // Silent fail
    }
  };

  const handleResetPassword = async () => {
    if (!resetUser || !newPassword) return;
    try {
      await usersService.resetPassword(resetUser.id, newPassword);
      setResetOpen(false);
      setNewPassword('');
      setResetUser(null);
    } catch {
      // Silent fail
    }
  };

  const columns: DataTableColumn[] = [
    { id: 'name', label: 'Nome' },
    { id: 'username', label: 'Usuário' },
    { id: 'email', label: 'Email' },
    {
      id: 'roles',
      label: 'Perfis',
      sortable: false,
      format: (roles: any[]) =>
        roles?.length ? (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
            {roles.map((r: any) => (
              <Chip key={r.id || r} label={r.name || r} size="small" color="primary" variant="outlined" />
            ))}
          </Box>
        ) : '-',
    },
    {
      id: 'active',
      label: 'Ativo',
      align: 'center',
      format: (active: boolean, row: any) => (
        <Switch
          checked={active}
          size="small"
          onChange={() => handleToggleActive(row)}
        />
      ),
    },
    {
      id: 'actions',
      label: 'Ações',
      align: 'right',
      sortable: false,
      render: (row: any) => (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Tooltip title="Resetar senha">
            <IconButton
              size="small"
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                setResetUser(row);
                setNewPassword('');
                setResetOpen(true);
              }}
            >
              <LockReset fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Editar">
            <IconButton
              size="small"
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                openEditDialog(row);
              }}
            >
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Excluir">
            <IconButton
              size="small"
              color="error"
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                setDeleteTarget(row);
              }}
            >
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Usuários"
        subtitle="Gerenciar usuários e permissões"
        actionLabel="Novo Usuário"
        onAction={openCreateDialog}
        actionIcon={<Add />}
      />

      <DataTable
        columns={columns}
        rows={users}
        loading={loading}
        page={page}
        pageSize={pageSize}
        total={total}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onPageChange={setPage}
        onPageSizeChange={(s) => { setPageSize(s); setPage(0); }}
        onSortChange={(sb, so) => { setSortBy(sb); setSortOrder(so); }}
        emptyMessage="Nenhum usuário encontrado"
      />

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingUser ? 'Editar Usuário' : 'Novo Usuário'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2, mt: 1 }}>{error}</Alert>}
          <TextField
            label="Nome completo"
            fullWidth
            value={form.name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, name: e.target.value })}
            margin="normal"
            autoFocus
          />
          <TextField
            label="Usuário (login)"
            fullWidth
            value={form.username}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, username: e.target.value })}
            margin="normal"
            autoComplete="off"
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            value={form.email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, email: e.target.value })}
            margin="normal"
          />
          <TextField
            label={editingUser ? 'Nova senha (deixe vazio para manter)' : 'Senha'}
            type="password"
            fullWidth
            value={form.password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, password: e.target.value })}
            margin="normal"
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Perfis</InputLabel>
            <Select
              multiple
              label="Perfis"
              value={form.roleIds}
              onChange={(e: any) => setForm({ ...form, roleIds: e.target.value as string[] })}
              renderValue={(selected: any) => (
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {(selected as string[]).map((val) => (
                    <Chip key={val} label={val} size="small" />
                  ))}
                </Box>
              )}
            >
              {ROLES.map((role) => (
                <MenuItem key={role} value={role}>{role}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Excluir Usuário"
        message={`Tem certeza que deseja excluir "${deleteTarget?.name}"?`}
        confirmColor="error"
        confirmLabel="Excluir"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Reset password dialog */}
      <Dialog open={resetOpen} onClose={() => setResetOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Resetar Senha</DialogTitle>
        <DialogContent>
          <TextField
            label="Nova senha"
            type="password"
            fullWidth
            value={newPassword}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
            margin="normal"
            autoFocus
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleResetPassword} disabled={!newPassword}>
            Resetar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default Users;
