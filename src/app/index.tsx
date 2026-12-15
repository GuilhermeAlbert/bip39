import { useState, type ReactNode } from 'react';
import { Orbit, PawPrint, RefreshCw, ChevronDown, Info } from 'lucide-react';
import { wordCounts, type Phrase } from '@/engine/bip39/phrase';
import { SiteHeader } from './_components/site-header';
import { PhraseDetails } from './_components/phrase-details';
import { VisualGrid } from './_components/visual-grid';
import { VisualControls } from './_components/visual-controls';
import { Wallet } from './_components/wallet';

export function App({
  generate,
}: {
  generate: (count: number) => Phrase;
}): ReactNode {
  const [phrase, setPhrase] = useState(() => generate(12));
  const [creatures, setCreatures] = useState(false);
  const { words, entropy } = phrase;
  function renew(n: number) {
    setPhrase(generate(n));
  }
  return (
    <>
      <SiteHeader />
      <main className="wrap">
        <h1>Mnemonic explorer</h1>
        <p>
          These are valid Bitcoin recovery words. Use them for learning only.
          Never send funds to these addresses.
        </p>
        <div className="bar">
          <h2>Recovery words</h2>
          <div className="actions">
            <label>
              <select
                aria-label="Phrase length"
                value={words.length}
                onChange={(e) => renew(Number(e.target.value))}
              >
                {wordCounts.map((n) => (
                  <option key={n} value={n}>
                    {n} words
                  </option>
                ))}
              </select>
              <ChevronDown />
            </label>
            <button className="primary" onClick={() => renew(words.length)}>
              <RefreshCw /> Generate
            </button>
          </div>
        </div>

        <div data-nosnippet="">
          <Wallet key={entropy} phrase={phrase} />
          <div className="bar">
            <h2>Visual encoding</h2>
            <div className="tabs">
              <button
                aria-pressed={!creatures}
                onClick={() => setCreatures(false)}
              >
                <Orbit /> Universe
              </button>
              <button
                aria-pressed={creatures}
                onClick={() => setCreatures(true)}
              >
                <PawPrint /> Creatures
              </button>
            </div>
          </div>
          <p className="notice">
            The illustrations and codes are reversible. They offer no
            encryption. Keep them private.
          </p>
          <VisualGrid key={entropy} phrase={phrase} creatures={creatures} />
          <VisualControls
            phrase={phrase}
            creatures={creatures}
            onRestore={({ phrase, creatures }) => {
              setPhrase(phrase);
              setCreatures(creatures);
              window.scrollTo(0, 0);
            }}
          />
          <PhraseDetails phrase={phrase} creatures={creatures} />
        </div>
        <footer>
          <Info size={16} />
          Generated locally in this tab. Reloading creates a new phrase.
        </footer>
      </main>
    </>
  );
}
