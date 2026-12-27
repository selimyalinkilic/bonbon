/**
 * Every project the tool can make: its types are right, it builds, and its page works in a browser.
 * The packages are those of this repository, by a link instead of an install.
 */
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, rmSync, symlinkSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, resolve } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { promisify } from 'node:util';

import { chromium, type Browser } from '@playwright/test';

import { frameworks, loadRegistry } from '../src/registry.js';
import { bonbon, filesIn, read } from './helpers.js';

const here = resolve(import.meta.dirname, '..');
// Inside the package, so that the compilers find the linked packages from the real path as well.
const root = join(here, 'dist/.projects');
const { templates } = loadRegistry();
const types: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const exec = promisify(execFile);

/** The page without a framework: what a screen reader finds, and where everything is. */
const plain = new Map<string, { tree: string; boxes: string[] }>();

let browser: Browser;
before(async () => {
  rmSync(root, { recursive: true, force: true });
  mkdirSync(root, { recursive: true });
  symlinkSync(join(here, 'node_modules'), join(root, 'node_modules'), 'dir');
  browser = await chromium.launch();
});
after(async () => {
  await browser.close();
  rmSync(root, { recursive: true, force: true });
});

/** Opens the built page and gives what went wrong and what is on it. */
async function visit(dist: string) {
  const server = createServer((request, response) => {
    const path = new URL(request.url!, 'http://x').pathname;
    const file = join(dist, path === '/' ? 'index.html' : path);
    if (!existsSync(file)) return void response.writeHead(404).end();
    response.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(response);
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  // A countdown says the same in all of them only while the time stands still.
  await page.clock.setFixedTime('2027-01-04T12:00:00');
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (one) => {
    if (['error', 'warning'].includes(one.type())) errors.push(one.text());
  });
  page.on('response', (one) => {
    if (one.status() >= 400) errors.push(`${one.status()} ${one.url()}`);
  });
  await page.goto(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);
  await page.waitForLoadState('networkidle');
  // Strings, as a compiled function would bring helpers along that the page does not have.
  const state = await page.evaluate<{
    unknown: string[];
    pictures: string[];
    accent: string;
    margin: string;
    boxes: string[];
  }>(`({
    unknown: [...new Set([...document.querySelectorAll(':not(:defined)')].map((one) => one.localName))].filter((name) => name.startsWith('bb-')),
    pictures: [...document.images].filter((one) => one.getAttribute('src') && one.loading !== 'lazy' && !one.naturalWidth).map((one) => one.src),
    accent: document.documentElement.dataset.accent,
    margin: getComputedStyle(document.body).margin,
    boxes: [...document.querySelectorAll('body *')]
      // Without what only holds the page: the root of a framework and the elements of Angular.
      .filter((one) => one.checkVisibility() && one.id !== 'app' && !one.localName.startsWith('app-'))
      .map((one) => [one, one.getBoundingClientRect()])
      .filter(([, box]) => box.width > 0 && box.height > 0)
      .map(([one, box]) => [one.localName, ...[box.x, box.y, box.width, box.height].map(Math.round)].join(' ')),
  })`);
  const tree = await page.locator('body').ariaSnapshot();
  await page.close();
  server.closeAllConnections();
  server.close();
  return { errors, tree, ...state };
}

const run = async (project: string, script: string): Promise<void> => {
  const { scripts } = JSON.parse(read(project, 'package.json')) as {
    scripts: Record<string, string>;
  };
  if (!scripts[script]) return;
  const [command, ...args] = scripts[script].split(' ');
  await exec(join(here, 'node_modules/.bin', command!), args, {
    cwd: project,
    env: { ...process.env, NG_CLI_ANALYTICS: 'false' },
  }).catch((error: { stdout: string; stderr: string }) =>
    assert.fail(`${script}: ${error.stdout}\n${error.stderr}`),
  );
};

for (const [title, kinds] of [
  ['a page without a framework', ['html']],
  ['a project with a framework', frameworks.filter((kind) => kind !== 'html')],
] as const)
  describe(title, { concurrency: 3 }, () => {
    for (const kind of kinds)
      for (const [slug, template] of Object.entries(templates)) {
        if (kind !== 'html' && !template.code[kind]) continue;

        it(`${kind}, ${slug}`, async () => {
          const name = `${kind}-${slug}`;
          const project = join(root, name);
          const made = await bonbon(root, [
            name,
            ...['-f', kind, '-t', slug, '-a', 'peach', '--no-install'],
          ]);
          assert.equal(made.code, 0, made.err);
          await Promise.all([run(project, 'typecheck'), run(project, 'build')]);
          // Only what the page uses: the wrappers once brought every element along.
          const scripts = filesIn(join(project, 'dist')).filter((file) => file.endsWith('.js'));
          for (const tag of ['bb-color-picker', 'bb-calendar', 'bb-command'])
            for (const file of slug === 'blank' || slug === 'landing' ? scripts : [])
              assert.ok(!read(project, 'dist', file).includes(tag), `${tag} is in ${file}`);
          const seen = await visit(join(project, 'dist'));
          assert.deepEqual(seen.errors, []);
          assert.deepEqual(seen.unknown, []);
          assert.deepEqual(seen.pictures, []);
          assert.deepEqual([seen.accent, seen.margin], ['peach', '0px']);
          assert.match(seen.tree, /heading/);
          // The same page in every framework.
          if (kind === 'html') plain.set(slug, seen);
          else {
            assert.equal(seen.tree, plain.get(slug)!.tree);
            assert.deepEqual(seen.boxes, plain.get(slug)!.boxes);
          }
        });
      }
  });
