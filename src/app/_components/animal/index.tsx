import { useId, type ReactNode } from 'react';
import type { AnimalCode } from '@/lib/engine';
import images from './silhouettes.json';

export function Animal({ image }: AnimalCode): ReactNode {
  const mask = useId();

  const art = images[image];

  if (!art) throw Error('Missing animal artwork');

  const hue = (image * 137.508) % 360;

  // Center the visible silhouette, excluding transparent padding in the PNG.
  const scale = 72 / 128;

  return (
    <svg viewBox="0 0 160 120" aria-hidden="true">
      <circle
        cx="80"
        cy="59"
        r="44"
        fill={`hsl(${hue} 70% 70% / .14)`}
        stroke={`hsl(${hue} 80% 75% / .42)`}
      />
      <mask id={mask} style={{ maskType: 'alpha' }}>
        <image
          href={art.src}
          x={44 + art.x * scale}
          y={23 + art.y * scale}
          width="72"
          height="72"
        />
      </mask>
      <rect
        width="160"
        height="120"
        fill={`hsl(${hue} 80% 83%)`}
        mask={`url(#${mask})`}
      />
    </svg>
  );
}
