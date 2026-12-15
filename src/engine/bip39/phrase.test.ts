import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePhrase } from './phrase.ts';

test('preserves leading zeroes and separates the checksum within the last word', () => {
  const phrase = parsePhrase('0 abandon\n'.repeat(11) + '3 about\n');

  assert.equal(phrase.entropy, '0'.repeat(128));
  assert.equal(phrase.checksum, '0011');
  assert.equal(phrase.words[11]?.bits, '00000000011');
});

test('rejects truncated output and mismatched word indices', () => {
  assert.throws(() => parsePhrase('0 abandon'));
  assert.throws(() => parsePhrase('0 abandon\n'.repeat(11) + '3 ability'));
});
