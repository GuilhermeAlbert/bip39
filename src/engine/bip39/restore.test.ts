import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HDKey } from '@scure/bip32';
import { rootKey, seedHex } from './addresses.ts';
import { readRecovery } from './restore.ts';

const mnemonic = 'abandon '.repeat(11) + 'about';

const passphrase = ' test ';

test('words and all three code formats restore the same phrase and exact passphrase', () => {
  const words = readRecovery(
    'Words',
    mnemonic.toUpperCase().replaceAll(' ', ',\n'),
    passphrase,
    true,
  );

  assert.ok(!('error' in words));
  assert.ok(words.session.phrase);
  assert.equal(
    words.session.phrase.words.map(({ word }) => word).join(' '),
    mnemonic,
  );
  assert.equal(words.session.passphrase, passphrase);

  for (const [start, end, animals] of [
    ['u-0000', 'u-0003', false],
    ['C-0000', 'C-0003', true],
    ['fox-01', 'Worm-01', true],
  ] as const) {
    const result = readRecovery(
      'Codes',
      (start + ',\n').repeat(11) + end,
      passphrase,
      !animals,
    );

    assert.deepEqual(result, { ...words, animals });
  }
});

test('seed and root imports do not reuse a mnemonic or passphrase', () => {
  const seed = seedHex({ mnemonic, passphrase });

  assert.ok(seed);

  const xprv = rootKey({ seed });

  assert.deepEqual(
    readRecovery('Seed', seed.toUpperCase() + '\n', passphrase, false),
    {
      session: { phrase: null, source: { seed } },
      animals: false,
    },
  );

  assert.deepEqual(readRecovery('Root key', ' ' + xprv, passphrase, false), {
    session: { phrase: null, source: { xprv } },
    animals: false,
  });
});

test('rejects incomplete inputs, invalid checksums, public and child keys', () => {
  const key = HDKey.fromMasterSeed(new Uint8Array(64));

  for (const [mode, value] of [
    ['Words', 'abandon '.repeat(11)],
    ['Words', 'abandon '.repeat(11) + 'unknownword'],
    ['Words', 'abandon '.repeat(12)],
    ['Codes', 'U-0000 '.repeat(11) + 'C-0003'],
    ['Codes', 'fox '.repeat(11) + 'worm'],
    ['Codes', 'U-0000 '.repeat(12)],
    ['Seed', 'ff'.repeat(32)],
    ['Seed', 'zz'.repeat(64)],
    ['Root key', key.publicExtendedKey],
    ['Root key', key.deriveChild(0).privateExtendedKey],
  ] as const) {
    assert.ok('error' in readRecovery(mode, value, '', false));
  }
});
