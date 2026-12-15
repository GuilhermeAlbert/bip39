import { test } from 'node:test';
import assert from 'node:assert/strict';
import { entropyToMnemonic } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english.js';
import { codesFor, readCodes, restore } from './visual.ts';

test('both visual alphabets preserve all word counts and repeated words', () => {
  for (const length of [16, 20, 24, 28, 32]) {
    const original = entropyToMnemonic(new Uint8Array(length), wordlist);

    const { words } = restore(
      original.split(' ').map((word) => wordlist.indexOf(word)),
    );

    for (const mode of [true, false]) {
      const codes = codesFor(words, mode);

      if (mode) {
        const names = codes.map((code) => code.split('-')[0]);

        assert.equal(new Set(names).size, words.length);
      }

      const result = readCodes(codes.join(' '));

      assert.equal(result.animals, mode);
      assert.equal(result.phrase.words.map((w) => w.word).join(' '), original);
    }
  }
});

test('rejects wrong length, mixed modes, range errors and invalid checksum', () => {
  for (const end of ['', 'C-0003', 'U-2048', 'U-0000', 'U-NaN'])
    assert.throws(() => readCodes('U-0000 '.repeat(11) + end));
});

test('legacy creature codes still restore the same words as animal names', () => {
  const old = readCodes('C-0000 '.repeat(11) + 'C-0003');

  assert.deepEqual(readCodes('fox-01 '.repeat(11) + 'worm-01'), old);
});
