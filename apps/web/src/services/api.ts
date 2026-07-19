import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('stelatour-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (err) => Promise.reject(err)
);

// Response interceptor: handle 401 (logout)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('stelatour-token');
      localStorage.removeItem('stelatour-refresh-token');
      localStorage.removeItem('stelatour-user');
      // Only redirect if not on login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ---------- API Service helpers ----------

export const authService = {
  login: (username: string, password: string) => api.post('/auth/login', { username, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
};

export const usersService = {
  list: (params?: any) => api.get('/users', { params }),
  getById: (id: string) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  remove: (id: string) => api.delete(`/users/${id}`),
  toggleActive: (id: string) => api.post(`/users/${id}/toggle-active`),
  resetPassword: (id: string, newPassword: string) => api.put(`/users/${id}/password`, { newPassword }),
};

export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
  getSalesChart: (period?: string) => api.get('/dashboard/sales-chart', { params: { period } }),
  getRanking: () => api.get('/dashboard/ranking'),
  getNotifications: () => api.get('/dashboard/notifications'),
  markNotificationRead: (id: string) => api.put(`/dashboard/notifications/${id}/read`),
};

export const settingsService = {
  getAll: () => api.get('/settings'),
  update: (data: Record<string, string>) => api.put('/settings', data),
  getThemes: () => api.get('/settings/themes'),
  triggerBackup: () => api.post('/settings/backup'),
  listBackups: () => api.get('/settings/backups'),
  restoreBackup: (id: string) => api.post(`/settings/backups/${id}/restore`),
};

export const auditLogsService = {
  list: (params?: any) => api.get('/audit-logs', { params }),
  exportExcel: () => api.get('/audit-logs/export', { responseType: 'blob' }),
};

export const networkService = {
  getClients: () => api.get('/network/clients'),
  getStatus: () => api.get('/network/status'),
};
