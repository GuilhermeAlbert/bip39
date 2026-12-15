type Wasm = {
  memory: WebAssembly.Memory;
  prepare: (length: number) => number;
  execute: () => number;
  result_len: () => number;
  clear_result: () => void;
  pixels: () => number;
  pixels_len: () => number;
};

let wasm: Wasm;

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

export async function initWasm(bytes: BufferSource) {
  const { instance } = await WebAssembly.instantiate(bytes, {
    browser: {
      random_u32: () => crypto.getRandomValues(new Uint32Array(1))[0],
    },
  });

  const { exports } = instance;

  const methods = [
    'prepare',
    'execute',
    'result_len',
    'clear_result',
    'pixels',
    'pixels_len',
  ];

  if (
    !(exports.memory instanceof WebAssembly.Memory) ||
    methods.some((name) => typeof exports[name] !== 'function')
  )
    throw Error('Invalid WebAssembly module');

  wasm = exports as Wasm;
}

export function request<T>(operation: string, input: unknown): T {
  const payload = encoder.encode(JSON.stringify({ operation, input }));

  try {
    const start = wasm.prepare(payload.length);

    new Uint8Array(wasm.memory.buffer, start, payload.length).set(payload);

    // Execution may grow memory and detach any previously created views.
    const result = wasm.execute();

    const bytes = new Uint8Array(wasm.memory.buffer, result, wasm.result_len());

    const value = JSON.parse(decoder.decode(bytes));

    if (value?.error) throw Error(value.error);

    return value;
  } finally {
    payload.fill(0);
    wasm.clear_result();
  }
}

export function readPixels() {
  const pixels = new Uint8ClampedArray(
    wasm.memory.buffer,
    wasm.pixels(),
    wasm.pixels_len(),
  );

  return pixels.slice();
}
