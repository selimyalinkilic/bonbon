/**
 * Visual matrix (T-32): the Storybook Patterns x light and dark x three accents x two depths, one
 * full-canvas screenshot each (`matrix-<pattern>-<theme>-<accent>-<depth>.png`).
 *
 * The built Storybook (`apps/storybook/storybook-static`, from `pnpm build`) is served by this
 * file itself, so the playground web server of the root config is not involved.
 *
 * Baselines come only from the official Playwright container (see visual-update.yml). Never run
 * `--update-snapshots` locally; a missing baseline fails the run on purpose.
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, resolve } from 'node:path';

import { test } from '@playwright/test';

import { settle } from './settle.js';
import { expect } from '../../packages/testing/src/main.js';

const root = resolve(import.meta.dirname, '..', '..', 'apps/storybook/storybook-static');
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const patterns = ['dialog-confirm', 'form', 'settings-panel', 'toast-flow'] as const;
const themes = ['light', 'dark'] as const;
const accents = ['lilac', 'butter', 'pink'] as const;
const depths = ['flat', 'deep'] as const;

let server: Server;
let base = '';

test.beforeAll(async () => {
  if (!existsSync(join(root, 'iframe.html'))) throw new Error('run `pnpm build` first');
  server = createServer((req, res) => {
    const file = normalize(join(root, new URL(req.url ?? '/', 'http://x').pathname));
    if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
      res.statusCode = 404;
      res.end();
      return;
    }
    res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(res);
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

test.afterAll(() => {
  server.close();
});

for (const pattern of patterns) {
  for (const theme of themes) {
    for (const accent of accents) {
      for (const depth of depths) {
        test(`pattern ${pattern} (${theme}, ${accent}, ${depth})`, async ({ page }) => {
          await page.setViewportSize({ width: 900, height: 800 });
          const globals = `theme:${theme};accent:${accent};depth:${depth};motion:reduced;locale:tr`;
          await page.goto(
            `${base}/iframe.html?id=patterns-${pattern}--default&viewMode=story&globals=${globals}`,
          );
          await page.waitForSelector('#storybook-root > *');
          await settle(page);
          await expect(page).toHaveScreenshot(`matrix-${pattern}-${theme}-${accent}-${depth}.png`);
        });
      }
    }
  }
}
