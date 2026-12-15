import { useState, useRef, type ReactNode } from 'react';
import { X } from '@/app/_components/icons';
import type { AnimalCode } from '@/engine/bip39/animals';
import type { Phrase } from '@/engine/bip39/phrase';
import { universeCode } from '@/engine/bip39/visual';
import { Planet } from '../planet';
import { Animal } from '../animal';

export function VisualGrid({
  phrase,
  animalCodes,
}: {
  phrase: Phrase;
  animalCodes: AnimalCode[] | null;
}): ReactNode {
  const { words, checksum } = phrase;

  const [selected, select] = useState(0);

  const dialog = useRef<HTMLDialogElement>(null);

  const current = words[selected];

  const selectedAnimal = animalCodes?.[selected];

  if (!current) return null;

  return (
    <>
      <div className="grid">
        {words.map(({ index }, i) => {
          const entry = animalCodes?.[i];

          return (
            <button
              className="card"
              key={i}
              onClick={() => {
                select(i);
                dialog.current?.showModal();
              }}
            >
              <span className="number">{String(i + 1).padStart(2, '0')}</span>
              {entry ? <Animal {...entry} /> : <Planet index={index} />}
              <span className={entry ? 'animal-name' : undefined}>
                {entry?.animal ?? universeCode(index)}
              </span>
            </button>
          );
        })}
      </div>
      <dialog ref={dialog} aria-label="Word details">
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {selectedAnimal ? (
          <Animal {...selectedAnimal} />
        ) : (
          <Planet index={current.index} />
        )}
        <h2>{current.word}</h2>
        {selectedAnimal && <p>{selectedAnimal.code}</p>}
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
