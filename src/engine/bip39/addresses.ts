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

export function accountFor(mnemonic: string, standard: Standard) {
  const seed = mnemonicToSeedSync(mnemonic);

  const versions = standard.purpose === 84 ? bip84Versions : undefined;

  const path = 'm/' + standard.purpose + "'/0'/0'";

  const root = HDKey.fromMasterSeed(seed, versions);

  seed.fill(0);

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
