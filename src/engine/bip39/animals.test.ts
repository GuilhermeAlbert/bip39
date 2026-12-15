import { test } from 'node:test';
import assert from 'node:assert/strict';
import { animalFor, animalIndex } from './animals.ts';

test('all 2048 animal codes round-trip without collisions', () => {
  for (let i = 0; i < 2048; i++) {
    assert.equal(animalIndex(animalFor(i).code), i);
  }
});

test('only known species and two-digit variants from 01 to 64 are accepted', () => {
  for (const invalid of [
    'worm-00',
    'bear-12',
    'fox-65',
    'dog-1',
    'cow-01-extra',
  ]) {
    assert.throws(() => animalIndex(invalid));
  }
});
