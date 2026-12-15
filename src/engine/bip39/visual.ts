import { animalsFor, animalIndices } from './animals.ts';
import { mnemonicToEntropy } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english.js';
import { parsePhrase, wordCounts, type Phrase } from './phrase.ts';

export function restore(indices: number[]) {
  if (
    !wordCounts.includes(indices.length) ||
    indices.some((i) => !Number.isInteger(i) || i < 0 || i >= 2048)
  )
    throw Error('Invalid word indices');

  const words = indices.map((i) => wordlist[i]);

  mnemonicToEntropy(words.join(' '), wordlist);

  return parsePhrase(indices.map((i, n) => i + ' ' + words[n]).join('\n'));
}

export function readCodes(text: string) {
  const codes = text
    .trim()
    .toUpperCase()
    .split(/[\s,]+/);

  if (!/^[UC]-/.test(codes[0] ?? '')) {
    return { phrase: restore(animalIndices(codes)), animals: true };
  }

  const prefix = codes[0]?.[0];

  if (codes.some((code) => !/^[UC]-\d{4}$/.test(code) || code[0] !== prefix))
    throw Error('Invalid visual codes');

  return {
    phrase: restore(codes.map((code) => Number(code.slice(2)))),
    animals: prefix === 'C',
  };
}

export function universeCode(index: number) {
  return 'U-' + String(index).padStart(4, '0');
}

export function codesFor(words: Phrase['words'], animals: boolean) {
  return animals
    ? animalsFor(words).map(({ code }) => code)
    : words.map(({ index }) => universeCode(index));
}
