/** E2E tests for bb-annotate on the playground fixture page `/pages/annotate.html`. */
import { test, type Page } from '@playwright/test';

import { annotate, expect, setMotion } from '../../packages/testing/src/main.js';

interface Mark {
  type: string;
  points: [number, number][];
  color: string;
  size: number;
  text?: string;
}
type Annotate = HTMLElement & {
  marks: Mark[];
  load(file: Blob): void;
  toCanvas(options?: object): HTMLCanvasElement | null;
  toBlob(options?: object): Promise<Blob | null>;
};

const marksOf = (page: Page) => annotate(page, 'all').host.evaluate((el) => (el as Annotate).marks);
const setMarks = (page: Page, marks: object[], id = 'all') =>
  annotate(page, id).host.evaluate((el, to) => {
    (el as Annotate).marks = to as Mark[];
  }, marks);
/** Colors of the file at some places. */
const pixels = (page: Page, at: [number, number][]) =>
  annotate(page, 'all').host.evaluate((el, places) => {
    const to = (el as Annotate).toCanvas()!.getContext('2d')!;
    return places.map(([x, y]) => [...to.getImageData(x, y, 1, 1).data.slice(0, 3)].join());
  }, at);
const tool = (page: Page, name: string) =>
  annotate(page, 'all').host.getByRole('radio', { name, exact: true }).check();
/** The place on the page of a point of the picture. */
const place = async (page: Page, [x, y]: [number, number]): Promise<[number, number]> => {
  const box = (await annotate(page, 'all').drawing.boundingBox())!;
  return [box.x + (x / 400) * box.width, box.y + (y / 200) * box.height];
};
const drag = async (page: Page, from: [number, number], to: [number, number]) => {
  await page.mouse.move(...(await place(page, from)));
  await page.mouse.down();
  await page.mouse.move(...(await place(page, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2])), {
    steps: 3,
  });
  await page.mouse.move(...(await place(page, to)), { steps: 3 });
  await page.mouse.up();
};
const close = (marks: Mark[], index: number, points: [number, number][]) =>
  points.forEach(([x, y], at) => {
    // Browsers give the place of the mouse in whole pixels.
    expect(Math.abs(marks[index]!.points[at]![0] - x)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(marks[index]!.points[at]![1] - y)).toBeLessThanOrEqual(1.5);
  });

test.beforeEach(async ({ page }) => {
  await setMotion(page, 'reduced');
  await page.goto('/pages/annotate.html');
  await expect(annotate(page, 'all').drawing).toBeVisible();
});

test('each tool draws its mark, and the file has them', async ({ page }) => {
  const { host } = annotate(page, 'all');
  await host.evaluate((el) =>
    el.addEventListener('bb-annotate', () => {
      el.dataset['times'] = String(Number(el.dataset['times'] ?? 0) + 1);
    }),
  );
  await drag(page, [20, 20], [100, 60]);
  await tool(page, 'Box');
  await drag(page, [180, 80], [120, 20]);
  await tool(page, 'Circle');
  await drag(page, [220, 20], [280, 80]);
  await tool(page, 'Pen');
  await drag(page, [300, 20], [380, 80]);
  await tool(page, 'Number');
  await page.mouse.click(...(await place(page, [50, 150])));
  await page.mouse.click(...(await place(page, [100, 150])));
  const marks = await marksOf(page);
  expect(marks.map((mark) => mark.type)).toEqual([
    'arrow',
    'box',
    'circle',
    'draw',
    'number',
    'number',
  ]);
  close(marks, 0, [
    [20, 20],
    [100, 60],
  ]);
  // The corners are sorted, from wherever it was drawn.
  close(marks, 1, [
    [120, 20],
    [180, 80],
  ]);
  expect(marks[3]!.points.length).toBeGreaterThan(3);
  await expect(host).toHaveAttribute('data-times', '6');
  await expect(host.getByRole('button', { name: 'Number, 6 of 6' })).toBeAttached();
  await expect(annotate(page, 'all').drawing.locator('text')).toHaveText(['1', '2']);
  // On the line of the box and inside it.
  expect(
    await pixels(page, [
      [120, 50],
      [150, 50],
    ]),
  ).toEqual(['214,40,57', '255,0,0']);
});

test('a click with a tool that needs two points draws nothing', async ({ page }) => {
  await page.mouse.click(...(await place(page, [50, 50])));
  expect(await marksOf(page)).toEqual([]);
});

test('a mark is moved, pulled, colored and deleted, and all of it can be taken back', async ({
  page,
}) => {
  const { host, undo, redo, remove } = annotate(page, 'all');
  await tool(page, 'Hide');
  await drag(page, [100, 50], [200, 100]);
  // It is chosen at once, so the next move is of it.
  await drag(page, [150, 75], [170, 95]);
  close(await marksOf(page), 0, [
    [120, 70],
    [220, 120],
  ]);
  await drag(page, [220, 120], [260, 160]);
  close(await marksOf(page), 0, [
    [120, 70],
    [260, 160],
  ]);
  await host.getByRole('radio', { name: 'Blue' }).check();
  expect((await marksOf(page))[0]!.color).toBe('blue');
  await remove.click();
  expect(await marksOf(page)).toEqual([]);
  await expect(remove).toHaveAttribute('aria-disabled', 'true');
  for (let step = 0; step < 5; step++) await undo.click();
  expect(await marksOf(page)).toEqual([]);
  await expect(undo).toHaveAttribute('aria-disabled', 'true');
  await redo.click();
  close(await marksOf(page), 0, [
    [100, 50],
    [200, 100],
  ]);
});

