import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, type Plugin } from 'vite';
import solid from 'vite-plugin-solid';

import { blocksPlugin } from './blocks-plugin.ts';

const root = dirname(fileURLToPath(import.meta.url));
const VIRTUAL = 'virtual:bb-pages';
const RESOLVED = `\0${VIRTUAL}`;
/** Folders (relative to the app root) whose `*.html` files are fixture pages. */
const PAGE_DIRS = ['pages', 'src/samples'];

interface PageEntry {
  name: string;
  href: string;
  file: string;
}

function scanPages(): PageEntry[] {
  const found: PageEntry[] = [];
  for (const dir of PAGE_DIRS) {
    const abs = join(root, dir);
    if (!existsSync(abs)) continue;
    for (const file of readdirSync(abs)
      .filter((f) => f.endsWith('.html'))
      .sort()) {
      found.push({ name: file.slice(0, -5), href: `/${dir}/${file}`, file: join(abs, file) });
    }
  }
  return found;
}

/** Exposes the fixture pages as `virtual:bb-pages` and as Rollup inputs. */
function pagesPlugin(): Plugin {
  return {
    name: 'bb-playground-pages',
    resolveId: (id) => (id === VIRTUAL ? RESOLVED : undefined),
    load(id) {
      if (id !== RESOLVED) return undefined;
      const pages = scanPages().map(({ name, href }) => ({ name, href }));
      return `export const pages = ${JSON.stringify(pages)};`;
    },
    configureServer(server) {
      // A new or removed page file refreshes the index.
      const reload = (file: string): void => {
        if (!file.endsWith('.html')) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', reload).on('unlink', reload);
    },
  };
}

/** The pictures of the blocks and templates, at the address they have on the site. */
function demoPlugin(): Plugin {
  const folder = resolve(root, '../docs/public/demo');
  return {
    name: 'bb-playground-demo',
    configureServer(server) {
      server.middlewares.use((request, _, next) => {
        if (request.url?.startsWith('/demo/'))
          request.url = `/@fs${folder}${request.url.slice('/demo'.length)}`;
        next();
      });
    },
    generateBundle() {
      for (const file of readdirSync(folder))
        this.emitFile({
          type: 'asset',
          fileName: `demo/${file}`,
          source: readFileSync(join(folder, file)),
        });
    },
  };
}

export default defineConfig({
  root,
  plugins: [
    pagesPlugin(),
    demoPlugin(),
    blocksPlugin(resolve(root, '../docs/src')),
    svelte({ configFile: false }),
    solid({ include: /\/(?:blocks|templates)\/solid\/[\w-]+\.tsx$/ }),
  ],
  resolve: {
    dedupe: ['react', 'react-dom', 'vue', 'svelte', 'solid-js', '@solidjs/web', '@angular/core'],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(root, 'index.html'),
        ...Object.fromEntries(scanPages().map((p) => [`${p.href.slice(1, -5)}`, p.file])),
      },
    },
  },
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
});
