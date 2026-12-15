import type { ReactNode } from 'react';
import { Star } from '@/app/_components/icons';

export function SiteHeader(): ReactNode {
  return (
    <header>
      <div className="wrap">
        <strong>
          <img src="./39.svg" width="34" height="34" alt="" /> BIP39
        </strong>
        <a
          className="star-link"
          target="_blank"
          rel="noopener noreferrer"
          href="https://github.com/GuilhermeAlbert/bip39"
        >
          <Star size={16} aria-hidden="true" /> Star on GitHub
        </a>
      </div>
    </header>
  );
}