test('a text is written where one clicks, changed and emptied', async ({ page }) => {
  const { text, host } = annotate(page, 'all');
  await tool(page, 'Text');
  await page.mouse.click(...(await place(page, [60, 60])));
  await expect(text).toBeFocused();
  await page.keyboard.type('Wrong total');
  await page.keyboard.press('Enter');
  await expect(text).toHaveCount(0);
  expect(await marksOf(page)).toMatchObject([{ type: 'text', text: 'Wrong total' }]);
  await tool(page, 'Select');
  await page.mouse.dblclick(...(await place(page, [75, 66])));
  await expect(text).toHaveValue('Wrong total');
  await text.fill('Right <b>');
  // A click on the picture closes the field and does nothing else.
  await page.mouse.click(...(await place(page, [300, 150])));
  expect(await marksOf(page)).toMatchObject([{ text: 'Right <b>' }]);
  // With the tool for texts a click on one is enough.
  await tool(page, 'Text');
  await page.mouse.click(...(await place(page, [75, 66])));
  await expect(text).toHaveValue('Right <b>');
  await page.keyboard.press('Escape');
  expect(await marksOf(page)).toHaveLength(1);
  await host.getByRole('button', { name: 'Text: Right <b>, 1 of 1' }).focus();
  await page.keyboard.press('Enter');
  await text.fill('');
  await page.keyboard.press('Enter');
  expect(await marksOf(page)).toEqual([]);
});

test('the keyboard adds, moves, pulls and deletes', async ({ page }) => {
  const { host, add } = annotate(page, 'all');
  await tool(page, 'Box');
  await add.focus();
  await expect(add).toHaveText('Add to the middle: Box');
  await page.keyboard.press('Enter');
  const mark = host.getByRole('button', { name: 'Box, 1 of 1' });
  await expect(mark).toBeFocused();
  const [before] = await marksOf(page);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Shift+ArrowDown');
  const [after] = await marksOf(page);
  const [[a, b], [c, d]] = before!.points as [[number, number], [number, number]];
  expect(after!.points).toEqual([
    [a + 5, b],
    [c + 5, d + 5],
  ]);
  await expect(mark).toBeFocused();
  await page.keyboard.press('ControlOrMeta+z');
  expect((await marksOf(page))[0]!.points[1]).toEqual([c + 5, d]);
  await mark.focus();
  await page.keyboard.press('Delete');
  expect(await marksOf(page)).toEqual([]);
  await expect(host.getByRole('radio', { name: 'Box' })).toBeFocused();
});

test('a hidden part is not in the file, whatever was there', async ({ page }) => {
  const cover = async (path: string) => {
    await annotate(page, 'all').host.evaluate((el, d) => {
      (el as Annotate).load(
        new Blob(
          [
            `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><path fill="#fff" d="M0 0h400v200H0z"/><path d="${d}"/></svg>`,
          ],
          { type: 'image/svg+xml' },
        ),
      );
    }, path);
    await expect(annotate(page, 'all').host).toHaveAttribute('data-state', 'idle');
    await setMarks(page, [
      {
        type: 'hide',
        points: [
          [80, 40],
          [240, 120],
        ],
      },
    ]);
    return annotate(page, 'all').host.evaluate((el) => {
      const to = (el as Annotate).toCanvas()!.getContext('2d')!;
      return [...to.getImageData(82, 42, 156, 76).data].join();
    });
  };
  // Two pictures with the same ink in each quarter, in another place.
  const one = await cover('M90 50h20v20h-20zM170 50h20v20h-20zM90 90h20v20h-20zM170 90h20v20h-20z');
  const other = await cover(
    'M130 55h20v20h-20zM210 55h20v20h-20zM130 95h20v20h-20zM210 95h20v20h-20z',
  );
  expect(new Set(one.split(',')).size).toBeGreaterThan(5);
  expect(one).toBe(other);
});

test('stored marks are shown, also when one may only look', async ({ page }) => {
  const { host, drawing, tools } = annotate(page, 'shown');
  await setMarks(page, [{ type: 'number', points: [[50, 50]] }, { type: 'nonsense' }], 'shown');
  await expect(drawing.locator('text')).toHaveText('1');
  await expect(tools).toHaveCount(0);
  await expect(host.getByRole('listitem')).toHaveText('Number, 1 of 1');
  await expect(host.getByRole('button')).toHaveCount(0);
});

test('the file has the size that is asked for, and a missing picture says so', async ({ page }) => {
  const size = await annotate(page, 'all').host.evaluate(async (el) => {
    const file = await (el as Annotate).toBlob({ width: 200, type: 'image/jpeg' });
    const { width, height } = await createImageBitmap(file!);
    return [file!.type, width, height];
  });
  expect(size).toEqual(['image/jpeg', 200, 100]);
  const gone = annotate(page, 'gone');
  await expect(gone.error).toHaveText('The picture could not be loaded.');
  await expect(gone.host.getByRole('radiogroup', { name: 'Tool' }).getByRole('radio')).toHaveCount(
    3,
  );
});
