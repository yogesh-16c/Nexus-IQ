import { useEffect, useState } from 'react';
import { safeJsonParse } from '@/src/lib/utils';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() =>
    safeJsonParse<T>(localStorage.getItem(key), initialValue)
  );

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
