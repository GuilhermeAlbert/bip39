import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import { readCodes, codeFor } from '@/engine/bip39/visual';
import type { Phrase } from '@/engine/bip39/phrase';

export function VisualControls({
  phrase,
  animals,
  onRestore,
}: {
  phrase: Phrase;
  animals: boolean;
  onRestore: (result: ReturnType<typeof readCodes>) => void;
}): ReactNode {
  const [error, setError] = useState(false);

  const field = useRef<HTMLTextAreaElement>(null);

  return (
    <section className="restore" data-nosnippet="">
      <h1>Restore from codes</h1>
      <p>
        Enter the codes in order, separated by spaces. Use one set, either
        Universe (U-0000), Animals (fox-01) or legacy C codes. Anyone with these
        codes can read the words.
      </p>
      <textarea
        ref={field}
        aria-label="Visual codes"
        autoComplete="off"
        spellCheck={false}
        placeholder="U-0000 U-0000 …"
        maxLength={500}
        onChange={() => setError(false)}
      />
      <div className="tools">
        <button
          onClick={() => {
            if (!field.current) return;

            field.current.value = phrase.words
              .map((w) => codeFor(w.index, animals))
              .join(' ');
            setError(false);
          }}
        >
          Use current codes
        </button>
        <button
          className="primary"
          onClick={() => {
            if (!field.current) return;

            try {
              const result = readCodes(field.current.value);

              setError(false);
              onRestore(result);
            } catch {
              setError(true);
            }
          }}
        >
          Restore words
        </button>
      </div>
      {error && (
        <p role="alert">
          Check the codes, their order and the phrase length. The sequence must
          pass the BIP39 checksum.
        </p>
      )}
    </section>
  );
}
