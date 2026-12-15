import type { ReactNode, Ref } from 'react';
import { Orbit, PawPrint } from 'lucide-react';
import type { Phrase } from '@/engine/bip39/phrase';
import { VisualGrid } from '../visual-grid';
import { PhraseDetails } from '../phrase-details';

export function VisualEncoding({
  ref,
  phrase,
  animals,
  onChange,
}: {
  ref: Ref<HTMLElement>;
  phrase: Phrase;
  animals: boolean;
  onChange: (animals: boolean) => void;
}): ReactNode {
  return (
    <section
      ref={ref}
      className="encoding"
      tabIndex={-1}
      aria-label="Visual encoding"
    >
      <div className="bar">
        <h2>Visual encoding</h2>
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
      <VisualGrid phrase={phrase} animals={animals} />
      <PhraseDetails phrase={phrase} animals={animals} />
    </section>
  );
}
