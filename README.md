# BIP39

Generate an English BIP39 phrase and derive Bitcoin mainnet receiving addresses for four account types.

**Keep your recovery details private.** This hosted app has not been independently audited. Never enter words, codes, a seed or a root key from a funded wallet here. For real funds, create your wallet directly in a trusted wallet app or on a hardware device.

## Explore

Choose a phrase length (24 words by default, with 12, 15, 18 and 21 also available). Enter an optional BIP39 passphrase, then select **Generate**. Switch between Universe and Animals to see the same words in both formats.

The page keeps the current wallet in memory. Reloading clears it. The app does not save backups, check balances or sign transactions.

## Restore

- **Codes** and **Words** restore the English recovery words and their drawings. Enter the original passphrase separately if you used one. A typo or an extra space produces different addresses without an error.
- **Seed** accepts 128 hexadecimal characters. **Root key** accepts a Bitcoin mainnet master `xprv`. Either can derive the addresses and gives full access to the wallet. Neither recovers the original words or passphrase.

## Import into a wallet

Open **Addresses** and match the address format and account path in your wallet. Compare the first receiving address at index 0 in both places.

- Each address QR contains one receiving address.
- For a watch-only account, select Native SegWit (BIP84) and scan the account QR in a wallet that accepts a `zpub`. Anyone with this key can track the account but cannot sign transactions with it.
- For full access, choose BIP39 recovery in your wallet. Enter the words in order without numbers and use the same passphrase if you set one.

## How the cards work

Each word has an index from 0 to 2047 in the [English word list](https://github.com/bitcoin/bips/blob/master/bip-0039/english.txt). Universe uses that index to draw a planet and place a star. For example, `about` has index 3 and code `U-0003`.

Animals maps each word to one of 2,048 species. The cards use scientific names and [PhyloPic](https://www.phylopic.org/) silhouettes from the CC0 collection (build 564). The catalog includes extinct animals.

Select a card for its recovery code. The first occurrence of `abandon` always gives `abalistes-stellaris`. If a word repeats, the card shows an unused species. A suffix such as `~01` points back to the first occurrence at position 1. The same phrase always recreates the same cards and farm.

Keep the full codes in order, including any suffixes. Restore still accepts older codes such as `fox-01`, `cow-100` and `C-0000`. Anyone with the codes can recover the words. The BIP39 checksum catches some mistakes, but a valid checksum cannot confirm you recovered the intended wallet.

## Bitcoin addresses

The explorer derives external addresses in groups of five from account zero on Bitcoin mainnet, using an optional BIP39 passphrase for mnemonic input.

| Address type | First receiving path |
| --- | --- |
| [Legacy](https://bips.dev/44/) | `m/44'/0'/0'/0/0` |
| [Nested SegWit](https://bips.dev/49/) | `m/49'/0'/0'/0/0` |
| [Native SegWit](https://bips.dev/84/) | `m/84'/0'/0'/0/0` |
| [Taproot](https://bips.dev/86/) | `m/86'/0'/0'/0/0` |

The browser supplies randomness through Web Crypto. Rust handles [BIP39](https://bips.dev/39/), [BIP32](https://bips.dev/32/), address derivation, visual codes and QR generation in WebAssembly. React renders the interface.

## Use offline

Open **About** and download the explorer and its SHA-256 checksum. The HTML file contains the app, WebAssembly and artwork. You can open it without a server or network connection.

From the download directory, run `shasum -a 256 -c bip39.sha256` to check that the file matches the published build. A checksum downloaded from the same site cannot detect a compromise of that site.

## Run locally

Install Node.js 24, rustup and Clang with WebAssembly support. The Rust toolchain file selects the WebAssembly target and LLVM tools.

```sh
npm ci
npm run dev
```

Run `npm test` for the Rust and TypeScript tests. Run `npm run build` to compile WebAssembly, check types and build the static site in `dist/`.
