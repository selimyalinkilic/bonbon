/** E2E tests for bb-slider on the playground fixture page `/pages/slider.html`. */
import { test, type Page } from '@playwright/test';

import { expect, setMotion, slider } from '../../packages/testing/src/main.js';

const box = async (page: Page, id: string) => {
  const found = await page.getByTestId(id).boundingBox();
  if (!found) throw new Error(`no box for ${id}`);
  return found;
};
/** Middle of the drawn thumb, 0 to 1 along the way it can travel. */
const thumbAt = async (page: Page, id: string) => {
  const field = await box(page, `${id}__field`);
  const thumb = await box(page, `${id}__thumb`);
  return (thumb.x - field.x) / (field.width - thumb.width);
};
const value = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el) => (el as HTMLElement & { value: number }).value);

test.describe('bb-slider', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/slider.html');
  });

  test('has a name, a description and a spoken value', async ({ page }) => {
    const { input, valueText } = slider(page, 'volume');
    await expect(input).toHaveRole('slider');
    await expect(input).toHaveAccessibleName('Volume');
    await expect(input).toHaveAccessibleDescription('For this device');
    await expect(input).toHaveAttribute('aria-valuetext', '40%');
    await expect(valueText).toHaveText('40%');
  });

  test('draws the thumb and the fill where the value is', async ({ page }) => {
    for (const [id, at] of [
      ['volume', 0.4],
      ['steps', 0.5],
      ['small', 0.5],
      ['large', 0.5],
      ['rtl', 0.75],
    ] as const) {
      await expect.poll(() => thumbAt(page, id), { message: id }).toBeCloseTo(at, 1);
      const thumb = await box(page, `${id}__thumb`);
      const fill = await box(page, `${id}__fill`);
      const edge = id === 'rtl' ? fill.x : fill.x + fill.width;
      expect(Math.abs(edge - thumb.x - thumb.width / 2), id).toBeLessThan(1);
    }
  });

  test('dragging the thumb keeps it under the pointer', async ({ page }) => {
    for (const id of ['volume', 'rtl']) {
      const thumb = await box(page, `${id}__thumb`);
      const y = thumb.y + thumb.height / 2;
      const from = thumb.x + thumb.width / 2;
      const to = from + (id === 'rtl' ? -80 : 80);
      await page.mouse.move(from, y);
      await page.mouse.down();
      await page.mouse.move(to, y, { steps: 6 });
      await expect(page.getByTestId(id)).toHaveAttribute('data-dragging');
      await expect
        .poll(async () => {
          const now = await box(page, `${id}__thumb`);
          return Math.abs(now.x + now.width / 2 - to);
        })
        .toBeLessThan(6); // half a step, and the depth of the press
      await page.mouse.up();
      await expect(page.getByTestId(id)).not.toHaveAttribute('data-dragging');
    }
    expect(await value(page, 'volume')).toBeGreaterThan(60);
    expect(await value(page, 'rtl')).toBeGreaterThan(45);
  });

  test('a release outside the slider ends the drag', async ({ page }) => {
    const thumb = await box(page, 'volume__thumb');
    await page.mouse.move(thumb.x + 14, thumb.y + 14);
    await page.mouse.down();
    await page.mouse.move(thumb.x + 90, thumb.y + 14, { steps: 4 });
    await page.mouse.move(thumb.x + 90, thumb.y + 400, { steps: 4 });
    await page.mouse.up();
    await expect(page.getByTestId('volume')).not.toHaveAttribute('data-dragging');
  });

  test('a drag back to the start, released outside, ends too', async ({ page }) => {
    const thumb = await box(page, 'volume__thumb');
    const [x, y] = [thumb.x + 14, thumb.y + 14];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 60, y, { steps: 4 });
    await page.mouse.move(x, y, { steps: 4 });
    await page.mouse.move(x, y + 400, { steps: 4 });
    await page.mouse.up();
    expect(await value(page, 'volume')).toBe(40);
    await expect(page.getByTestId('volume')).not.toHaveAttribute('data-dragging');
  });

  test('a press that starts elsewhere is not a drag', async ({ page }) => {
    const field = await box(page, 'steps__field');
    await page.mouse.move(field.x + 40, field.y - 200);
    await page.mouse.down();
    await page.mouse.move(field.x + 60, field.y + field.height / 2, { steps: 4 });
    await expect(page.getByTestId('steps')).not.toHaveAttribute('data-dragging');
    await page.mouse.up();
  });

  test('fires input while moving and change at the end, on the host', async ({ page }) => {
    await page.getByTestId('steps').evaluate((el) => {
      const log: string[] = [];
      for (const type of ['input', 'change'])
        document.addEventListener(type, (event) => {
          if (event.target !== el) return;
          log.push(`${type} ${(el as HTMLElement & { value: number }).value}`);
          document.body.dataset['log'] = log.join(', ');
        });
    });
    await slider(page, 'steps').press('ArrowRight');
    await expect(page.locator('body')).toHaveAttribute('data-log', 'input 4, change 4');
  });

  test('arrow keys follow the reading direction', async ({ page }) => {
    await slider(page, 'rtl').press('ArrowLeft');
    expect(await value(page, 'rtl')).toBe(26);
    await slider(page, 'rtl').press('ArrowRight');
    await slider(page, 'rtl').press('ArrowRight');
    expect(await value(page, 'rtl')).toBe(24);
    await expect(slider(page, 'rtl').input).toHaveValue('24');
  });

  test('a reset brings the first value back', async ({ page }) => {
    await slider(page, 'tip').set(18);
    expect(await value(page, 'tip')).toBe(18);
    await page.getByTestId('reset').click();
    await expect.poll(() => value(page, 'tip')).toBe(10);
    await expect.poll(() => thumbAt(page, 'tip')).toBeCloseTo(0.5, 1);
  });

  test('a disabled slider does not move', async ({ page }) => {
    await expect(page.getByTestId('off__input')).toBeDisabled();
    const track = await box(page, 'off__field');
    await page.mouse.click(track.x + 20, track.y + track.height / 2);
    expect(await value(page, 'off')).toBe(60);
  });
});

