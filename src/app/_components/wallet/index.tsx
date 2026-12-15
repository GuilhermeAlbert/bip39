import type { ReactNode } from 'react';
import { useState } from 'react';
import { Eye, EyeOff } from '@/app/_components/icons';
import type { Phrase } from '@/engine/bip39/phrase';

export function Wallet({ phrase }: { phrase: Phrase }): ReactNode {
  const [visible, show] = useState(true);

  return (
    <section className="words">
      <button onClick={() => show(!visible)}>
        {visible ? <EyeOff /> : <Eye />}
        {visible ? 'Hide words' : 'Show words'}
      </button>
      {visible && (
        <ol>
          {phrase.words.map(({ word }, i) => (
            <li key={i}>{word}</li>
          ))}
        </ol>
      )}
    </section>
  );
}
