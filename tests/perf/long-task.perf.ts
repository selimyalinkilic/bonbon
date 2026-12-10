/**
 * Long-task check (T-33, plan section 11.8): opening 10 toasts and a dialog must not produce a
 * frame longer than 50 ms, in each motion character. Chromium only, on the built Storybook
 * (`apps/storybook/storybook-static`, from `pnpm build`), served by this file.
 *
 * The CPU is throttled 4x so a slow CI machine is covered; frames are measured with
 * requestAnimationFrame and long tasks with a PerformanceObserver.
 */
import assert from 'node:assert/strict';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, resolve } from 'node:path';
import { after, before, describe, it } from 'node:test';

import { type Browser, chromium } from '@playwright/test';

const root = resolve(import.meta.dirname, '..', '..', 'apps/storybook/storybook-static');
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const LIMIT_MS = 50;
const THROTTLE = 4;
const motions = ['mechanical', 'soft', 'calm'] as const;

let server: Server;
let browser: Browser;
let base = '';

before(async () => {
  assert.ok(existsSync(join(root, 'iframe.html')), 'run `pnpm build` first');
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
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  server?.close();
});

interface Measure {
  frames: number;
  maxFrame: number;
  over: number;
  longTasks: number[];
}

/** Open a story with a motion character, run `act` in the page, and report the frame timings. */
async function measure(story: string, motion: string, act: string): Promise<Measure> {
  const context = await browser.newContext({ viewport: { width: 900, height: 1000 } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await page.goto(
    `${base}/iframe.html?id=${story}&viewMode=story&globals=motion:${motion};locale:tr`,
  );
  await page.waitForSelector('#storybook-root > *');
  await page.evaluate(async () => {
    await document.fonts.ready;
    const hosts = [...document.querySelectorAll('*')].filter((el) => el.localName.includes('-'));
    await Promise.all(
      hosts.map((el) => (el as { updateComplete?: Promise<unknown> }).updateComplete),
    );
  });
  // Storybook's own a11y addon runs axe right after a story renders; let that finish first so
  // only the work of the action is measured: wait for a quiet second without a long task.
  await page.evaluate(`new Promise((resolve) => {
    let quietSince = performance.now();
    new PerformanceObserver(() => { quietSince = performance.now(); }).observe({ entryTypes: ['longtask'] });
    const check = () => (performance.now() - quietSince > 1000 ? resolve() : setTimeout(check, 100));
    check();
  })`);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
  // A string, not a function: tsx would add helpers (`__name`) that do not exist in the page.
  const result = (await page.evaluate(`(async () => {
    const frames = [];
    const longTasks = [];
    new PerformanceObserver((list) =>
      list.getEntries().forEach((e) => longTasks.push(Math.round(e.duration))),
    ).observe({ entryTypes: ['longtask'] });
    let last = performance.now();
    let running = true;
    const tick = (now) => {
      frames.push(now - last);
      last = now;
      if (running) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    await (async () => { ${act} })();
    await new Promise((r) => setTimeout(r, 1500));
    running = false;
    return {
      frames: frames.length,
      maxFrame: Math.round(Math.max(...frames)),
      over: frames.filter((f) => f > ${LIMIT_MS}).length,
      longTasks,
    };
  })()`)) as Measure;
  await context.close();
  return result;
}

const TOASTS = `
  const trigger = document.querySelector('[data-testid^="toast-open-"]');
  if (!trigger) throw new Error('no toast trigger on the page');
  for (let i = 0; i < 10; i++) { trigger.click(); await new Promise((r) => setTimeout(r, 30)); }
  if (document.querySelectorAll('bb-toast').length < 10) throw new Error('fewer than 10 toasts shown');
`;
const DIALOG = `
  document.querySelector('[data-testid=note-delete]').click();
  await new Promise((r) => setTimeout(r, 700));
  document.querySelector('bb-dialog').close();
`;

describe(`opening 10 toasts and a dialog stays under ${LIMIT_MS} ms per frame (CPU x${THROTTLE})`, () => {
  for (const motion of motions) {
    it(`10 toasts (${motion})`, async () => {
      const m = await measure('patterns-toast-flow--default', motion, TOASTS);
      assert.ok(m.frames > 30, 'too few frames were measured');
      assert.deepEqual(
        m.longTasks.filter((d) => d > LIMIT_MS),
        [],
        'long tasks',
      );
      assert.ok(
        m.maxFrame <= LIMIT_MS,
        `slowest frame ${m.maxFrame} ms (${m.over} over ${LIMIT_MS} ms)`,
      );
    });
    it(`a dialog opens and closes (${motion})`, async () => {
      const m = await measure('patterns-dialog-confirm--default', motion, DIALOG);
      assert.ok(m.frames > 30, 'too few frames were measured');
      assert.deepEqual(
        m.longTasks.filter((d) => d > LIMIT_MS),
        [],
        'long tasks',
      );
      assert.ok(
        m.maxFrame <= LIMIT_MS,
        `slowest frame ${m.maxFrame} ms (${m.over} over ${LIMIT_MS} ms)`,
      );
    });
  }
});
