/** E2E tests for bb-cropper on the playground fixture page `/pages/cropper.html`. */
import { test, type Page } from '@playwright/test';

import { cropper, expect, setMotion } from '../../packages/testing/src/main.js';

interface Crop {
  x: number;
  y: number;
  width: number;
  height: number;
  turn: number;
  flip: boolean;
}
type Cropper = HTMLElement & {
  crop: Partial<Crop> | undefined;
  load(file: Blob): void;
  toCanvas(options?: object): HTMLCanvasElement | null;
  toBlob(options?: object): Promise<Blob | null>;
};

const cropOf = (page: Page, id: string) =>
  cropper(page, id).host.evaluate((el) => (el as Cropper).crop as Crop);
/** The colors in the four corners of the result, as the first letters of their names. */
const colors = (page: Page, id: string) =>
  cropper(page, id).host.evaluate((el) => {
    const canvas = (el as Cropper).toCanvas()!;
    const { width, height } = canvas;
    const names: Record<string, string> = {
      '255,0,0': 'r',
      '0,255,0': 'g',
      '0,0,255': 'b',
      '255,255,0': 'y',
    };
    const at = (x: number, y: number) =>
      names[[...canvas.getContext('2d')!.getImageData(x, y, 1, 1).data.slice(0, 3)].join()] ?? '?';
    return at(3, 3) + at(width - 4, 3) + ' ' + at(3, height - 4) + at(width - 4, height - 4);
  });
/** Firefox and WebKit give the place of the mouse in whole pixels, which can be one off in the file. */
const near = (value: number): number =>
  ({
    $$typeof: Symbol.for('jest.asymmetricMatcher'),
    asymmetricMatch: (other: number) => Math.abs(other - value) <= 1,
    toString: () => `near ${value}`,
  }) as unknown as number;
const drag = async (page: Page, from: [number, number], by: [number, number]) => {
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(from[0] + by[0] / 2, from[1] + by[1] / 2, { steps: 3 });
  await page.mouse.move(from[0] + by[0], from[1] + by[1], { steps: 3 });
  await page.mouse.up();
};

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/cropper.html');
  await expect(cropper(page, 'free').frame).toBeVisible();
  await expect(cropper(page, 'face').frame).toBeVisible();
});

test('the frame is moved and pulled, and says so once', async ({ page }) => {
  const { host, frame, picture } = cropper(page, 'free');
  expect(await cropOf(page, 'free')).toEqual({
    x: 40,
    y: 20,
    width: 320,
    height: 160,
    turn: 0,
    flip: false,
  });
  await host.evaluate((el) =>
    el.addEventListener('bb-crop', () => {
      el.dataset['times'] = String(Number(el.dataset['times'] ?? 0) + 1);
    }),
  );
  const by = (await picture.boundingBox())!.width / 400;
  let box = (await frame.boundingBox())!;
  await drag(page, [box.x + box.width / 2, box.y + box.height / 2], [20 * by, -100 * by]);
  expect(await cropOf(page, 'free')).toMatchObject({
    x: near(60),
    y: 0,
    width: 320,
    height: 160,
  });
  await expect(host).toHaveAttribute('data-times', '1');
  box = (await frame.boundingBox())!;
  await drag(page, [box.x + box.width, box.y + box.height], [-100 * by, -60 * by]);
  expect(await cropOf(page, 'free')).toMatchObject({
    x: near(60),
    y: 0,
    width: near(220),
    height: near(100),
  });
  // The frame on the screen is where the numbers say.
  const seen = (await frame.boundingBox())!;
  const whole = (await picture.boundingBox())!;
  const now = await cropOf(page, 'free');
  // The numbers are whole pixels of the file, the frame can stand half of one beside them.
  expect(Math.abs(seen.x - whole.x - now.x * by)).toBeLessThan(by / 2 + 0.5);
  expect(Math.abs(seen.width - now.width * by)).toBeLessThan(by + 0.5);
});

test('a click beside the frame brings it there', async ({ page }) => {
  const { host, picture } = cropper(page, 'free');
  await host.evaluate((el) => ((el as Cropper).crop = { x: 0, y: 0, width: 100, height: 100 }));
  const whole = (await picture.boundingBox())!;
  await page.mouse.click(whole.x + whole.width * 0.75, whole.y + whole.height * 0.5);
  expect(await cropOf(page, 'free')).toMatchObject({
    x: near(250),
    y: near(50),
    width: 100,
    height: 100,
  });
});

