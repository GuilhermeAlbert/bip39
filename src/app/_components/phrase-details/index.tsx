import type { ReactNode } from 'react';
import { Binary, ChevronDown, Sparkles } from '@/app/_components/icons';
import type { Phrase } from '@/lib/engine';
import { Constellation } from '../constellation';

export function PhraseDetails({
  phrase,
  showConstellation,
}: {
  phrase: Phrase;
  showConstellation: boolean;
}): ReactNode {
  const { entropy, checksum } = phrase;

  return (
    <>
      {showConstellation && (
        <details open>
          <summary>
            <Sparkles /> Constellation <small>2,048 stars</small>
            <ChevronDown />
          </summary>
          <p>
            Each star represents one word. Follow the line from the gold star in
            phrase order.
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
          Each word encodes 11 bits. The final {checksum.length} bits come from
          the SHA-256 hash of the entropy.
        </p>
        <code>
          {entropy.match(/.{8}/g)?.join(' ')} <mark>{checksum}</mark>
        </code>
      </details>
    </>
  );
}
