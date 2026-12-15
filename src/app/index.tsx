import { useState, type ReactNode } from 'react';
import { Orbit, PawPrint, RefreshCw, ChevronDown, Info } from 'lucide-react';
import { wordCounts, type Phrase } from '@/engine/bip39/phrase';
import { SiteHeader } from './_components/site-header';
import { PhraseDetails } from './_components/phrase-details';
import { VisualGrid } from './_components/visual-grid';
import { VisualControls } from './_components/visual-controls';
import { Wallet } from './_components/wallet';
import { Addresses } from './_components/addresses';
import { About } from './_components/about';

const sections = [
  'Explore',
  'Addresses',
  'Restore from codes',
  'About',
] as const;

const confirmReplacement = () =>
  window.confirm(
    'Replace the current phrase and all its addresses? You will need the original recovery words to access this wallet again.',
  );

export function App({
  generate,
}: {
  generate: (count: number) => Phrase;
}): ReactNode {
  const [section, open] = useState<(typeof sections)[number]>('Explore');

  const [phrase, setPhrase] = useState(() => generate(12));

  const [animals, setAnimals] = useState(false);

  const { words, entropy } = phrase;

  function renew(n: number) {
    if (confirmReplacement()) setPhrase(generate(n));
  }

  return (
    <>
      <SiteHeader />
      <main className="wrap">
        <nav className="tabs menu" aria-label="Main">
          {sections.map((item) => (
            <button
              key={item}
              aria-pressed={item === section}
              onClick={() => open(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        {section === 'Addresses' && <Addresses phrase={phrase} />}
        {section === 'About' && <About />}
        {section === 'Restore from codes' && (
          <VisualControls
            phrase={phrase}
            animals={animals}
            onRestore={({ phrase, animals }) => {
              if (phrase.entropy !== entropy && !confirmReplacement()) return;

              setPhrase(phrase);
              open('Explore');
              setAnimals(animals);
              window.scrollTo(0, 0);
            }}
          />
        )}
        {section === 'Explore' && (
          <>
            <h1>Mnemonic explorer</h1>
            <p>
              Generate a Bitcoin recovery phrase or select Addresses to see
              receiving addresses. Anyone with the words or codes can spend the
              funds. This hosted generator has not been audited. For savings,
              create your wallet directly in BlueWallet or on a hardware device.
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
                    aria-pressed={!animals}
                    onClick={() => setAnimals(false)}
                  >
                    <Orbit /> Universe
                  </button>
                  <button
                    aria-pressed={animals}
                    onClick={() => setAnimals(true)}
                  >
                    <PawPrint /> Animals
                  </button>
                </div>
              </div>
              <p className="notice">
                {animals
                  ? 'Select an animal to see its full recovery code. Names alone cannot restore a phrase.'
                  : 'Select a planet to inspect its word and bits.'}{' '}
                Keep the codes private.
              </p>
              <VisualGrid key={entropy} phrase={phrase} animals={animals} />
              <PhraseDetails phrase={phrase} animals={animals} />
            </div>
          </>
        )}
        <footer>
          <Info size={16} />
          This tab keeps no backup. Reloading replaces the current phrase.
        </footer>
      </main>
    </>
  );
}
