import { type ReactNode, type CSSProperties } from 'react';
import type { AnimalCode, Phrase } from '@/lib/engine';
import images from '../animal/silhouettes.json';

type LayoutStyle = CSSProperties & Record<`--${string}`, string>;

export function Farm({
  animalCodes,
  layout,
}: {
  animalCodes: AnimalCode[];
  layout: Phrase['farm'];
}): ReactNode {
  const { points, width, height, size } = layout;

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
        {animalCodes.map(({ animal, image }, position) => {
          const point = points[position];

          if (!point) return null;

          const location: LayoutStyle = {
            '--x': (point.x / width) * 100 + '%',
            '--y': (point.y / height) * 100 + '%',
            '--direction': point.x < width / 2 ? '-1' : '1',
          };

          return (
            <div className="farm-animal" key={position} style={location}>
              <img src={images[image]?.src} alt={animal} />
              <span>{position + 1}</span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
