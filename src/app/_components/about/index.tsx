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
        The visual codes encode your recovery words. If you set a BIP39
        passphrase, you also need it to restore the same wallet. A single extra
        space changes the addresses. The seed or root key alone gives full
        access.
      </p>
      <h2>What can I restore?</h2>
      <p>
        Words and codes restore the drawings and addresses. A seed or root key
        restores the addresses. Neither can recover the original words or
        passphrase.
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
        device or extension could capture your keys. Create your wallet directly
        in a trusted wallet app or on a hardware wallet. Never enter recovery
        details from a funded wallet here.
      </p>
      <h2>References</h2>
      <a href="https://bips.dev/32/" target="_blank" rel="noreferrer">
        BIP32 key derivation ↗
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
