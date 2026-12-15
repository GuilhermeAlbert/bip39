import { useState, type ReactNode } from 'react';
import { ChevronDown, Plus, RefreshCw } from '@/app/_components/icons';
import { wordCounts } from '@/engine/bip39/phrase';
import { Passphrase } from '../passphrase';

export function Generator({
  hasWallet,
  onGenerate,
}: {
  hasWallet: boolean;
  onGenerate: (count: number, passphrase: string) => boolean;
}): ReactNode {
  const [expanded, setExpanded] = useState(false);

  const [count, setCount] = useState(24);

  const [passphrase, setPassphrase] = useState('');

  function close() {
    setPassphrase('');
    setExpanded(false);
  }

  if (hasWallet && !expanded) {
    return (
      <button className="new-phrase" onClick={() => setExpanded(true)}>
        <Plus /> New phrase
      </button>
    );
  }

  return (
    <form
      className="generator"
      autoComplete="off"
      data-nosnippet=""
      onSubmit={(event) => {
        event.preventDefault();

        if (onGenerate(count, passphrase)) close();
      }}
    >
      <label className="word-count">
        Phrase length
        <select
          value={count}
          onChange={(event) => setCount(Number(event.target.value))}
        >
          {wordCounts.map((n) => (
            <option key={n} value={n}>
              {n} words
            </option>
          ))}
        </select>
        <ChevronDown />
      </label>
      <Passphrase value={passphrase} onChange={setPassphrase} />
      <div className="actions">
        {hasWallet && (
          <button type="button" onClick={close}>
            Cancel
          </button>
        )}
        <button className="primary" type="submit">
          <RefreshCw /> Generate
        </button>
      </div>
      <p>
        If you add a passphrase, keep it separately. You’ll need it exactly as
        entered to recover the same addresses. The pictures encode only the
        words.
      </p>
    </form>
  );
}
