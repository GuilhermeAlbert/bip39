import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Info } from '@/app/_components/icons';
import type { Phrase } from '@/engine/bip39/phrase';
import type { Session } from '@/engine/bip39/restore';
import { SiteHeader } from './_components/site-header';
import { Generator } from './_components/generator';
import { KeyDetails } from './_components/key-details';
import { VisualEncoding } from './_components/visual-encoding';
import { VisualControls } from './_components/visual-controls';
import { Wallet } from './_components/wallet';
import { Addresses } from './_components/addresses';
import { About } from './_components/about';

const sections = ['Explore', 'Addresses', 'Restore', 'About'] as const;

export function App({
  generate,
}: {
  generate: (count: number) => Phrase;
}): ReactNode {
  const [section, open] = useState<(typeof sections)[number]>('Explore');

  const [session, setSession] = useState<Session | null>(null);

  const [revision, setRevision] = useState(0);

  const [animals, setAnimals] = useState(false);

  const [generationError, setGenerationError] = useState(false);

  const encodingTitle = useRef<HTMLHeadingElement>(null);

  const phrase = session?.phrase ?? null;

  const passphrase = session?.phrase ? session.passphrase : '';

  const source = session?.phrase
    ? {
        mnemonic: session.phrase.words.map((w) => w.word).join(' '),
        passphrase,
      }
    : session?.source;

  useEffect(() => {
    if (!revision) return;

    const title = encodingTitle.current;

    if (!title) {
      window.scrollTo(0, 0);
      return;
    }

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    title.focus({ preventScroll: true });
    title.scrollIntoView({
      block: 'start',
      behavior: reduced ? 'instant' : 'smooth',
    });
  }, [revision]);

  function canReplace() {
    return (
      !session ||
      window.confirm(
        'Replace the active wallet? Save your current recovery information first.',
      )
    );
  }

  function activate(next: Session, showAnimals: boolean) {
    setGenerationError(false);
    setSession(next);
    setRevision((current) => current + 1);
    setAnimals(showAnimals);
    open(next.phrase ? 'Explore' : 'Addresses');
  }

  function createWallet(count: number, password: string) {
    if (!canReplace()) return false;

    try {
      activate({ phrase: generate(count), passphrase: password }, animals);
      return true;
    } catch {
      setGenerationError(true);
      return false;
    }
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

        {section === 'Addresses' &&
          (source ? (
            <Addresses source={source} />
          ) : (
            <section>
              <h1>Receiving addresses</h1>
              <p>
                Generate a phrase or restore a wallet to see its Bitcoin
                addresses.
              </p>
              <div className="empty-actions">
                <button className="primary" onClick={() => open('Explore')}>
                  Create phrase
                </button>
                <button onClick={() => open('Restore')}>Restore wallet</button>
              </div>
            </section>
          ))}
        {section === 'About' && <About />}
        {section === 'Restore' && (
          <VisualControls
            phrase={phrase}
            currentPassphrase={passphrase}
            animals={animals}
            onRestore={(next, showAnimals) => {
              if (canReplace()) activate(next, showAnimals);
            }}
          />
        )}
        {section === 'Explore' && (
          <>
            <h1>Mnemonic explorer</h1>
            <p>
              Generate a Bitcoin recovery phrase in your browser. This site
              hasn’t been audited. For real funds, use a trusted wallet.
            </p>
            <Generator hasWallet={!!session} onGenerate={createWallet} />
            {generationError && (
              <p role="alert">
                Could not generate a new phrase. Your wallet has not changed.
              </p>
            )}

            {source && (
              <div key={revision} data-nosnippet="">
                <div className="bar">
                  <h2>
                    {phrase
                      ? 'Recovery words'
                      : 'seed' in source
                        ? 'Imported seed'
                        : 'Imported root key'}
                  </h2>
                </div>
                {phrase ? (
                  <>
                    <p className="wallet-status">
                      {phrase.words.length} words ·{' '}
                      {passphrase ? 'Passphrase active' : 'No passphrase'}
                    </p>
                    <Wallet phrase={phrase} />
                  </>
                ) : (
                  <p>
                    Open Addresses to see this wallet. Only words or codes can
                    recreate the visual encoding.
                  </p>
                )}
                <KeyDetails source={source} />
                {phrase && (
                  <VisualEncoding
                    ref={encodingTitle}
                    phrase={phrase}
                    animals={animals}
                    onChange={setAnimals}
                  />
                )}
              </div>
            )}
          </>
        )}
        <footer>
          <Info size={16} />
          This tab keeps no backup. Reloading clears the wallet.
        </footer>
      </main>
    </>
  );
}
