import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

type Crate = { name: string; manifest_path: string };

function bundledLicenses() {
  const { packages }: { packages: Crate[] } = JSON.parse(
    execFileSync(
      'cargo',
      [
        'metadata',
        '--locked',
        '--offline',
        '--format-version=1',
        '--filter-platform=wasm32-unknown-unknown',
      ],
      { encoding: 'utf8' },
    ),
  );

  // Compiled dependencies only. React, React DOM and Scheduler share a license.
  const files: Record<string, string[]> = {
    arrayvec: ['LICENSE-MIT'],
    bech32: ['LICENSE-MIT'],
    itoa: ['LICENSE-MIT'],
    memchr: ['LICENSE-MIT'],
    qrcodegen: ['src/lib.rs'],
    'secp256k1-sys': ['depend/secp256k1/COPYING'],
    serde: ['LICENSE-MIT'],
    serde_core: ['LICENSE-MIT'],
    serde_json: ['LICENSE-MIT'],
    tinyvec: ['LICENSE-MIT.md'],
    'unicode-normalization': ['LICENSE-MIT', 'LICENSE-UNICODE'],
    zeroize: ['LICENSE-MIT'],
    zmij: ['LICENSE-MIT'],
  };

  const texts = new Set([readFileSync('node_modules/react/LICENSE', 'utf8')]);

  for (const [name, paths] of Object.entries(files)) {
    const crate = packages.find((item) => item.name === name);

    if (!crate) throw Error(`Missing crate ${name}`);

    for (const path of paths) {
      const text = readFileSync(
        join(dirname(crate.manifest_path), path),
        'utf8',
      );

      texts.add(
        name === 'qrcodegen' ? text.slice(0, text.indexOf('*/') + 2) : text,
      );
    }
  }

  return [...texts]
    .join('\n\n')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;');
}

function offlinePage(): Plugin {
  return {
    name: 'offline-page',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const page = bundle['index.html'];

        if (!page || page.type !== 'asset') throw Error('Missing index.html');

        const icon =
          'data:image/svg+xml;base64,' +
          readFileSync('public/39.svg', 'base64');

        let html = String(page.source).replaceAll('./39.svg', icon);
        let hash = '';

        for (const file of Object.values(bundle)) {
          if (file.type === 'chunk' && file.isEntry) {
            const code = file.code.replaceAll('./39.svg', icon);

            if (
              file.imports.length ||
              file.dynamicImports.length ||
              /<\/script/i.test(code)
            )
              throw Error('Expected a self-contained script');

            hash = createHash('sha256').update(code).digest('base64');
            html = html.replace(
              /<script [^>]*src="[^"]+\.js"><\/script>/,
              () => `<script type="module">${code}</script>`,
            );
            delete bundle[file.fileName];
          } else if (file.type === 'asset' && file.fileName.endsWith('.css')) {
            html = html.replace(
              /<link rel="stylesheet" [^>]*>/,
              () => `<style>${file.source}</style>`,
            );
            delete bundle[file.fileName];
          }
        }

        if (
          !hash ||
          !html.includes('data:application/wasm;base64,') ||
          !html.includes('<style>') ||
          html.includes('./assets/')
        )
          throw Error('Incomplete offline build');

        const policy = `default-src 'none'; script-src 'sha256-${hash}' 'wasm-unsafe-eval'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'`;

        page.source = html
          .replace(
            '<head>',
            `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}">`,
          )
          .replace(
            '</body>',
            () =>
              `<template id="licenses">${bundledLicenses()}</template></body>`,
          );

        this.emitFile({
          type: 'asset',
          fileName: 'bip39.sha256',
          source:
            createHash('sha256').update(page.source).digest('hex') +
            '  bip39.html\n',
        });
      },
    },
  };
}

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  plugins: [offlinePage()],
  build: {
    assetsInlineLimit: () => true,
    modulePreload: false,
    cssCodeSplit: false,
  },
});
