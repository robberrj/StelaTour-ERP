import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  TextField,
  MenuItem,
  Button,
  Chip,
} from '@mui/material';
import {
  FileDownload,
  FilterList,
} from '@mui/icons-material';
import PageHeader from '@stelatour/ui/PageHeader';
import DataTable from '@stelatour/ui/DataTable';
import type { DataTableColumn } from '@stelatour/ui/DataTable';
import { auditLogsService } from '../services/api';

const ACTIONS = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'EXPORT', 'BACKUP', 'RESTORE'];

function AuditLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [total, setTotal] = useState(0);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Filters
  const [filterAction, setFilterAction] = useState('');
  const [filterEntity, setFilterEntity] = useState('');
  const [filterUser, setFilterUser] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await auditLogsService.list({
        page: page + 1,
        pageSize,
        sortBy,
        sortOrder,
        action: filterAction || undefined,
        entity: filterEntity || undefined,
        user: filterUser || undefined,
      });
      if (data.success) {
        setLogs(data.data || []);
        setTotal(data.total || 0);
      }
    } catch {
      // Silent
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortBy, sortOrder, filterAction, filterEntity, filterUser]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleExport = async () => {
    try {
      const response = await auditLogsService.exportExcel();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `audit-logs-${new Date().toISOString().slice(0, 10)}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      // Silent
    }
  };

  const getActionColor = (action: string): 'default' | 'primary' | 'secondary' | 'error' | 'warning' | 'success' | 'info' => {
    switch (action) {
      case 'CREATE': return 'success';
      case 'UPDATE': return 'primary';
      case 'DELETE': return 'error';
      case 'LOGIN': return 'info';
      case 'LOGOUT': return 'warning';
      case 'EXPORT': return 'secondary';
      case 'BACKUP': return 'info';
      case 'RESTORE': return 'warning';
      default: return 'default';
    }
  };

  const columns: DataTableColumn[] = [
    {
      id: 'createdAt',
      label: 'Data/Hora',
      format: (val: string) => val ? new Date(val).toLocaleString('pt-BR') : '-',
    },
    {
      id: 'action',
      label: 'Ação',
      format: (action: string) => (
        <Chip label={action} size="small" color={getActionColor(action)} variant="outlined" />
      ),
    },
    { id: 'entity', label: 'Entidade' },
    { id: 'entityId', label: 'ID' },
    {
      id: 'user',
      label: 'Usuário',
      format: (user: any) => user?.name || user?.username || '-',
    },
    {
      id: 'details',
      label: 'Detalhes',
      format: (details: any) => {
        if (!details) return '-';
        if (typeof details === 'string') return details;
        return JSON.stringify(details).slice(0, 80);
      },
    },
    { id: 'ipAddress', label: 'IP' },
  ];

  return (
    <>
      <PageHeader
        title="Logs de Auditoria"
        subtitle="Histórico de ações do sistema"
        actionLabel="Exportar Excel"
        onAction={handleExport}
        actionIcon={<FileDownload />}
      />

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          select
          label="Ação"
          size="small"
          value={filterAction}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setFilterAction(e.target.value); setPage(0); }}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">Todas</MenuItem>
          {ACTIONS.map((a) => (
            <MenuItem key={a} value={a}>{a}</MenuItem>
          ))}
        </TextField>
        <TextField
          label="Entidade"
          size="small"
          value={filterEntity}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setFilterEntity(e.target.value); setPage(0); }}
          sx={{ minWidth: 150 }}
        />
        <TextField
          label="Usuário"
          size="small"
          value={filterUser}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setFilterUser(e.target.value); setPage(0); }}
          sx={{ minWidth: 150 }}
        />
        <Button
          variant="outlined"
          startIcon={<FilterList />}
          onClick={() => { setFilterAction(''); setFilterEntity(''); setFilterUser(''); setPage(0); }}
        >
          Limpar Filtros
        </Button>
      </Box>

      <DataTable
        columns={columns}
        rows={logs}
        loading={loading}
        page={page}
        pageSize={pageSize}
        total={total}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onPageChange={setPage}
        onPageSizeChange={(s: number) => { setPageSize(s); setPage(0); }}
        onSortChange={(sb: string, so: 'asc' | 'desc') => { setSortBy(sb); setSortOrder(so); }}
        emptyMessage="Nenhum log encontrado"
      />
    </>
  );
}

export default AuditLogs;
