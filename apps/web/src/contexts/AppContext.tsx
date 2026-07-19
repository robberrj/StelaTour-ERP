import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AppContextType {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  globalSearch: string;
  setGlobalSearch: (v: string) => void;
}

const AppContext = createContext<AppContextType>({
  sidebarOpen: true,
  toggleSidebar: () => {},
  globalSearch: '',
  setGlobalSearch: () => {},
});

export function useApp() {
  return useContext(AppContext);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const saved = localStorage.getItem('stelatour-sidebar');
    return saved !== 'closed';
  });
  const [globalSearch, setGlobalSearch] = useState('');

  const toggleSidebar = () => {
    const newState = !sidebarOpen;
    setSidebarOpen(newState);
    localStorage.setItem('stelatour-sidebar', newState ? 'open' : 'closed');
  };

  return (
    <AppContext.Provider value={{ sidebarOpen, toggleSidebar, globalSearch, setGlobalSearch }}>
      {children}
    </AppContext.Provider>
  );
}
