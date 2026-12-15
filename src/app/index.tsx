import { useState, type ReactNode } from 'react';
import { Orbit, PawPrint, RefreshCw, ChevronDown, Info } from 'lucide-react';
import { wordCounts, type Phrase } from '@/engine/bip39/phrase';
import { SiteHeader } from './_components/site-header';
import { PhraseDetails } from './_components/phrase-details';
import { VisualGrid } from './_components/visual-grid';
import {
  VisualControls,
  KeyDetails,
  type Session,
} from './_components/visual-controls';
import { Wallet } from './_components/wallet';
import { Addresses } from './_components/addresses';
import { About } from './_components/about';

const sections = ['Explore', 'Addresses', 'Restore', 'About'] as const;

const confirmReplacement = () =>
  window.confirm(
    'Replace the active wallet? Save your current recovery information first.',
  );

export function App({
  generate,
}: {
  generate: (count: number) => Phrase;
}): ReactNode {
  const [section, open] = useState<(typeof sections)[number]>('Explore');

  const [session, setSession] = useState<Session>(() => ({
    phrase: generate(12),
    passphrase: '',
  }));

  const { phrase } = session;

  const source = session.phrase
    ? {
        mnemonic: session.phrase.words.map((w) => w.word).join(' '),
        passphrase: session.passphrase,
      }
    : session.source;

  const [animals, setAnimals] = useState(false);

  const words = phrase?.words ?? [];

  const entropy = phrase?.entropy;

  const keys = (
    <KeyDetails
      key={entropy}
      source={source}
      change={(passphrase) => {
        if (phrase) setSession({ phrase, passphrase });
      }}
    />
  );

  function renew(n: number) {
    if (confirmReplacement())
      setSession({ phrase: generate(n), passphrase: '' });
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
        {section === 'Addresses' && <Addresses source={source} />}
        {section === 'About' && <About />}
        {section === 'Restore' && (
          <VisualControls
            phrase={phrase}
            animals={animals}
            onRestore={(next, animals) => {
              if (!confirmReplacement()) return;

              setSession(next);
              open(next.phrase ? 'Explore' : 'Addresses');
              setAnimals(animals);
              window.scrollTo(0, 0);
            }}
          />
        )}
        {section === 'Explore' && !phrase && (
          <section>
            <h1>Imported {'seed' in source ? 'seed' : 'root key'}</h1>
            <p>
              Open Addresses to see this wallet. Restore from words or codes to
              view a visual encoding.
            </p>
            {keys}
            <button className="primary" onClick={() => renew(12)}>
              Generate new phrase
            </button>
          </section>
        )}
        {section === 'Explore' && phrase && (
          <>
            <h1>Mnemonic explorer</h1>
            <p>
              Generate a Bitcoin recovery phrase or select Addresses to see
              receiving addresses. Keep the words and codes private. This hosted
              generator has not been audited. For savings, create your wallet
              directly in BlueWallet or on a hardware device.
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
              {keys}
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
