// =============================================================================
// StelaTour ERP - Reports Package (Stub for Milestone 1)
// =============================================================================
// This package will contain report generators for:
// - Sales reports (daily, monthly, yearly, by seller, by product)
// - Financial reports (cash flow, accounts payable/receivable, profit/loss)
// - Client reports (top clients, client list, interactions)
// - Commission reports (by seller, by period, by rules)
// - Inventory reports (product list, supplier list, stock)
// - Custom reports (user-defined filters and columns)
//
// Each report will support:
// - PDF export (via @stelatour/pdf)
// - Excel export (via exceljs)
// - Screen preview (data + chart config)
// - Scheduled generation (via cron jobs in future milestones)
// =============================================================================

export interface ReportConfig {
  name: string;
  description: string;
  module: string;
  filters: Record<string, any>;
  columns: string[];
  groupBy?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  chartType?: 'bar' | 'line' | 'pie';
}

export interface ReportResult {
  title: string;
  subtitle?: string;
  columns: { id: string; label: string; type: 'string' | 'number' | 'date' | 'currency' }[];
  rows: Record<string, any>[];
  totals?: Record<string, number>;
  chart?: {
    type: string;
    dataKey: string;
    categories: string[];
    series: { name: string; data: number[] }[];
  };
}

/**
 * Stub: Generate a sales report
 */
export async function generateSalesReport(_config: ReportConfig): Promise<ReportResult> {
  // TODO: Implement in Milestone 2
  return {
    title: 'Relatório de Vendas',
    subtitle: 'Período não especificado',
    columns: [
      { id: 'date', label: 'Data', type: 'date' },
      { id: 'seller', label: 'Vendedor', type: 'string' },
      { id: 'client', label: 'Cliente', type: 'string' },
      { id: 'amount', label: 'Valor', type: 'currency' },
      { id: 'status', label: 'Status', type: 'string' },
    ],
    rows: [],
    totals: { amount: 0 },
  };
}

/**
 * Stub: Generate a financial report
 */
export async function generateFinancialReport(_config: ReportConfig): Promise<ReportResult> {
  // TODO: Implement in Milestone 2
  return {
    title: 'Relatório Financeiro',
    columns: [
      { id: 'date', label: 'Data', type: 'date' },
      { id: 'description', label: 'Descrição', type: 'string' },
      { id: 'type', label: 'Tipo', type: 'string' },
      { id: 'amount', label: 'Valor', type: 'currency' },
    ],
    rows: [],
    totals: { amount: 0 },
  };
}

/**
 * Stub: Generate a commission report
 */
export async function generateCommissionReport(_config: ReportConfig): Promise<ReportResult> {
  // TODO: Implement in Milestone 2
  return {
    title: 'Relatório de Comissões',
    columns: [
      { id: 'seller', label: 'Vendedor', type: 'string' },
      { id: 'sales', label: 'Vendas', type: 'number' },
      { id: 'commission', label: 'Comissão', type: 'currency' },
      { id: 'percentage', label: '%', type: 'number' },
    ],
    rows: [],
    totals: { sales: 0, commission: 0 },
  };
}

export default {
  generateSalesReport,
  generateFinancialReport,
  generateCommissionReport,
};
