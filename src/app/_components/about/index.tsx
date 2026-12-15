import type { ReactNode } from 'react';

export function About(): ReactNode {
  return (
    <article className="about">
      <h1>About BIP39</h1>
      <p>
        This app generates English BIP39 recovery phrases and derives Bitcoin
        mainnet addresses in your browser. It does not check balances, sign
        transactions or save a backup.
      </p>
      <h2>What controls the wallet?</h2>
      <p>
        The words give full access. The visual codes contain the same
        information. Each of the 2,048 words has an 11-bit index. Universe and
        Animals display that index in different ways. The checksum catches some
        mistakes but cannot prove that a phrase is yours.
      </p>
      <h2>Which QR should I scan?</h2>
      <p>
        An address QR contains one receiving address. The Native SegWit account
        QR contains a zpub, which lets a watch-only wallet track the whole
        account. Neither QR contains the recovery words.
      </p>
      <h2>Before using real funds</h2>
      <p>
        This web app has not been independently audited. A compromised site,
        device or extension could capture the phrase. For savings, create the
        wallet directly in a trusted wallet app or hardware device. Never enter
        the codes of a funded wallet here.
      </p>
      <h2>References</h2>
      <a
        href="https://bluewallet.io/docs/import-wallet/"
        target="_blank"
        rel="noreferrer"
      >
        Import a wallet in BlueWallet ↗
      </a>
      <a
        href="https://bluewallet.io/watch-only/"
        target="_blank"
        rel="noreferrer"
      >
        BlueWallet watch-only accounts ↗
      </a>
      <a href="https://bips.dev/39/" target="_blank" rel="noreferrer">
        BIP39 mnemonic specification ↗
      </a>
      <a href="https://bips.dev/84/" target="_blank" rel="noreferrer">
        BIP84 derivation paths ↗
      </a>
      <p>
        Animal artwork by{' '}
        <a
          href="https://github.com/jdecked/twemoji"
          target="_blank"
          rel="noreferrer"
        >
          Twemoji
        </a>{' '}
        (Twitter and contributors), licensed under{' '}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noreferrer"
        >
          CC BY 4.0
        </a>
        .
      </p>
    </article>
  );
}
