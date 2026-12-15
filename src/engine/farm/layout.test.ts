import assert from 'node:assert/strict';
import { test } from 'node:test';
import { farmLayout } from './layout.ts';

test('restoring the same entropy reproduces the pasture and a one-bit change rearranges it', () => {
  const entropy = '0'.repeat(128);

  assert.deepEqual(farmLayout(entropy), farmLayout(entropy));

  assert.notDeepEqual(
    farmLayout(entropy).points,
    farmLayout('0'.repeat(127) + '1').points,
  );
});

test('animals stay apart and inside the field for every supported phrase length', () => {
  for (const bits of [128, 160, 192, 224, 256]) {
    for (let i = 0; i < 16; i++) {
      const { points, width, height, size } = farmLayout(
        i.toString(2).padStart(bits, '0'),
      );

      assert.equal(points.length, (bits / 32) * 3);

      for (const [position, { x, y }] of points.entries()) {
        assert.ok(Math.min(x, y, width - x, height - y) > size / 2);

        for (const other of points.slice(0, position)) {
          assert.ok(
            Math.max(Math.abs(x - other.x), Math.abs(y - other.y)) > size,
          );
        }
      }
    }
  }
});
