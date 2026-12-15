import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accountFor, standards } from './addresses.ts';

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
