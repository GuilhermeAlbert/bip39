import { wordCounts } from '@/engine/bip39/phrase';
import { Wallet } from './Wallet';
import { VisualControls } from './VisualControls';
import { codeFor } from '@/engine/bip39/visual';
import { Constellation } from './Constellation';
import { memo, useState, useRef, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Sparkles,
  Orbit,
  PawPrint,
  RefreshCw,
  ChevronDown,
  Binary,
  ArrowUpRight,
  Info,
  X,
} from 'lucide-react';
import { loadGenerator } from '@/lib/wasm';
import { planet } from '@/lib/planet';
import { Creature } from './Creature';
import './style.css';

const Planet = memo(function Planet({ index }: { index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 320, 240);
    planet(ctx, index);
  }, [index]);
  return <canvas aria-hidden="true" ref={ref} width="320" height="240" />;
});

function App({
  generate,
}: {
  generate: Awaited<ReturnType<typeof loadGenerator>>;
}) {
  const [phrase, setPhrase] = useState(() => generate(12));
  const [creatures, setCreatures] = useState(false);
  const [selected, select] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const { words, entropy, checksum } = phrase;
  const current = words[selected];
  if (!current) return null;
  function renew(n: number) {
    select(0);
    setPhrase(generate(n));
  }
  return (
    <>
      <header>
        <div className="wrap">
          <strong>
            <img src="./39.svg" width="34" height="34" alt="" /> BIP39
          </strong>
          <a href="https://github.com/GuilhermeAlbert/bip39">
            GitHub <ArrowUpRight size={16} />
          </a>
        </div>
      </header>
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
            <button aria-pressed={creatures} onClick={() => setCreatures(true)}>
              <PawPrint /> Creatures
            </button>
          </div>
        </div>
        <p className="notice">
          The illustrations and codes are reversible. They offer no encryption.
          Keep them private.
        </p>
        <div className="grid">
          {words.map(({ index }, i) => (
            <button
              className="card"
              key={i}
              onClick={() => {
                select(i);
                dialog.current?.showModal();
              }}
            >
              <span className="number">{String(i + 1).padStart(2, '0')}</span>
              {creatures ? (
                <Creature index={index} />
              ) : (
                <Planet index={index} />
              )}
              <span>{codeFor(index, creatures)}</span>
            </button>
          ))}
        </div>
        <VisualControls
          phrase={phrase}
          creatures={creatures}
          onRestore={({ phrase, creatures }) => {
            select(0);
            setPhrase(phrase);
            setCreatures(creatures);
            window.scrollTo(0, 0);
          }}
        />
        {!creatures && (
          <details>
            <summary>
              <Sparkles /> Constellation <small>2,048 stars</small>
              <ChevronDown />
            </summary>
            <p>
              Each star represents one word. Follow the line from the gold star
              in phrase order.
            </p>
            <Constellation {...phrase} />
          </details>
        )}
        <details>
          <summary>
            <Binary /> Entropy &amp; checksum{' '}
            <small>
              {entropy.length} + {checksum.length} bits
            </small>
            <ChevronDown />
          </summary>
          <p>
            Each word encodes 11 bits. The final {checksum.length} bits come
            from the SHA-256 hash of the entropy.
          </p>
          <code>
            {entropy.match(/.{8}/g)?.join(' ')} <mark>{checksum}</mark>
          </code>
        </details>
        <footer>
          <Info size={16} />
          Generated locally in this tab. Reloading creates a new phrase.
        </footer>
      </main>
      <dialog ref={dialog} aria-label="Word details">
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {creatures ? (
          <Creature index={current.index} />
        ) : (
          <Planet index={current.index} />
        )}
        <h2>{current.word}</h2>
        <p>
          Word {selected + 1} of {words.length} · Index {current.index} of
          0–2047
        </p>
        <code>
          {selected === words.length - 1 ? (
            <>
              {current.bits.slice(0, -checksum.length)}
              <mark>{checksum}</mark>
            </>
          ) : (
            current.bits
          )}
        </code>
        {selected === words.length - 1 && (
          <p>Highlighted bits are the checksum.</p>
        )}
      </dialog>
    </>
  );
}
const container = document.getElementById('root');
if (!container) throw Error('Missing app root');
const root = createRoot(container);
loadGenerator()
  .then((generate) => root.render(<App generate={generate} />))
  .catch(() =>
    root.render(
      <main>Could not load the generator. Please reload the page.</main>,
    ),
  );
