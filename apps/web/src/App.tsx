import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline } from '@mui/material';
import { AuthContextType, useAuth } from './contexts/AuthContext';

import Login from './pages/Login';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Settings from './pages/Settings';
import AuditLogs from './pages/AuditLogs';
import NetworkPanel from './pages/NetworkPanel';

// Stub pages for future milestones
import StubPage from './pages/stubs/StubPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <span>Carregando...</span>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function App() {
  return (
    <>
      <CssBaseline />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="usuarios" element={<Users />} />
          <Route path="configuracoes" element={<Settings />} />
          <Route path="logs" element={<AuditLogs />} />
          <Route path="rede" element={<NetworkPanel />} />

          {/* Future milestones */}
          <Route path="crm" element={<StubPage title="CRM" />} />
          <Route path="vendas" element={<StubPage title="Vendas" />} />
          <Route path="reservas" element={<StubPage title="Reservas" />} />
          <Route path="clientes" element={<StubPage title="Clientes" />} />
          <Route path="produtos" element={<StubPage title="Produtos" />} />
          <Route path="fornecedores" element={<StubPage title="Fornecedores" />} />
          <Route path="financeiro" element={<StubPage title="Financeiro" />} />
          <Route path="relatorios" element={<StubPage title="Relatórios" />} />
          <Route path="vendedores" element={<StubPage title="Vendedores" />} />
          <Route path="comissoes" element={<StubPage title="Comissões" />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