test('bb-slider starts in its place, without a spring', async ({ page }) => {
  await setMotion(page, 'soft');
  await page.goto('/pages/slider.html');
  const seen = await page.evaluate(async () => {
    const slider = document.createElement('bb-slider');
    slider.setAttribute('value', '80');
    document.querySelector('main')!.prepend(slider);
    const places: number[] = [];
    for (let i = 0; i < 12; i++) {
      await new Promise(requestAnimationFrame);
      const rail = slider.shadowRoot!.querySelector('.rail')!;
      places.push(Math.round(rail.getBoundingClientRect().x));
    }
    return places;
  });
  expect(new Set(seen).size, seen.join(' ')).toBe(1);
});

test('bb-slider keeps up with a fast drag, with motion on', async ({ page }) => {
  await setMotion(page, 'soft');
  await page.goto('/pages/slider.html');
  await expect(page.getByTestId('volume')).toHaveAttribute('data-ready');
  const thumb = await box(page, 'volume__thumb');
  const [x, y] = [thumb.x + 14, thumb.y + 14];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 2, y);
  await page.mouse.move(x + 120, y);
  const at = await page.getByTestId('volume__thumb').evaluate(async (el) => {
    for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
    const rail = el.parentElement!.getBoundingClientRect();
    return rail.x + rail.width / 2;
  });
  await page.mouse.up();
  expect(Math.abs(at - x - 120)).toBeLessThan(4);
});

test('bb-slider stays on its track when it springs to an end', async ({ page }) => {
  await setMotion(page, 'mechanical');
  await page.goto('/pages/slider.html');
  await expect(page.getByTestId('volume')).toHaveAttribute('data-ready');
  const field = await box(page, 'volume__field');
  await page.getByTestId('volume__input').focus();
  await page.keyboard.press('End');
  const furthest = await page.getByTestId('volume__thumb').evaluate(async (thumb) => {
    let most = 0;
    for (const start = performance.now(); performance.now() - start < 700;) {
      most = Math.max(most, thumb.parentElement!.getBoundingClientRect().right);
      await new Promise(requestAnimationFrame);
    }
    return most;
  });
  expect(furthest).toBeCloseTo(field.x + field.width, 0);
});

test('bb-slider springs to a clicked place, past it and back', async ({ page }) => {
  await setMotion(page, 'mechanical');
  await page.goto('/pages/slider.html');
  await expect(page.getByTestId('volume')).toHaveAttribute('data-ready');
  const field = await box(page, 'volume__field');
  const samples = page.getByTestId('volume__thumb').evaluate(async (thumb) => {
    const rail = thumb.parentElement!;
    const seen: number[] = [];
    let still = 0;
    while (still < 30 && seen.length < 600) {
      const { x } = rail.getBoundingClientRect();
      still = seen.length > 0 && Math.abs(x - seen.at(-1)!) < 0.01 && x !== seen[0] ? still + 1 : 0;
      seen.push(x);
      await new Promise(requestAnimationFrame);
    }
    return seen;
  });
  await page.mouse.click(field.x + field.width * 0.8, field.y + field.height / 2);
  const seen = await samples;
  const end = seen.at(-1)!;
  expect(end).toBeGreaterThan(seen[0]! + 50);
  expect(new Set(seen.map(Math.round)).size).toBeGreaterThan(5);
  expect(Math.max(...seen)).toBeGreaterThan(end + 1);
});

test('stays inside when it becomes narrower, without sliding there', async ({ page }) => {
  await setMotion(page, 'soft');
  await page.goto('/pages/slider.html');
  const past = await page.getByTestId('volume').evaluate(async (host: HTMLElement) => {
    // After the next paint: what a person sees, not what is only computed.
    const painted = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 0)));
    const thumb = [...host.shadowRoot!.querySelectorAll('[part~="thumb"]')].at(-1)!;
    const input = [...host.shadowRoot!.querySelectorAll('input')].at(-1)!;
    input.value = '100';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    host.style.inlineSize = '700px';
    await new Promise((done) => setTimeout(done, 1500));
    const found: number[] = [];
    for (const width of [500, 300, 200]) {
      host.style.inlineSize = `${width}px`;
      await painted();
      found.push(thumb.getBoundingClientRect().right - host.getBoundingClientRect().right);
    }
    return Math.max(...found);
  });
  expect(past).toBeLessThan(6);
});
