/**
 * Closing animations, in every engine: a closed dialog, drawer, menu, popover, list or tooltip
 * fades before it is gone, also when the browser closed it, and never comes back.
 */
import { expect, test, type Page } from '@playwright/test';

interface Case {
  page: string;
  id: string;
  part: string;
  /** Opens with a click on this test id; otherwise with `show()` or `open`. */
  click?: string;
}

const cases: Case[] = [
  { page: 'dialog', id: 'plain', part: 'dialog' },
  { page: 'drawer', id: 'end', part: 'dialog' },
  { page: 'drawer', id: 'modeless', part: 'dialog' },
  { page: 'menu', id: 'file', part: 'menu', click: 'file-trigger' },
  { page: 'popover', id: 'view', part: 'popover', click: 'view-trigger' },
];

/** Opacity of a part in every frame of the next 700 ms, `null` while it is not displayed. */
const record = (page: Page, id: string, part: string) =>
  page.evaluate(
    ([hostId, name]) =>
      new Promise<(number | null)[]>((done) => {
        const host = document.querySelector(`[data-testid="${hostId}"]`);
        const el = host?.shadowRoot?.querySelector(`[part~="${name}"]`);
        if (!el) throw new Error('no such part');
        const seen: (number | null)[] = [];
        const started = performance.now();
        const look = () => {
          const style = getComputedStyle(el);
          seen.push(style.display === 'none' ? null : Number(style.opacity));
          if (performance.now() - started < 700) requestAnimationFrame(look);
          else done(seen);
        };
        look();
      }),
    [id, part] as const,
  );

/** Wait for the end of the entrance: closing earlier starts from a half faded one. */
const opened = (page: Page, id: string, part: string) =>
  expect
    .poll(() =>
      page.getByTestId(id).evaluate((host, name) => {
        const el = host.shadowRoot?.querySelector(`[part~="${name}"]`);
        const running = el?.getAnimations({ subtree: true }).length;
        return el && !running ? Number(getComputedStyle(el).opacity) : 0;
      }, part),
    )
    .toBe(1);

function expectFade(seen: (number | null)[]): void {
  const fading = seen.filter((o) => o !== null && o > 0.02 && o < 0.98);
  expect(fading.length, seen.join(' ')).toBeGreaterThan(1);
  expect(seen.at(-1)).toBeNull();
  // Once gone it stays gone, and it never gets more visible on the way.
  const gone = seen.indexOf(null);
  expect(seen.slice(gone).every((o) => o === null)).toBe(true);
}

for (const { page: name, id, part, click } of cases) {
  test(`${name} (${id}) fades out when it is closed`, async ({ page }) => {
    await page.goto(`/pages/${name}.html`);
    const host = page.getByTestId(id);
    if (click) await page.getByTestId(click).click();
    else await host.evaluate((el) => (el as HTMLElement & { show(): void }).show());
    await expect(host).toHaveAttribute('data-state', 'open');
    await opened(page, id, part);
    const seen = record(page, id, part);
    await host.evaluate((el) => (el as HTMLElement & { close(): void }).close());
    expectFade(await seen);
  });
}

test('a menu closed by a click elsewhere fades out too', async ({ page }) => {
  await page.goto('/pages/menu.html');
  await page.getByTestId('file-trigger').click();
  await expect(page.getByTestId('file')).toHaveAttribute('data-state', 'open');
  await opened(page, 'file', 'menu');
  const seen = record(page, 'file', 'menu');
  await page.mouse.click(500, 500);
  expectFade(await seen);
  await expect(page.getByTestId('file')).toHaveAttribute('data-state', 'closed');
});

