import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Tour } from '../lib/supabase';

const MAX_COMPARE = 3;

interface CompareContextValue {
  compareList: Tour[];
  addToCompare: (tour: Tour) => void;
  removeFromCompare: (tourId: string) => void;
  clearCompare: () => void;
  isInCompare: (tourId: string) => boolean;
  isFull: boolean;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [compareList, setCompareList] = useState<Tour[]>(() => {
    try {
      const stored = sessionStorage.getItem('tour_compare_list');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('tour_compare_list', JSON.stringify(compareList));
    } catch {}
  }, [compareList]);

  const addToCompare = useCallback((tour: Tour) => {
    setCompareList(prev => {
      if (prev.find(t => t.id === tour.id)) return prev;
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, tour];
    });
  }, []);

  const removeFromCompare = useCallback((tourId: string) => {
    setCompareList(prev => prev.filter(t => t.id !== tourId));
  }, []);

  const clearCompare = useCallback(() => setCompareList([]), []);

  const isInCompare = useCallback(
    (tourId: string) => compareList.some(t => t.id === tourId),
    [compareList]
  );

  return (
    <CompareContext.Provider value={{
      compareList,
      addToCompare,
      removeFromCompare,
      clearCompare,
      isInCompare,
      isFull: compareList.length >= MAX_COMPARE,
    }}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
