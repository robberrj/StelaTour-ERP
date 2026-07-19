import React from 'react';
import { Chip } from '@mui/material';

export interface StatusBadgeProps {
  status: string;
  label?: string;
  size?: 'small' | 'medium';
}

const STATUS_COLORS: Record<string, 'success' | 'warning' | 'error' | 'info' | 'default' | 'primary' | 'secondary'> = {
  draft: 'default',
  pending: 'warning',
  confirmed: 'info',
  paid: 'success',
  received: 'success',
  completed: 'success',
  signed: 'success',
  approved: 'success',
  active: 'success',
  cancelled: 'error',
  refunded: 'error',
  failed: 'error',
  overdue: 'error',
  lost: 'error',
  sent: 'primary',
  accepted: 'success',
  rejected: 'error',
  expired: 'default',
  new: 'info',
  contacted: 'primary',
  qualified: 'warning',
  converted: 'success',
  in_progress: 'info',
  done: 'success',
};

const STATUS_LABELS: Record<string, string> = {
  draft: 'Rascunho',
  pending: 'Pendente',
  confirmed: 'Confirmado',
  paid: 'Pago',
  received: 'Recebido',
  completed: 'Concluído',
  signed: 'Assinado',
  approved: 'Aprovado',
  active: 'Ativo',
  cancelled: 'Cancelado',
  refunded: 'Estornado',
  failed: 'Falhou',
  overdue: 'Vencido',
  lost: 'Perdido',
  sent: 'Enviado',
  accepted: 'Aceito',
  rejected: 'Rejeitado',
  expired: 'Expirado',
  new: 'Novo',
  contacted: 'Contactado',
  qualified: 'Qualificado',
  converted: 'Convertido',
  in_progress: 'Em andamento',
  done: 'Concluído',
};

function StatusBadge({ status, label, size = 'small' }: StatusBadgeProps): React.ReactElement {
  const color = STATUS_COLORS[status] || 'default';
  const displayLabel = label || STATUS_LABELS[status] || status;
  return <Chip label={displayLabel} color={color} size={size} variant="outlined" />;
}

export default StatusBadge;
