import { useEffect, useState } from 'react';

function readVisibleHeight(): number {
  if (typeof window === 'undefined') return 844;
  const vv = window.visualViewport?.height;
  const ih = window.innerHeight;
  if (typeof vv === 'number' && vv > 0) {
    return Math.round(Math.min(vv, ih > 0 ? ih : vv));
  }
  return ih > 0 ? Math.round(ih) : 844;
}

export function useVisibleViewportHeight(): number {
  const [height, setHeight] = useState<number>(() => readVisibleHeight());

  useEffect(() => {
    const update = () => {
      setHeight(readVisibleHeight());
    };

    update();
    window.addEventListener('resize', update, { passive: true });
    window.visualViewport?.addEventListener('resize', update, { passive: true });

    return () => {
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  return height;
}
