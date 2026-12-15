import type { ReactNode } from 'react';
import type { Phrase } from '@/engine/bip39/phrase';
import { animalFor } from '@/engine/bip39/animals';
import { images } from '../animal/images';

export function Farm({ words }: Pick<Phrase, 'words'>): ReactNode {
  return (
    <figure className="farm" aria-label="Animals in recovery word order">
      <div className="pasture">
        {words.map(({ index }, position) => {
          const { animal, code } = animalFor(index);

          return (
            <div className="farm-animal" key={position} title={code}>
              <img src={images[animal]} alt={animal} />
              <span>{position + 1}</span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
