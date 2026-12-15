import { createRoot } from 'react-dom/client';
import url from '../target/wasm32-unknown-unknown/release/bip39_atlas.wasm?url';
import { initWasm } from '@/lib/wasm';
import { App } from '@/app';
import '@/app/globals.css';

const container = document.getElementById('root');

if (!container) throw Error('Missing app root');

const root = createRoot(container);

async function load() {
  if (import.meta.env.DEV) {
    const response = await fetch(url);

    if (!response.ok) throw Error('Failed to load WebAssembly');

    return initWasm(await response.arrayBuffer());
  }

  const base64 = url.split(';base64,')[1];

  if (!base64) throw Error('Missing embedded WebAssembly');

  return initWasm(Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)));
}

load()
  .then(() => root.render(<App />))
  .catch(() =>
    root.render(
      <main>Could not load the generator. Please reload the page.</main>,
    ),
  );
