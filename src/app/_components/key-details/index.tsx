import { useState, type ReactNode } from 'react';
import { ChevronDown, KeyRound } from '@/app/_components/icons';
import { rootKey, seedHex, type Source } from '@/engine/bip39/addresses';

function KeyValues({ source }: { source: Source }): ReactNode {
  const seed = seedHex(source);

  return (
    <>
      <p>
        Keep this information private. Anyone with the root key can spend the
        funds.
      </p>
      {seed && (
        <>
          <h3>BIP39 seed · hex</h3>
          <samp>{seed}</samp>
        </>
      )}
      <h3>BIP32 root key</h3>
      <samp>{rootKey(seed ? { seed } : source)}</samp>
    </>
  );
}

export function KeyDetails({ source }: { source: Source }): ReactNode {
  const [visible, setVisible] = useState(false);

  return (
    <details
      className="keys"
      data-nosnippet=""
      onToggle={(event) => setVisible(event.currentTarget.open)}
    >
      <summary>
        <KeyRound />
        {'xprv' in source ? 'Root key' : 'Seed & root key'}
        <ChevronDown />
      </summary>
      {visible && <KeyValues source={source} />}
    </details>
  );
}
