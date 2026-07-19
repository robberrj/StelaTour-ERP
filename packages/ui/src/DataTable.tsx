import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  TableSortLabel,
  LinearProgress,
  Box,
  Typography,
} from '@mui/material';

export interface DataTableColumn<T = any> {
  id: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  width?: number | string;
  sortable?: boolean;
  format?: (value: any, row: T) => React.ReactNode;
  render?: (row: T) => React.ReactNode;
}

export interface DataTableProps<T = any> {
  columns: DataTableColumn<T>[];
  rows: T[];
  loading?: boolean;
  page?: number;
  pageSize?: number;
  total?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onSortChange?: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
  onRowClick?: (row: T) => void;
  rowKey?: string;
  emptyMessage?: string;
  stickyHeader?: boolean;
  size?: 'small' | 'medium';
}

function DataTable<T extends Record<string, any>>({
  columns,
  rows,
  loading = false,
  page = 0,
  pageSize = 25,
  total,
  sortBy,
  sortOrder = 'asc',
  onPageChange,
  onPageSizeChange,
  onSortChange,
  onRowClick,
  rowKey = 'id',
  emptyMessage = 'Nenhum registro encontrado',
  stickyHeader = true,
  size = 'small',
}: DataTableProps<T>): React.ReactElement {
  const handleSort = (columnId: string) => {
    if (!onSortChange) return;
    const newOrder = sortBy === columnId && sortOrder === 'asc' ? 'desc' : 'asc';
    onSortChange(columnId, newOrder);
  };

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      {loading && <LinearProgress />}
      <TableContainer sx={{ maxHeight: stickyHeader ? 600 : undefined }}>
        <Table stickyHeader={stickyHeader} size={size}>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={col.id}
                  align={col.align || 'left'}
                  sx={{ fontWeight: 700, width: col.width, backgroundColor: 'background.paper' }}
                >
                  {col.sortable !== false && onSortChange ? (
                    <TableSortLabel
                      active={sortBy === col.id}
                      direction={sortBy === col.id ? sortOrder : 'asc'}
                      onClick={() => handleSort(col.id)}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 && !loading ? (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    {emptyMessage}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, idx) => (
                <TableRow
                  key={row[rowKey] ?? idx}
                  hover
                  onClick={() => onRowClick?.(row)}
                  sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
                >
                  {columns.map((col) => (
                    <TableCell key={col.id} align={col.align || 'left'}>
                      {col.render
                        ? col.render(row)
                        : col.format
                        ? col.format(row[col.id], row)
                        : row[col.id] ?? '-'}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {total !== undefined && onPageChange && (
        <TablePagination
          component="div"
          count={total}
          page={page}
          rowsPerPage={pageSize}
          onPageChange={(_, p) => onPageChange(p)}
          onRowsPerPageChange={(e) => onPageSizeChange?.(parseInt(e.target.value, 10))}
          rowsPerPageOptions={[10, 25, 50, 100]}
          labelRowsPerPage="Linhas por página"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} de ${count !== -1 ? count : `mais de ${to}`}`
          }
        />
      )}
    </Paper>
  );
}

export default DataTable;
