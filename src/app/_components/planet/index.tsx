import type { ReactNode } from 'react';
import { memo, useRef, useEffect } from 'react';
import { planet } from '@/lib/planet';

export const Planet = memo(function Planet({
  index,
}: {
  index: number;
}): ReactNode {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;

    const ctx = canvas?.getContext('2d');

    if (!ctx) return;

    ctx.clearRect(0, 0, 320, 240);
    planet(ctx, index);
  }, [index]);

  return <canvas aria-hidden="true" ref={ref} width="320" height="240" />;
});
