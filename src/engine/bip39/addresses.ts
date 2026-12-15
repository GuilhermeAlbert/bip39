import { HDKey } from '@scure/bip32';
import { mnemonicToSeedSync } from '@scure/bip39';
import { p2pkh, p2sh, p2wpkh, p2tr } from '@scure/btc-signer';

const standards = [
  [44, 'Legacy', (key: Uint8Array) => p2pkh(key)],
  [49, 'Nested SegWit', (key: Uint8Array) => p2sh(p2wpkh(key))],
  [84, 'Native SegWit', (key: Uint8Array) => p2wpkh(key)],
  [86, 'Taproot', (key: Uint8Array) => p2tr(key.slice(1))],
] as const;

export function addresses(mnemonic: string) {
  const seed = mnemonicToSeedSync(mnemonic);
  const root = HDKey.fromMasterSeed(seed);
  seed.fill(0);
  try {
    return standards.map(([purpose, name, encode]) => {
      const path = 'm/' + purpose + "'/0'/0'/0/0";
      const child = root.derive(path);
      const key = child.publicKey;
      child.wipePrivateData();
      if (!key) throw Error('Missing derived public key');
      return { name, path, address: encode(key).address };
    });
  } finally {
    root.wipePrivateData();
  }
}
