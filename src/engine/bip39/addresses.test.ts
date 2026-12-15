import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accountFor, standards, rootKey, seedHex } from './addresses.ts';

test('first mainnet receive addresses match the BIP84 and BIP86 vectors', () => {
  const rows = standards.map((s) =>
    accountFor('abandon '.repeat(11) + 'about', s).receivingAddress(0),
  );

  assert.deepEqual(
    rows.map((row) => row.address),
    [
      '1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA',
      '37VucYSaXLCAsxYyAPfbSi9eh4iEcbShgf',
      'bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu',
      'bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr',
    ],
  );
});

test('BIP84 account key and second external address match the published vector', () => {
  const account = accountFor('abandon '.repeat(11) + 'about', standards[2]);

  assert.equal(
    account.zpub,
    'zpub6rFR7y4Q2AijBEqTUquhVz398htDFrtymD9xYYfG1m4wAcvPhXNfE3EfH1r1ADqtfSdVCToUG868RvUUkgDKf31mGDtKsAYz2oz2AGutZYs',
  );
  assert.deepEqual(account.receivingAddress(1), {
    path: "m/84'/0'/0'/0/1",
    address: 'bc1qnjg0jd8228aq7egyzacy8cys3knf9xvrerkf9g',
  });
  assert.throws(() => account.receivingAddress(2 ** 31));
});

test('restore the same accounts from a BIP39 seed and a private root', () => {
  const mnemonic = 'abandon '.repeat(11) + 'about';

  const source = { mnemonic, passphrase: 'TREZOR' };

  const seed =
    'c55257c360c07c72029aebc1b53c05ed0362ada38ead3e3e9efa3708e53495531f09a6987599d18264c1e1c92f2cf141630c7a3c4ab7c81b2f001698e7463b04';

  assert.equal(seedHex(source), seed);

  const xprv = rootKey({ seed });

  assert.equal(rootKey({ xprv }), xprv);
  assert.equal(seedHex({ xprv }), null);
  assert.throws(() => rootKey({ seed: seed.slice(2) }));
  assert.throws(() => rootKey({ xprv: xprv.slice(1) }));

  for (const standard of standards) {
    const expected = accountFor(source, standard);

    assert.notDeepEqual(
      expected.receivingAddress(0),
      accountFor(mnemonic, standard).receivingAddress(0),
    );

    for (const input of [{ seed }, { xprv }]) {
      const account = accountFor(input, standard);

      assert.equal(account.zpub, expected.zpub);
      assert.deepEqual(
        account.receivingAddress(0),
        expected.receivingAddress(0),
      );
    }
  }
});
