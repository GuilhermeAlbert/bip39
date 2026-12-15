import { request } from './wasm.ts';

export type AnimalCode = {
  animal: string;
  image: number;
  code: string;
};

export type Phrase = {
  words: { word: string; index: number; bits: string; universe: string }[];
  entropy: string;
  checksum: string;
  animals: AnimalCode[];
  farm: {
    width: number;
    height: number;
    size: number;
    points: { x: number; y: number }[];
  };
};

type Imported = { seed: string } | { xprv: string };

export type Source = { mnemonic: string; passphrase: string } | Imported;

export type Session =
  { phrase: Phrase; passphrase: string } | { phrase: null; source: Imported };

export type RestoreMode = 'Codes' | 'Words' | 'Seed' | 'Root key';

type Recovery = { session: Session; animals: boolean } | { error: string };

type Account = {
  path: string;
  zpub: string | null;
  rows: { path: string; address: string }[];
};

export function generate(count: number) {
  return request<Phrase>('generate', count);
}

export function walletKeys(source: Source) {
  return request<{ seed: string | null; xprv: string }>('keys', source);
}

export function accountFor(
  source: Source,
  purpose: number,
  start: number,
  count: number,
) {
  return request<Account>('account', { source, purpose, start, count });
}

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
      request('validate', source);

      return { session: { phrase: null, source }, animals };
    } catch {
      return {
        error:
          mode === 'Seed'
            ? 'A BIP39 seed must contain exactly 128 hexadecimal characters.'
            : 'Check the key and its checksum. Only a mainnet master xprv is supported.',
      };
    }
  }

  try {
    const restored =
      mode === 'Codes'
        ? request<{ phrase: Phrase; animals: boolean }>('codes', value)
        : { phrase: request<Phrase>('words', value), animals };

    return {
      session: { phrase: restored.phrase, passphrase },
      animals: restored.animals,
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : 'Could not restore this phrase.',
    };
  }
}
