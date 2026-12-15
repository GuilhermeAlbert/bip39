import { useState, type ReactNode } from 'react';
import {
  readRecovery,
  type Phrase,
  type RestoreMode,
  type Session,
} from '@/lib/engine';
import { Passphrase } from '../passphrase';

const hints: Record<RestoreMode, string> = {
  Codes:
    'Paste full codes in order, including any ~01 suffixes. Older Animals and C codes still work.',
  Words:
    'Enter your English BIP39 words in order, separated by spaces or commas.',
  Seed: 'Enter a BIP39 seed as 128 hexadecimal characters.',
  'Root key': 'Enter a Bitcoin mainnet master private key (xprv).',
};

type RestoreProps = {
  phrase: Phrase | null;
  animals: boolean;
  currentPassphrase: string;
  onRestore: (session: Session, animals: boolean) => void;
};

function RestorePanel({
  mode,
  phrase,
  animals,
  currentPassphrase,
  onRestore,
}: RestoreProps & { mode: RestoreMode }): ReactNode {
  const [value, setValue] = useState('');

  const [passphrase, setPassphrase] = useState('');

  const [error, setError] = useState('');

  const hasWords = mode === 'Codes' || mode === 'Words';

  function submit() {
    const result = readRecovery(mode, value, passphrase, animals);

    if ('error' in result) {
      setError(result.error);
      return;
    }

    onRestore(result.session, result.animals);
  }

  return (
    <>
      <p id="restore-hint">
        {hints[mode]}{' '}
        {hasWords
          ? 'Use the exact original passphrase if you set one. A typo opens a different wallet.'
          : 'You can recover the addresses, but not the original words or codes.'}
      </p>
      <textarea
        aria-label={mode}
        aria-describedby={error ? 'restore-hint restore-error' : 'restore-hint'}
        aria-invalid={!!error}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError('');
        }}
      />
      {error && (
        <p id="restore-error" role="alert">
          {error}
        </p>
      )}
      {hasWords && <Passphrase value={passphrase} onChange={setPassphrase} />}
      <div className="tools">
        {mode === 'Codes' && phrase && (
          <button
            onClick={() => {
              const codes = animals
                ? phrase.animals.map(({ code }) => code)
                : phrase.words.map(({ universe }) => universe);

              setValue(codes.join(' '));
              setPassphrase(currentPassphrase);
              setError('');
            }}
          >
            {currentPassphrase
              ? 'Use current codes and passphrase'
              : 'Use current codes'}
          </button>
        )}
        <button className="primary" disabled={!value.trim()} onClick={submit}>
          {hasWords ? 'Restore words' : 'Restore addresses'}
        </button>
      </div>
    </>
  );
}

export function VisualControls(props: RestoreProps): ReactNode {
  const [mode, setMode] = useState<RestoreMode>('Codes');

  return (
    <section className="restore" data-nosnippet="">
      <h1>Restore from</h1>
      <p>Never enter secrets from a funded wallet on this hosted site.</p>
      <div className="tabs" role="group" aria-label="Restore from">
        {(Object.keys(hints) as RestoreMode[]).map((item) => (
          <button
            key={item}
            aria-pressed={mode === item}
            onClick={() => setMode(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <RestorePanel key={mode} mode={mode} {...props} />
    </section>
  );
}