test('turning and flipping do to the file what they do on the screen', async ({ page }) => {
  const { rotate, flip, reset, picture } = cropper(page, 'free');
  expect(await colors(page, 'free')).toBe('rg by');
  await rotate.click();
  expect(await colors(page, 'free')).toBe('br yg');
  expect(await cropOf(page, 'free')).toMatchObject({ x: 20, y: 40, width: 160, height: 320 });
  const box = (await picture.boundingBox())!;
  expect(box.height / box.width).toBeCloseTo(2, 1);
  await flip.click();
  expect(await colors(page, 'free')).toBe('rb gy');
  await rotate.click();
  expect(await colors(page, 'free')).toBe('gr yb');
  // What is seen has to be the same: a pixel of the picture at the top left.
  const shot = (await picture.screenshot()).toString('base64');
  const seen = await page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const to = canvas.getContext('2d')!;
    to.drawImage(image, 0, 0);
    return [...to.getImageData(image.width * 0.3, image.height * 0.3, 1, 1).data.slice(0, 3)];
  }, shot);
  expect(seen).toEqual([0, 255, 0]);
  await reset.click();
  expect(await colors(page, 'free')).toBe('rg by');
});

test('keys move the frame and change its size', async ({ page }) => {
  const { host } = cropper(page, 'free');
  await host.getByRole('slider', { name: 'Horizontal position' }).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  expect(await cropOf(page, 'free')).toMatchObject({ x: 44, y: 22 });
  await expect(host.getByRole('slider', { name: 'Vertical position' })).toBeFocused();
  await page.keyboard.press('Home');
  expect(await cropOf(page, 'free')).toMatchObject({ x: 44, y: 0 });
  await page.keyboard.press('Tab');
  await expect(host.getByRole('slider', { name: 'Width' })).toBeFocused();
  await page.keyboard.press('Shift+ArrowLeft');
  await page.keyboard.press('ArrowUp');
  expect(await cropOf(page, 'free')).toMatchObject({ x: 44, y: 0, width: 280, height: 158 });
});

test('a fixed frame stands still while the picture moves and grows', async ({ page }) => {
  const { host, stage, frame, picture, zoom } = cropper(page, 'face');
  const place = async () => {
    const [a, b] = [(await stage.boundingBox())!, (await frame.boundingBox())!];
    return [b.x - a.x, b.y - a.y, b.width, b.height].map(Math.round);
  };
  const still = await place();
  expect(await cropOf(page, 'face')).toMatchObject({ x: 100, y: 0, width: 200, height: 200 });
  const before = (await frame.boundingBox())!;
  const by = before.width / 200;
  await drag(page, [before.x + 90, before.y + 90], [50 * by, 0]);
  expect(await cropOf(page, 'face')).toMatchObject({ x: 50, y: 0, width: 200 });
  await zoom.getByRole('slider').focus();
  await page.keyboard.press('End');
  await expect.poll(async () => (await cropOf(page, 'face')).width).toBe(40);
  expect((await picture.boundingBox())!.width).toBeCloseTo(400 * by * 5, 0);
  expect(await place()).toEqual(still);
  await expect(host).toHaveAttribute('data-state', 'idle');
});

test('gives a file of the size that is asked for, and takes one', async ({ page }) => {
  const { host } = cropper(page, 'face');
  const file = await host.evaluate(async (el) => {
    const blob = (await (el as Cropper).toBlob({ type: 'image/jpeg', width: 64 }))!;
    const image = await createImageBitmap(blob);
    (el as Cropper).load(blob);
    return [blob.type, image.width, image.height];
  });
  expect(file).toEqual(['image/jpeg', 64, 64]);
  await expect.poll(async () => (await cropOf(page, 'face'))?.width).toBe(64);
});

test('follows a new address and tells when a picture is missing', async ({ page }) => {
  const { host, error } = cropper(page, 'gone');
  await expect(error).toHaveText('The picture could not be loaded.');
  await expect(host).toHaveAttribute('data-state', 'invalid');
  const src = await page.getByTestId('free').locator('> img').getAttribute('src');
  await host.locator('> img').evaluate((el, to) => ((el as HTMLImageElement).src = to), src!);
  await expect(cropper(page, 'gone').frame).toBeVisible();
  await expect(error).toBeHidden();
});
