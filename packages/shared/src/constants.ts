// =============================================================================
// StelaTour ERP - Constants
// =============================================================================

export const ROLES = {
  ADMINISTRADOR: 'Administrador',
  GERENTE: 'Gerente',
  FINANCEIRO: 'Financeiro',
  VENDEDOR: 'Vendedor',
} as const;

export const MODULES = [
  'dashboard',
  'crm',
  'clients',
  'leads',
  'sales',
  'reservations',
  'quotes',
  'contracts',
  'products',
  'suppliers',
  'financial',
  'accounts_payable',
  'accounts_receivable',
  'cash_register',
  'bank_accounts',
  'commissions',
  'goals',
  'reports',
  'users',
  'settings',
  'audit_logs',
  'network',
  'backup',
  'notifications',
] as const;

export const ACTIONS = ['view', 'create', 'edit', 'delete'] as const;

export const SALE_STATUS = {
  DRAFT: 'draft',
  CONFIRMED: 'confirmed',
  PAID: 'paid',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
} as const;

export const RESERVATION_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
} as const;

export const RESERVATION_TYPES = [
  'flight',
  'hotel',
  'cruise',
  'car',
  'tour',
  'insurance',
  'package',
] as const;

export const LEAD_STATUS = {
  NEW: 'new',
  CONTACTED: 'contacted',
  QUALIFIED: 'qualified',
  CONVERTED: 'converted',
  LOST: 'lost',
} as const;

export const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
  CANCELLED: 'cancelled',
} as const;

export const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
} as const;

export const PAYMENT_METHODS = [
  'cash',
  'pix',
  'credit_card',
  'debit_card',
  'bank_transfer',
  'check',
] as const;

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
} as const;

export const INSTALLMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
} as const;

export const ACCOUNT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  OVERDUE: 'overdue',
  CANCELLED: 'cancelled',
} as const;

export const COMMISSION_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  CANCELLED: 'cancelled',
} as const;

export const SUPPLIER_TYPES = [
  'airline',
  'hotel',
  'cruise',
  'insurance',
  'car_rental',
  'tour',
  'receptive',
  'consolidator',
] as const;

export const PRODUCT_TYPES = [
  'flight',
  'hotel',
  'cruise',
  'tour',
  'insurance',
  'car',
  'package',
  'other',
] as const;

export const NOTIFICATION_TYPES = {
  WARNING: 'warning',
  INFO: 'info',
  SUCCESS: 'success',
  ERROR: 'error',
} as const;

export const AUDIT_ACTIONS = [
  'CREATE',
  'UPDATE',
  'DELETE',
  'VIEW',
  'LOGIN',
  'LOGOUT',
  'EXPORT',
  'IMPORT',
  'PRINT',
] as const;

export const BACKUP_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

// UI / Menu
export const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'Dashboard', path: '/', module: 'dashboard' },
  { id: 'crm', label: 'CRM', icon: 'Handshake', path: '/crm', module: 'crm' },
  { id: 'sales', label: 'Vendas', icon: 'ShoppingCart', path: '/vendas', module: 'sales' },
  { id: 'reservations', label: 'Reservas', icon: 'Event', path: '/reservas', module: 'reservations' },
  { id: 'clients', label: 'Clientes', icon: 'People', path: '/clientes', module: 'clients' },
  { id: 'products', label: 'Produtos', icon: 'Flight', path: '/produtos', module: 'products' },
  { id: 'suppliers', label: 'Fornecedores', icon: 'Business', path: '/fornecedores', module: 'suppliers' },
  { id: 'financial', label: 'Financeiro', icon: 'AttachMoney', path: '/financeiro', module: 'financial' },
  { id: 'reports', label: 'Relatórios', icon: 'Assessment', path: '/relatorios', module: 'reports' },
  { id: 'sellers', label: 'Vendedores', icon: 'Person', path: '/vendedores', module: 'users' },
  { id: 'commissions', label: 'Comissões', icon: 'Paid', path: '/comissoes', module: 'commissions' },
  { id: 'settings', label: 'Configurações', icon: 'Settings', path: '/configuracoes', module: 'settings' },
] as const;
