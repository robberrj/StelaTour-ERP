import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { authService } from '../services/api';

export interface User {
  id: string;
  companyId: string;
  name: string;
  email: string;
  username: string;
  avatar?: string | null;
  phone?: string | null;
  roles: string[];
  permissions: string[];
  company?: { id: string; name: string; logo?: string | null };
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  hasPermission: (module: string, action: string) => boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
  isAuthenticated: false,
  hasPermission: () => false,
  isAdmin: false,
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('stelatour-token');
    const savedUser = localStorage.getItem('stelatour-user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('stelatour-user');
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const { data } = await authService.login(username, password);
    if (data.success) {
      localStorage.setItem('stelatour-token', data.data.token);
      localStorage.setItem('stelatour-refresh-token', data.data.refreshToken);
      localStorage.setItem('stelatour-user', JSON.stringify(data.data.user));
      setUser(data.data.user);
    } else {
      throw new Error(data.error || 'Login failed');
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {}
    localStorage.removeItem('stelatour-token');
    localStorage.removeItem('stelatour-refresh-token');
    localStorage.removeItem('stelatour-user');
    setUser(null);
  }, []);

  const hasPermission = useCallback(
    (module: string, action: string) => {
      if (!user) return false;
      return user.permissions.includes(`${module}:${action}`);
    },
    [user]
  );

  const isAdmin = user?.roles?.includes('Administrador') || false;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
        hasPermission,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
