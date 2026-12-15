import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';
import { HDKey } from '@scure/bip32';
import { mnemonicToSeedSync } from '@scure/bip39';
import { p2pkh, p2sh, p2wpkh, p2tr } from '@scure/btc-signer';

export const standards = [
  { purpose: 44, name: 'Legacy', encode: (key: Uint8Array) => p2pkh(key) },
  {
    purpose: 49,
    name: 'Nested SegWit',
    encode: (key: Uint8Array) => p2sh(p2wpkh(key)),
  },
  {
    purpose: 84,
    name: 'Native SegWit',
    encode: (key: Uint8Array) => p2wpkh(key),
  },
  {
    purpose: 86,
    name: 'Taproot',
    encode: (key: Uint8Array) => p2tr(key.slice(1)),
  },
] as const;

type Standard = (typeof standards)[number];

const bip84Versions = { public: 0x04b24746, private: 0x04b2430c };

export type Source =
  | { mnemonic: string; passphrase: string }
  | { seed: string }
  | { xprv: string };

function master(source: Source, versions?: typeof bip84Versions) {
  if ('xprv' in source) {
    const key = HDKey.fromExtendedKey(source.xprv);

    try {
      if (key.depth !== 0 || !key.privateKey || !key.chainCode)
        throw Error('Expected a private master key');

      return new HDKey({
        privateKey: key.privateKey,
        chainCode: key.chainCode,
        versions,
      });
    } finally {
      key.wipePrivateData();
    }
  }

  if ('seed' in source && !/^[a-f0-9]{128}$/i.test(source.seed))
    throw Error('Expected a BIP39 seed');

  const seed =
    'seed' in source
      ? hexToBytes(source.seed)
      : mnemonicToSeedSync(source.mnemonic, source.passphrase);

  try {
    return HDKey.fromMasterSeed(seed, versions);
  } finally {
    seed.fill(0);
  }
}

export function rootKey(source: Source) {
  const key = master(source);

  try {
    return key.privateExtendedKey;
  } finally {
    key.wipePrivateData();
  }
}

export function seedHex(source: Source) {
  if ('xprv' in source) return null;

  if ('seed' in source) return source.seed;

  const seed = mnemonicToSeedSync(source.mnemonic, source.passphrase);

  try {
    return bytesToHex(seed);
  } finally {
    seed.fill(0);
  }
}

export function accountFor(source: Source | string, standard: Standard) {
  const versions = standard.purpose === 84 ? bip84Versions : undefined;

  const path = 'm/' + standard.purpose + "'/0'/0'";

  const root = master(
    typeof source === 'string' ? { mnemonic: source, passphrase: '' } : source,
    versions,
  );

  try {
    const account = root.derive(path);

    account.wipePrivateData();

    const receive = account.deriveChild(0);

    return {
      path,
      zpub: standard.purpose === 84 ? account.publicExtendedKey : undefined,
      receivingAddress(index: number) {
        if (!Number.isSafeInteger(index) || index < 0 || index >= 2 ** 31)
          throw RangeError('Invalid receiving index');

        const key = receive.deriveChild(index).publicKey;

        if (!key) throw Error('Missing public key');

        return {
          path: path + '/0/' + index,
          address: standard.encode(key).address,
        };
      },
    };
  } finally {
    root.wipePrivateData();
  }
}
