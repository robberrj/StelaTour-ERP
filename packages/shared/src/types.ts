// =============================================================================
// StelaTour ERP - Shared Types
// =============================================================================

// Auth / User
export interface LoginRequest {
  username: string;
  password: string;
  remember?: boolean;
}

export interface LoginResponse {
  user: UserSession;
  token: string;
  refreshToken: string;
  expiresAt: number;
}

export interface UserSession {
  id: string;
  companyId: string;
  name: string;
  email: string;
  username: string;
  avatar?: string | null;
  phone?: string | null;
  roles: string[];
  permissions: string[]; // format: "module:action"
}

export interface JwtPayload {
  sub: string;           // userId
  companyId: string;
  username: string;
  roles: string[];
  iat?: number;
  exp?: number;
}

// Permissions
export type PermissionAction = 'view' | 'create' | 'edit' | 'delete';

export type PermissionModule =
  | 'dashboard'
  | 'crm'
  | 'clients'
  | 'leads'
  | 'sales'
  | 'reservations'
  | 'quotes'
  | 'contracts'
  | 'products'
  | 'suppliers'
  | 'financial'
  | 'accounts_payable'
  | 'accounts_receivable'
  | 'cash_register'
  | 'bank_accounts'
  | 'commissions'
  | 'goals'
  | 'reports'
  | 'users'
  | 'settings'
  | 'audit_logs'
  | 'network'
  | 'backup'
  | 'notifications';

// Status enums
export type SaleStatus = 'draft' | 'confirmed' | 'paid' | 'cancelled' | 'refunded';
export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';
export type ContractStatus = 'draft' | 'signed' | 'cancelled';
export type PaymentStatus = 'pending' | 'completed' | 'cancelled' | 'refunded';
export type InstallmentStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
export type TaskStatus = 'pending' | 'in_progress' | 'done' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high';
export type PaymentMethod = 'cash' | 'pix' | 'credit_card' | 'debit_card' | 'bank_transfer' | 'check';
export type AccountStatus = 'pending' | 'paid' | 'received' | 'overdue' | 'cancelled';
export type CommissionStatus = 'pending' | 'paid' | 'cancelled';
export type NotificationType = 'warning' | 'info' | 'success' | 'error';

// Generic API responses
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedRequest {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

// Dashboard
export interface DashboardStats {
  salesToday: { count: number; total: number };
  salesMonth: { count: number; total: number };
  averageTicket: number;
  profit: number;
  overdueAccounts: number;
  upcomingDepartures: number;
  availableCommissions: number;
  cashFlow: { income: number; outcome: number; balance: number };
  monthlyRevenue: { month: string; revenue: number; profit: number }[];
  topSellers: { name: string; total: number; count: number }[];
}

// Network
export interface NetworkClient {
  id: string;
  ip: string;
  hostname?: string;
  username?: string;
  connectedAt: Date;
  lastActivity: Date;
  status: 'online' | 'idle' | 'offline';
}

// Audit
export interface AuditLogEntry {
  id: string;
  userId?: string;
  userName?: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: string;
  ip?: string;
  createdAt: Date;
}

// Settings
export interface SystemSettings {
  company_name: string;
  company_cnpj: string;
  company_email: string;
  company_phone: string;
  default_currency: string;
  date_format: string;
  timezone: string;
  app_mode: 'server' | 'client';
  theme: string;
  backup_auto: string;
  backup_time: string;
  language: string;
  smtp_host?: string;
  smtp_port?: string;
  smtp_user?: string;
  smtp_from?: string;
}

// Menu
export interface MenuItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  module: PermissionModule;
  children?: MenuItem[];
  badge?: number;
}
