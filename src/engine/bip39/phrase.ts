import { wordlist } from '@scure/bip39/wordlists/english.js';

export const wordCounts = [12, 15, 18, 21, 24];

export function parsePhrase(rows: string) {
  const words = rows
    .trim()
    .split('\n')
    .map((row) => {
      const [id, word] = row.split(' ');

      const index = Number(id);

      if (
        !word ||
        !Number.isInteger(index) ||
        wordlist[index] !== word ||
        row !== index + ' ' + word
      )
        throw Error('Invalid BIP39 word row');

      return { word, index, bits: index.toString(2).padStart(11, '0') };
    });

  if (!wordCounts.includes(words.length)) throw Error('Invalid phrase length');

  const all = words.map((w) => w.bits).join('');

  const boundary = words.length / 3;

  return {
    words,
    entropy: all.slice(0, -boundary),
    checksum: all.slice(-boundary),
  };
}

export type Phrase = ReturnType<typeof parsePhrase>;
