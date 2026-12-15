import url from '../../target/wasm32-unknown-unknown/release/bip39_atlas.wasm?url';
import { parsePhrase } from '@/engine/bip39/phrase';

export async function loadGenerator() {
  const response = await fetch(url);

  if (!response.ok) throw Error('Could not load WebAssembly');

  const bytes = await response.arrayBuffer();

  const { instance } = await WebAssembly.instantiate(bytes, {
    browser: {
      random_u32: () =>
        new DataView(
          crypto.getRandomValues(new Uint8Array(4)).buffer,
        ).getUint32(0),
    },
  });

  const { generate, result_len, memory } = instance.exports;

  if (
    typeof generate !== 'function' ||
    typeof result_len !== 'function' ||
    !(memory instanceof WebAssembly.Memory)
  )
    throw Error('Invalid generator module');

  return (count: number) => {
    const start = generate(count);

    const output = new Uint8Array(memory.buffer, start, result_len());

    return parsePhrase(new TextDecoder().decode(output));
  };
}
