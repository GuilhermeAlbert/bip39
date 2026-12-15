# BIP39

Generate an English BIP39 phrase and derive Bitcoin mainnet receiving addresses for four account types.

**Keep the words and visual codes private.** Either can give full access to the wallet. This hosted app has not been independently audited. For savings, create your wallet in a trusted wallet app or hardware device. Never enter codes from a funded wallet here.

## Explore

Choose 12, 15, 18, 21 or 24 words. Switching between Universe and Animals keeps the same phrase. Select a card to see its word, index and 11 bits. Universe opens the constellation by default.

**Restore** accepts visual codes, English words, a 128-character hex seed or a master xprv. Only words and codes support a BIP39 passphrase and visual encoding. A seed or xprv gives full wallet access. Never enter funded wallet secrets here. The browser keeps the phrase in memory. Reloading generates a new one. There is no backup, balance lookup or transaction signing.

## BlueWallet

Open **Addresses** and select Native SegWit (BIP84). Compare the first receiving address at index 0 with the corresponding address in BlueWallet.

- **One address:** each Address QR contains only the receiving address shown next to it.
- **Watch only:** scan the account QR under [Import wallet](https://bluewallet.io/watch-only/). The zpub reveals all account addresses and history but cannot sign transactions.
- **Full access:** [import the recovery words](https://bluewallet.io/docs/import-wallet/) in order, without numbers, using the same BIP39 passphrase if set. No QR contains recovery words.

## How the cards work

Each word has a fixed position in the [English word list](https://github.com/bitcoin/bips/blob/master/bip-0039/english.txt), from 0 to 2047. Universe uses that index to draw a planet and place a star. Animals uses five bits for one of 32 species and six bits for a number from 01 to 64. The phrase entropy determines where each animal stands. Position labels show word order. Select a card to see the full code. You need the full codes, including the numbers, for recovery.

For example, `about` is word 3 when counting from zero. Its binary representation is `00000000011`. The planet is labeled `U-0003` and the animal is labeled `worm-01`. Older `C-0003` codes still work.

Recovery reads the printed codes in order, including duplicates. It checks the BIP39 checksum. A valid checksum cannot prove you recovered the intended phrase. The illustrations are not encrypted and the app does not recognize images.

## Bitcoin addresses

The explorer derives external addresses in groups of five from account zero on Bitcoin mainnet, using an optional BIP39 passphrase for mnemonic input.

| Address type | First receiving path |
| --- | --- |
| [Legacy](https://bips.dev/44/) | `m/44'/0'/0'/0/0` |
| [Nested SegWit](https://bips.dev/49/) | `m/49'/0'/0'/0/0` |
| [Native SegWit](https://bips.dev/84/) | `m/84'/0'/0'/0/0` |
| [Taproot](https://bips.dev/86/) | `m/86'/0'/0'/0/0` |

Rust generates the [BIP39](https://bips.dev/39/) words and indices from browser randomness through WebAssembly. The web app uses Scure libraries for checksum validation and [BIP32](https://bips.dev/32/) key derivation.

## Run locally

Install Node.js 24 and Rust through rustup. The Rust toolchain file selects the WebAssembly target.

```sh
npm ci
npm run dev
```

Run `npm test` for the Rust and TypeScript tests. Run `npm run build` to compile WebAssembly, check types and build the static site in `dist/`.

Animal artwork by [Twemoji](https://github.com/jdecked/twemoji) (Twitter and contributors), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
