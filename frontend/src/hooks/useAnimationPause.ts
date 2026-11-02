import { RefObject, useEffect, useState } from 'react';

/**
 * Mengembalikan true apabila animasi harus dijeda karena:
 * 1. Tab browser sedang tidak aktif (document.hidden via visibilitychange), atau
 * 2. Elemen target berada di luar layar (IntersectionObserver).
 */
export function useAnimationPause(targetRef: RefObject<HTMLElement | null>): boolean {
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [isInView, setIsInView] = useState<boolean>(true);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    const el = targetRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [targetRef]);

  return isTabHidden || !isInView;
}