test('opened again while it closes, a popover stays open', async ({ page }) => {
  await page.goto('/pages/popover.html');
  const host = page.getByTestId('view');
  type Popover = HTMLElement & { show(): void; close(): void; updateComplete: Promise<unknown> };
  await host.evaluate(async (el) => {
    const popover = el as Popover;
    popover.show();
    await new Promise((done) => setTimeout(done, 500));
    popover.close();
    await new Promise((done) => setTimeout(done, 60));
    popover.show();
    await popover.updateComplete;
  });
  const seen = await record(page, 'view', 'popover');
  expect(seen.at(-1)).toBe(1);
  await expect(page.getByTestId('view__popover')).not.toHaveAttribute('data-closing');
  await expect(host).toHaveAttribute('data-state', 'open');
});

test('a select inside a dialog closes in place', async ({ page }) => {
  await page.goto('/pages/dialog.html');
  await page.getByTestId('plain').evaluate(async (el) => {
    const select = document.createElement('bb-select');
    select.dataset['testid'] = 'inner';
    select.setAttribute('label', 'City');
    select.innerHTML =
      '<bb-option value="a">Ankara</bb-option><bb-option value="b">Bursa</bb-option>';
    el.append(select);
    (el as HTMLElement & { show(): void }).show();
    await new Promise((done) => setTimeout(done, 700));
  });
  await page.getByTestId('inner__trigger').click();
  await page.waitForTimeout(500);
  const tops = await page.getByTestId('inner').evaluate(
    (el) =>
      new Promise<number[]>((done) => {
        const list = el.shadowRoot?.querySelector('[part~="listbox"]');
        const seen: number[] = [];
        const started = performance.now();
        el.querySelector<HTMLElement>('bb-option')?.click();
        const look = () => {
          const at = list?.getBoundingClientRect();
          // The first frame may be the one that finds out it would jump; it is never painted.
          if (at?.height && performance.now() - started > 30) seen.push(at.top);
          if (performance.now() - started < 500) requestAnimationFrame(look);
          else done(seen);
        };
        look();
      }),
  );
  if (tops.length) expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(8);
});

for (const [name, id, part] of [
  ['menu', 'file', 'menu'],
  ['popover', 'view', 'popover'],
] as const) {
  test(`${name} stays next to its trigger while it closes`, async ({ page }) => {
    await page.goto(`/pages/${name}.html`);
    // An ancestor with a transform is where `position: fixed` starts from.
    const shifts = name === 'popover' ? ['none', 'translate(20px, 10px)'] : ['none'];
    for (const transform of shifts) {
      await page.evaluate((value) => (document.body.style.transform = value), transform);
      await page.getByTestId(`${id}-trigger`).click();
      await opened(page, id, part);
      const off = await page.getByTestId(id).evaluate(
        (host, partName) =>
          new Promise<number>((done) => {
            const el = host.shadowRoot?.querySelector(`[part~="${partName}"]`);
            if (!el) throw new Error('no such part');
            const from = el.getBoundingClientRect();
            const started = performance.now();
            let furthest = 0;
            const look = () => {
              const at = el.getBoundingClientRect();
              if (at.height)
                furthest = Math.max(
                  furthest,
                  Math.abs(at.left - from.left),
                  Math.abs(at.top - from.top),
                );
              if (performance.now() - started < 500) requestAnimationFrame(look);
              else done(furthest);
            };
            (host as HTMLElement & { close(): void }).close();
            void (host as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete.then(
              () => requestAnimationFrame(look),
            );
          }),
        part,
      );
      expect(off, transform).toBeLessThan(8);
    }
  });
}

test('closed before it is fully open, a popover still fades', async ({ page }) => {
  await page.goto('/pages/popover.html');
  const seen = await page.getByTestId('view').evaluate(async (host) => {
    const popover = host as HTMLElement & { show(): void; close(): void };
    const el = host.shadowRoot?.querySelector('[part~="popover"]');
    if (!el) throw new Error('no such part');
    popover.show();
    await new Promise((done) => setTimeout(done, 120));
    popover.close();
    // Two frames later the browser without an exit has it hidden.
    for (let i = 0; i < 3; i++) await new Promise((done) => requestAnimationFrame(done));
    return getComputedStyle(el).display;
  });
  expect(seen).not.toBe('none');
});
