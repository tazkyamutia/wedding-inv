import { useCallback, useState } from 'react';

/**
 * Status sidebar desktop yang bisa dilipat (seperti laci): terbuka penuh atau
 * hanya ikon. Diingat per browser lewat localStorage (kenyamanan saja).
 */
export function useSidebarCollapsed(storageKey: string): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(storageKey) === '1';
    } catch {
      return false;
    }
  });

  const toggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(storageKey, next ? '1' : '0');
      } catch {
        /* abaikan: mode privat / penyimpanan diblokir */
      }
      return next;
    });
  }, [storageKey]);

  return [collapsed, toggle];
}
