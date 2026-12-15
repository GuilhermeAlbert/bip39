import type { ReactNode } from 'react';
import { animalFor } from '@/engine/bip39/animals';
import { images } from './images';

export function Animal({ index }: { index: number }): ReactNode {
  const { animal, variant } = animalFor(index);

  const hue = (variant * 137.508) % 360;

  return (
    <svg viewBox="0 0 160 120" aria-hidden="true">
      <circle
        cx="80"
        cy="59"
        r="44"
        fill={`hsl(${hue} 70% 70% / .14)`}
        stroke={`hsl(${hue} 80% 75% / .42)`}
      />
      <image href={images[animal]} x="44" y="23" width="72" height="72" />
    </svg>
  );
}
