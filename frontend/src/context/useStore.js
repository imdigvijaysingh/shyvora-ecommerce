import { createContext, useContext } from 'react';

export const ADMIN_SESSION_DURATION_MS = 2 * 60 * 60 * 1000; // 2 hours

export const StoreContext = createContext(null);

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
};
