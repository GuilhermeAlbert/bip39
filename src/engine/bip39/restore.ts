import { wordlist } from '@scure/bip39/wordlists/english.js';
import { rootKey } from './addresses.ts';
import { wordCounts, type Phrase } from './phrase.ts';
import { readCodes, restore } from './visual.ts';

export type RestoreMode = 'Codes' | 'Words' | 'Seed' | 'Root key';

export type Session =
  | { phrase: Phrase; passphrase: string }
  | { phrase: null; source: { seed: string } | { xprv: string } };

type Recovery = { session: Session; animals: boolean } | { error: string };

export function readRecovery(
  mode: RestoreMode,
  input: string,
  passphrase: string,
  animals: boolean,
): Recovery {
  const value = input.trim();

  if (mode === 'Seed' || mode === 'Root key') {
    const source =
      mode === 'Seed' ? { seed: value.toLowerCase() } : { xprv: value };

    try {
      if ('xprv' in source && value.length !== 111)
        throw Error('Invalid xprv length');

      rootKey(source);
    } catch {
      return {
        error:
          mode === 'Seed'
            ? 'A BIP39 seed must contain exactly 128 hexadecimal characters.'
            : 'Check the key and its checksum. Only a mainnet master xprv is supported.',
      };
    }

    return { session: { phrase: null, source }, animals };
  }

  const items = value.split(/[\s,]+/);

  if (!wordCounts.includes(items.length)) {
    return {
      error: 'Enter 12, 15, 18, 21 or 24 ' + mode.toLowerCase() + ' in order.',
    };
  }

  if (mode === 'Codes') {
    try {
      const result = readCodes(value);

      return {
        session: { phrase: result.phrase, passphrase },
        animals: result.animals,
      };
    } catch {
      return {
        error:
          'Check the full codes, their order and the checksum. Use only one code format.',
      };
    }
  }

  const indices = items.map((word) => wordlist.indexOf(word.toLowerCase()));

  const invalid = indices.indexOf(-1);

  if (invalid !== -1) {
    return {
      error:
        'Word ' + (invalid + 1) + ' is missing from the English BIP39 list.',
    };
  }

  try {
    return { session: { phrase: restore(indices), passphrase }, animals };
  } catch {
    return {
      error: 'The BIP39 checksum failed. Check the words and their order.',
    };
  }
}
