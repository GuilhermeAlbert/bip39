import type { ReactNode, Ref } from 'react';
import { Orbit, PawPrint } from '@/app/_components/icons';
import { animalsFor } from '@/engine/bip39/animals';
import type { Phrase } from '@/engine/bip39/phrase';
import { VisualGrid } from '../visual-grid';
import { PhraseDetails } from '../phrase-details';

export function VisualEncoding({
  ref,
  phrase,
  animals,
  onChange,
}: {
  ref: Ref<HTMLHeadingElement>;
  phrase: Phrase;
  animals: boolean;
  onChange: (animals: boolean) => void;
}): ReactNode {
  const animalCodes = animals ? animalsFor(phrase.words) : null;

  return (
    <section aria-labelledby="visual-encoding">
      <div className="bar">
        <h2 id="visual-encoding" ref={ref} tabIndex={-1}>
          Visual encoding
        </h2>
        <div className="tabs">
          <button aria-pressed={!animals} onClick={() => onChange(false)}>
            <Orbit /> Universe
          </button>
          <button aria-pressed={animals} onClick={() => onChange(true)}>
            <PawPrint /> Animals
          </button>
        </div>
      </div>
      <p className="notice">
        {animals
          ? 'Select an animal to see its full recovery code. Names alone cannot restore a phrase.'
          : 'Select a planet to inspect its word and bits.'}{' '}
        Keep the codes private.
      </p>
      <VisualGrid phrase={phrase} animalCodes={animalCodes} />
      <PhraseDetails phrase={phrase} animalCodes={animalCodes} />
    </section>
  );
}
