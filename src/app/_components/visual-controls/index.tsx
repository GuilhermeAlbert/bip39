import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { wordlist } from '@scure/bip39/wordlists/english.js';
import { readCodes, codeFor, restore } from '@/engine/bip39/visual';
import { rootKey, seedHex, type Source } from '@/engine/bip39/addresses';
import type { Phrase } from '@/engine/bip39/phrase';

type Imported = { seed: string } | { xprv: string };

export type Session =
  { phrase: Phrase; passphrase: string } | { phrase: null; source: Imported };

const hints = {
  Codes:
    'Enter Universe (U-0000), Animals (fox-01) or legacy C codes in order, separated by spaces.',
  Words: 'Enter 12, 15, 18, 21 or 24 English BIP39 words in order.',
  Seed: 'Enter the BIP39 seed as 128 hexadecimal characters.',
  'Root key':
    'Enter a Bitcoin mainnet master private key (xprv) at depth zero.',
};

function Passphrase({
  value,
  change,
}: {
  value: string;
  change: (v: string) => void;
}) {
  return (
    <div>
      <label htmlFor="passphrase">BIP39 passphrase (optional)</label>
      <input
        id="passphrase"
        type="password"
        autoComplete="new-password"
        value={value}
        onChange={(e) => change(e.target.value)}
      />
      <p>
        Every passphrase selects a wallet. A typo or extra space changes the
        addresses without a warning. The visual codes only store the words.
      </p>
    </div>
  );
}

export function KeyDetails({
  source,
  change,
}: {
  source: Source;
  change: (v: string) => void;
}) {
  const [visible, show] = useState(false);

  return (
    <details
      className="keys"
      data-nosnippet=""
      onToggle={(e) => show(e.currentTarget.open)}
    >
      <summary>
        {'passphrase' in source
          ? source.passphrase
            ? 'Passphrase active · seed & root key'
            : 'Passphrase, seed & root key'
          : 'Wallet keys'}
        <ChevronDown />
      </summary>
      {visible && (
        <>
          {'passphrase' in source && (
            <Passphrase value={source.passphrase} change={change} />
          )}
          <p>
            Keep these values private. Either the seed or the root key gives
            full access to the wallet.
          </p>
          {!('xprv' in source) && (
            <>
              <strong>BIP39 seed · hex</strong>
              <samp>{seedHex(source)}</samp>
            </>
          )}
          <strong>BIP32 root key</strong>
          <samp>{rootKey(source)}</samp>
        </>
      )}
    </details>
  );
}

export function VisualControls({
  phrase,
  animals,
  onRestore,
}: {
  phrase: Phrase | null;
  animals: boolean;
  onRestore: (session: Session, animals: boolean) => void;
}) {
  const [mode, setMode] = useState<keyof typeof hints>('Codes');

  const [value, setValue] = useState('');

  const [password, setPassword] = useState('');

  const [error, setError] = useState(false);

  const hasWords = mode === 'Codes' || mode === 'Words';

  function submit() {
    try {
      if (mode === 'Seed' || mode === 'Root key') {
        const source =
          mode === 'Seed' ? { seed: value.trim() } : { xprv: value.trim() };

        rootKey(source);
        onRestore({ phrase: null, source }, animals);
        return;
      }

      const result =
        mode === 'Codes'
          ? readCodes(value)
          : {
              phrase: restore(
                value
                  .trim()
                  .toLowerCase()
                  .split(/\s+/)
                  .map((word) => wordlist.indexOf(word)),
              ),
              animals,
            };

      onRestore(
        { phrase: result.phrase, passphrase: password },
        result.animals,
      );
    } catch {
      setError(true);
    }
  }

  return (
    <section className="restore" data-nosnippet="">
      <h1>Restore from</h1>
      <div className="tabs">
        {(Object.keys(hints) as (keyof typeof hints)[]).map((item) => (
          <button
            key={item}
            aria-pressed={mode === item}
            onClick={() => {
              if (mode === item) return;

              setMode(item);
              setValue('');
              setPassword('');
              setError(false);
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <p>Never enter secrets from a funded wallet on this hosted site.</p>
      <p>
        {hints[mode]}{' '}
        {!hasWords &&
          'This restores addresses only. The original words and visual codes cannot be recovered.'}
      </p>
      <textarea
        key={mode}
        aria-label={mode}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError(false);
        }}
      />
      {hasWords && (
        <details className="keys" key={mode}>
          <summary>
            Passphrase{password && ' · active'}
            <ChevronDown />
          </summary>
          <Passphrase value={password} change={setPassword} />
        </details>
      )}
      <div className="tools">
        {mode === 'Codes' && phrase && (
          <button
            onClick={() => {
              setValue(
                phrase.words.map((w) => codeFor(w.index, animals)).join(' '),
              );
              setError(false);
            }}
          >
            Use current codes
          </button>
        )}
        <button className="primary" disabled={!value.trim()} onClick={submit}>
          {hasWords ? 'Restore words' : 'Restore addresses'}
        </button>
      </div>
      {error && (
        <p role="alert">
          {hasWords
            ? 'Check the order, length and BIP39 checksum.'
            : hints[mode]}
        </p>
      )}
    </section>
  );
}
