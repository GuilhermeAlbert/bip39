import { type ReactNode, useMemo, useState } from 'react';
import { Check, ChevronDown, Copy, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { accountFor, standards, type Source } from '@/engine/bip39/addresses';

function CopyValue({
  value,
  label,
}: {
  value: string;
  label: string;
}): ReactNode {
  const [message, setMessage] = useState('');

  return (
    <button
      aria-label={'Copy ' + label}
      title={'Copy ' + label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setMessage('Copied');
        } catch {
          setMessage('Select manually');
        }
      }}
      onBlur={() => setMessage('')}
    >
      {message === 'Copied' ? <Check /> : <Copy />}
      <span role="status">{message}</span>
    </button>
  );
}

function QrDetails({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const [preview, setPreview] = useState(false);
  const [pinned, setPinned] = useState(false);

  const visible = pinned || preview;

  return (
    <details
      className={className}
      open={visible}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setPreview(true);
      }}
      onPointerLeave={() => setPreview(false)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;

        setPreview(false);
        setPinned(false);
      }}
    >
      <summary
        onClick={(event) => {
          event.preventDefault();
          setPreview(false);
          setPinned(!pinned);
        }}
      >
        <QrCode />
        {title}
        <ChevronDown />
      </summary>
      {visible && children}
    </details>
  );
}

const pageSize = 5;

export function Addresses({ source }: { source: Source }): ReactNode {
  const [purpose, setPurpose] = useState<number>(84);

  const [start, setStart] = useState(0);

  const standard = standards.find((s) => s.purpose === purpose) ?? standards[2];

  const account = useMemo(
    () => accountFor(source, standard),
    [standard, source],
  );

  const rows = useMemo(
    () =>
      Array.from({ length: pageSize }, (_, n) =>
        account.receivingAddress(start + n),
      ),
    [account, start],
  );

  return (
    <section className="addresses" data-nosnippet="">
      <h1>Receiving addresses</h1>
      <p>
        Bitcoin mainnet · Account 0 ·{' '}
        {'passphrase' in source
          ? source.passphrase
            ? 'Passphrase active'
            : 'No BIP39 passphrase'
          : 'seed' in source
            ? 'Imported seed'
            : 'Imported root key'}
      </p>
      <div className="bar">
        <label>
          <select
            aria-label="Address format"
            value={purpose}
            onChange={(e) => {
              setStart(0);
              setPurpose(Number(e.target.value));
            }}
          >
            {standards.map((s) => (
              <option key={s.purpose} value={s.purpose}>
                {s.name} · BIP{s.purpose}
              </option>
            ))}
          </select>
          <ChevronDown />
        </label>
        <div className="tabs">
          <button disabled={!start} onClick={() => setStart(start - pageSize)}>
            Previous
          </button>
          <button
            disabled={start + 2 * pageSize > 2 ** 31}
            onClick={() => setStart(start + pageSize)}
          >
            Next five
          </button>
        </div>
      </div>
      <div className="address-list">
        {rows.map(({ path, address }) => (
          <div className="address" key={path}>
            <samp>{path}</samp>
            <samp>{address}</samp>
            <CopyValue value={address} label={'address at ' + path} />
            <QrDetails className="address-qr" title="Address QR">
              <QRCodeSVG
                value={address}
                marginSize={4}
                size={180}
                title={'Receiving address ' + path}
              />
            </QrDetails>
          </div>
        ))}
      </div>
      {account.zpub ? (
        <>
          <h2>Import into BlueWallet</h2>
          <p>
            Compare the first receiving address in BlueWallet with index 0 here
            before using the wallet. This site never checks balances or address
            history.
          </p>
          <QrDetails title="Watch only · Scan account key">
            <div className="watch">
              <QRCodeSVG
                value={account.zpub}
                size={192}
                marginSize={4}
                title="Native SegWit public account key"
              />
              <div>
                <p>
                  In BlueWallet, tap + → Import wallet → Scan. This zpub reveals
                  the entire account history and future addresses. It cannot
                  authorize spending.
                </p>
                <samp>{account.zpub}</samp>
                <CopyValue value={account.zpub} label="zpub" />
              </div>
            </div>
          </QrDetails>
          {'passphrase' in source && (
            <details>
              <summary>
                Full access · Recovery words
                <ChevronDown />
              </summary>
              <p>
                In BlueWallet, tap + → Import wallet. Enter the words from
                Explore in order, separated by spaces, without numbers.{' '}
                {source.passphrase
                  ? 'Use the same BIP39 passphrase.'
                  : 'Leave the passphrase empty.'}{' '}
                Select Native SegWit (BIP84), account {account.path}, if
                prompted.
              </p>
              <p>
                Keep your recovery details private. For funds you intend to
                keep, generate your wallet in BlueWallet or on a hardware wallet
                instead of a hosted web page.
              </p>
              <a
                href="https://bluewallet.io/docs/import-wallet/"
                target="_blank"
                rel="noreferrer"
              >
                BlueWallet import guide ↗
              </a>
            </details>
          )}
        </>
      ) : (
        <p>
          For BlueWallet import instructions, select Native SegWit · BIP84. Each
          format uses a different account path.
        </p>
      )}
    </section>
  );
}
