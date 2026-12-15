import { useMemo, type ReactNode, type CSSProperties } from 'react';
import type { Phrase } from '@/engine/bip39/phrase';
import { animalFor } from '@/engine/bip39/animals';
import { farmLayout } from '@/engine/farm/layout';
import { images } from '../animal/images';

type LayoutStyle = CSSProperties & Record<`--${string}`, string>;

export function Farm({
  words,
  entropy,
}: Pick<Phrase, 'words' | 'entropy'>): ReactNode {
  const { points, width, height, size } = useMemo(
    () => farmLayout(entropy),
    [entropy],
  );

  const field: LayoutStyle = {
    '--width': String(width),
    '--height': String(height),
    '--size': String(size),
  };

  return (
    <figure
      className="farm"
      aria-label="Animal positions derived from the phrase"
    >
      <div className="pasture" style={field}>
        {words.map(({ index }, position) => {
          const point = points[position];

          if (!point) return null;

          const { animal } = animalFor(index);

          const location: LayoutStyle = {
            '--x': (point.x / width) * 100 + '%',
            '--y': (point.y / height) * 100 + '%',
            '--direction': point.x < width / 2 ? '-1' : '1',
          };

          return (
            <div className="farm-animal" key={position} style={location}>
              <img src={images[animal]} alt={animal} />
              <span>{position + 1}</span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
