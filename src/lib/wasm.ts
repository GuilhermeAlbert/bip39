import url from "../../target/wasm32-unknown-unknown/release/bip39_atlas.wasm?url";
import { parsePhrase } from "@/engine/bip39/phrase";

export async function loadGenerator() {
  const bytes = await (await fetch(url)).arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes, {
    browser: {
      random_u32: () => crypto.getRandomValues(new Uint32Array(1))[0],
    },
  });
  const { generate, result_len, memory } = instance.exports as {
    generate: (count: number) => number;
    result_len: () => number;
    memory: WebAssembly.Memory;
  };
  return (count: number) => {
    const start = generate(count);
    const output = new Uint8Array(memory.buffer, start, result_len());
    return parsePhrase(new TextDecoder().decode(output));
  };
}
