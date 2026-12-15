import type { ReactNode } from 'react';
import { useState, useRef } from 'react';
import { X } from 'lucide-react';
import type { Phrase } from '@/engine/bip39/phrase';
import { codeFor } from '@/engine/bip39/visual';
import { Planet } from '../planet';
import { animalFor } from '@/engine/bip39/animals';
import { Animal } from '../animal';

export function VisualGrid({
  phrase,
  animals,
}: {
  phrase: Phrase;
  animals: boolean;
}): ReactNode {
  const { words, checksum } = phrase;

  const [selected, select] = useState(0);

  const dialog = useRef<HTMLDialogElement>(null);

  const current = words[selected];

  if (!current) return null;

  return (
    <>
      <div className="grid">
        {words.map(({ index }, i) => (
          <button
            className="card"
            key={i}
            onClick={() => {
              select(i);
              dialog.current?.showModal();
            }}
          >
            <span className="number">{String(i + 1).padStart(2, '0')}</span>
            {animals ? <Animal index={index} /> : <Planet index={index} />}
            <span className={animals ? 'animal-name' : undefined}>
              {animals ? animalFor(index).animal : codeFor(index, false)}
            </span>
          </button>
        ))}
      </div>
      <dialog ref={dialog} aria-label="Word details">
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {animals ? (
          <Animal index={current.index} />
        ) : (
          <Planet index={current.index} />
        )}
        <h2>{current.word}</h2>
        {animals && <p>{codeFor(current.index, true)}</p>}
        <p>
          Word {selected + 1} of {words.length} · Index {current.index} of
          0–2047
        </p>
        <code>
          {selected === words.length - 1 ? (
            <>
              {current.bits.slice(0, -checksum.length)}
              <mark>{checksum}</mark>
            </>
          ) : (
            current.bits
          )}
        </code>
        {selected === words.length - 1 && (
          <p>Highlighted bits are the checksum.</p>
        )}
      </dialog>
    </>
  );
}
