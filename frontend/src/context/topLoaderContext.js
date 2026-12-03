import { createContext, useContext } from 'react';

export const LoadingContext = createContext(null);

export const useTopLoader = () => {
  const ctx = useContext(LoadingContext);
  if (!ctx) {
    throw new Error('useTopLoader must be used within a LoadingProvider');
  }
  return ctx;
};
