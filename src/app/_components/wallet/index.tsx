import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { ChevronDown, WalletCards, Eye, EyeOff } from 'lucide-react';
import type { Phrase } from '@/engine/bip39/phrase';
import { accountFor, standards } from '@/engine/bip39/addresses';

export function Wallet({ phrase }: { phrase: Phrase }): ReactNode {
  const [visible, show] = useState(true);
  const rows = useMemo(
    () =>
      standards.map((standard) => ({
        name: standard.name,
        ...accountFor(
          phrase.words.map((w) => w.word).join(' '),
          standard,
        ).receivingAddress(0),
      })),
    [phrase],
  );
  return (
    <>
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
      <details open>
        <summary>
          <WalletCards />
          Bitcoin addresses <small>Mainnet</small>
          <ChevronDown />
        </summary>
        <p>
          First receiving address for each account type. No BIP39 passphrase. No
          balance lookup.
        </p>
        {rows.map((row) => (
          <div className="address" key={row.path}>
            <b>{row.name}</b>
            <samp>{row.path}</samp>
            <samp>{row.address}</samp>
          </div>
        ))}
      </details>
    </>
  );
}
