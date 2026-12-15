# BIP39

Generate an English BIP39 phrase, inspect its bits and compare four Bitcoin receiving addresses derived from the same words.

**Use this project for experiments only.** It generates valid recovery phrases. Never send funds to the addresses shown here or enter codes from a funded wallet. Anyone with the ordered codes can recover the words without a password.

## Try it

1. Choose 12, 15, 18, 21 or 24 words. Changing the length generates a new phrase.
2. Switch between **Universe** and **Creatures**. The words and addresses stay the same.
3. Select a card to see its word, zero-based index and 11 bits. The last card highlights the checksum.
4. Open **Restore from codes** and select **Use current codes**. Select **Generate**, then **Restore words**. The original phrase and addresses return.

The app runs in your browser. It does not store phrases, query balances or send addresses to a blockchain service. Reloading the page generates a fresh phrase.

## How the cards work

Each word has a fixed position in the [English word list](https://github.com/bitcoin/bips/blob/master/bip-0039/english.txt), from 0 to 2047. Universe uses that index to draw a planet and place a star. Creatures uses the same 11 bits to select features such as ears, markings and fur color.

For example, `about` is word 3 when counting from zero. Its binary representation is `00000000011`. The planet is labeled `U-0003` and the creature is labeled `C-0003`.

Recovery reads the printed codes in order, including duplicates. It checks the BIP39 checksum. A valid checksum cannot prove you recovered the intended phrase. The illustrations are not encrypted and the app does not recognize images.

## Bitcoin addresses

The explorer derives the first external address of account zero on Bitcoin mainnet, using an empty BIP39 passphrase.

| Address type | Derivation path |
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
