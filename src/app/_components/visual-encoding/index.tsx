import type { ReactNode, Ref } from 'react';
import { Orbit, PawPrint } from '@/app/_components/icons';
import type { Phrase } from '@/lib/engine';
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
  const animalCodes = animals ? phrase.animals : null;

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
          ? 'Select an animal for its recovery code. When a word repeats, its code points to the first occurrence with a suffix like ~01.'
          : 'Select a planet to inspect its word and bits.'}{' '}
        Keep the codes private.
      </p>
      <VisualGrid phrase={phrase} animalCodes={animalCodes} />
      <PhraseDetails phrase={phrase} showConstellation={!animals} />
    </section>
  );
}
