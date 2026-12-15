import { createRoot } from 'react-dom/client';
import { loadGenerator } from '@/lib/wasm';
import { App } from '@/app';
import '@/app/globals.css';

const container = document.getElementById('root');

if (!container) throw Error('Missing app root');

const root = createRoot(container);

loadGenerator()
  .then((generate) => root.render(<App generate={generate} />))
  .catch(() =>
    root.render(
      <main>Could not load the generator. Please reload the page.</main>,
    ),
  );
