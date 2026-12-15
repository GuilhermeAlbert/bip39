import type { ReactNode } from 'react';
import { House, Binary, ChevronDown, Sparkles } from '@/app/_components/icons';
import type { AnimalCode } from '@/engine/bip39/animals';
import type { Phrase } from '@/engine/bip39/phrase';
import { Farm } from '../farm';
import { Constellation } from '../constellation';

export function PhraseDetails({
  phrase,
  animalCodes,
}: {
  phrase: Phrase;
  animalCodes: AnimalCode[] | null;
}): ReactNode {
  const { entropy, checksum } = phrase;

  return (
    <>
      {animalCodes ? (
        <details open key="farm">
          <summary>
            <House />
            Farm <small>{animalCodes.length} animals</small>
            <ChevronDown />
          </summary>
          <p>
            The same phrase recreates this farm. Numbers show word order. Keep
            the scene private.
          </p>
          <Farm animalCodes={animalCodes} entropy={entropy} />
        </details>
      ) : (
        <details open key="sky">
          <summary>
            <Sparkles /> Constellation <small>2,048 stars</small>
            <ChevronDown />
          </summary>
          <p>
            Each star represents one word. Follow the line from the gold star in
            phrase order.
          </p>
          <Constellation {...phrase} />
        </details>
      )}
      <details>
        <summary>
          <Binary /> Entropy &amp; checksum{' '}
          <small>
            {entropy.length} + {checksum.length} bits
          </small>
          <ChevronDown />
        </summary>
        <p>
          Each word encodes 11 bits. The final {checksum.length} bits come from
          the SHA-256 hash of the entropy.
        </p>
        <code>
          {entropy.match(/.{8}/g)?.join(' ')} <mark>{checksum}</mark>
        </code>
      </details>
    </>
  );
}
