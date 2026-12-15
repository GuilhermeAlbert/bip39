import { test } from 'node:test';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initWasm, readPixels, request } from './wasm.ts';
import { accountFor, generate, readRecovery, walletKeys } from './engine.ts';

const bytes = await readFile(
  'target/wasm32-unknown-unknown/release/bip39_atlas.wasm',
);

await initWasm(bytes);

test('only browser randomness crosses into the compiled engine', async () => {
  const module = await WebAssembly.compile(bytes);

  assert.deepEqual(WebAssembly.Module.imports(module), [
    { module: 'browser', name: 'random_u32', kind: 'function' },
  ]);
});

test('the published species and drawings stay paired in recovery order', async () => {
  const species = (await readFile('rust/encoding/species.txt', 'utf8'))
    .trim()
    .split('\n');

  const drawings: { src: string }[] = JSON.parse(
    await readFile('src/app/_components/animal/silhouettes.json', 'utf8'),
  );

  assert.equal(species.length, 2048);
  assert.equal(drawings.length, 2048);
  assert.equal(new Set(drawings.map(({ src }) => src)).size, 2048);

  const digest = createHash('sha256');

  for (const [index, { src }] of drawings.entries()) {
    const name = species[index];

    assert.ok(name);
    assert.ok(src.startsWith('data:image/png;base64,'));

    digest
      .update(name)
      .update(
        Buffer.from(src.slice('data:image/png;base64,'.length), 'base64'),
      );
  }

  assert.equal(
    digest.digest('hex'),
    '1764fcb8b5b9449baa66f11995ca17b71dfe4f10851ae304e53704e9a14fcc54',
  );
});

test('all five lengths and both visual alphabets round-trip through WebAssembly', () => {
  for (const count of [12, 15, 18, 21, 24]) {
    const phrase = generate(count);

    assert.equal(phrase.words.length, count);
    assert.equal(new Set(phrase.animals.map((a) => a.animal)).size, count);
    assert.equal(new Set(phrase.animals.map((a) => a.image)).size, count);

    for (const animals of [true, false]) {
      const codes = animals
        ? phrase.animals.map((a) => a.code)
        : phrase.words.map((w) => w.universe);

      const restored = readRecovery('Codes', codes.join(' '), ' test ', false);

      assert.deepEqual(restored, {
        session: { phrase, passphrase: ' test ' },
        animals,
      });
    }
  }
});

test('invalid inputs leave the engine ready for another request', () => {
  assert.throws(() => generate(13));
  assert.throws(() => request('planet', 2048));

  for (const [mode, value] of [
    ['Seed', 'zz'.repeat(64)],
    ['Root key', 'xprv'],
    ['Words', 'abandon '.repeat(12)],
    ['Codes', 'fox-01 '.repeat(12)],
  ] as const) {
    assert.ok('error' in readRecovery(mode, value, '', false));
  }

  const source = { mnemonic: 'abandon '.repeat(11) + 'about', passphrase: '' };

  const { xprv, seed } = walletKeys(source);

  assert.ok(seed);

  for (const input of [source, { xprv }, { seed }]) {
    const result = accountFor(input, 84, 0, 5);

    assert.equal(result.rows.length, 5);
    assert.equal(
      result.rows[0]?.address,
      'bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu',
    );
    assert.ok(result.zpub?.startsWith('zpub'));
  }
});

test('art and QR data are generated locally', () => {
  const { radius } = request<{ radius: number }>('planet', 0);

  assert.equal(readPixels().length, 4 * (2 * radius + 1) ** 2);
  assert.equal(request<unknown[]>('stars', null).length, 2048);

  const qr = request<{ path: string }>(
    'qr',
    'bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu',
  );

  assert.ok(qr.path.startsWith('M0 0h7'));
});
