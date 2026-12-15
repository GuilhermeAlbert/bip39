import { test } from 'node:test';
import assert from 'node:assert/strict';
import { animalsFor, animalIndices } from './animals.ts';

function encode(indices: number[]) {
  return animalsFor(indices.map((index) => ({ index })));
}

test('bat collisions and repeated words occupy distinct slots', () => {
  const indices = [21, 53, 21, 24, 56, 7, 39, 20, 52, 2, 34, 25];

  const cards = encode(indices);

  assert.equal(cards[0]?.code, 'bat-01');
  assert.equal(new Set(cards.map(({ animal }) => animal)).size, indices.length);
  assert.deepEqual(cards, encode(indices));
  assert.deepEqual(animalIndices(cards.map(({ code }) => code)), indices);
});

test('all 2048 indices round-trip, even with only nine species left', () => {
  for (const prefix of [[], Array<number>(23).fill(0)]) {
    for (let index = 0; index < 2048; index++) {
      const indices = [...prefix, index];

      const cards = encode(indices);

      assert.equal(
        new Set(cards.map(({ animal }) => animal)).size,
        indices.length,
      );
      assert.deepEqual(animalIndices(cards.map(({ code }) => code)), indices);
    }
  }
});

test('legacy two-digit codes can still repeat species', () => {
  assert.deepEqual(
    animalIndices(['bat-01', 'bat-02', 'bat-01', 'boar-64']),
    [21, 53, 21, 2047],
  );
});

test('rejects out-of-range indices and invalid or inconsistent animal codes', () => {
  for (const index of [-1, 0.5, 2048]) assert.throws(() => encode([index]));

  for (const invalid of [
    'worm-00',
    'bear-12',
    'fox-65',
    'dog-1',
    'cow-01-extra',
    'cow-001',
    'fox-100',
    'cow-999',
  ]) {
    assert.throws(() => animalIndices([invalid]));
  }

  assert.throws(() => animalIndices(['fox-01', 'fox-100']));
  assert.throws(() => animalIndices(['fox-01', 'dog-100']));
  assert.throws(() => animalIndices(['fox-01', 'cow-100', 'fox-01']));
});
