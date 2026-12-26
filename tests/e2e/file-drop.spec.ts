/** E2E tests for bb-file-drop on the playground fixture page `/pages/file-drop.html`. */
import { test, type Page } from '@playwright/test';

import { expect, fileDrop, setMotion } from '../../packages/testing/src/main.js';

const text = (name: string, size = 5) => ({
  name,
  mimeType: 'text/plain',
  buffer: Buffer.alloc(size, 'x'),
});

/** Drag events with a file, on whatever lies in the middle of the area, as a real drag does. */
const drag = (page: Page, id: string, type: string, name = 'dropped.txt') =>
  page.getByTestId(`${id}__field`).evaluate(
    (field, [kind, fileName]) => {
      const box = field.getBoundingClientRect();
      const root = field.getRootNode() as ShadowRoot;
      const target = root.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)!;
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(new File(['x'], fileName!));
      const event = new DragEvent(kind!, {
        dataTransfer,
        bubbles: true,
        cancelable: true,
        composed: true,
      });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    },
    [type, name],
  );

test.describe('bb-file-drop', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/file-drop.html');
  });

  test('is named by its label and prompt', async ({ page }) => {
    const { input } = fileDrop(page, 'papers');
    await expect(input).toHaveAccessibleName('Papers Drop files here or choose them');
    await expect(input).toHaveAccessibleDescription('Text files, up to 1 kB each');
    await expect(fileDrop(page, 'photo').input).toHaveAccessibleName('Photo Drop your best photo');
  });

  test('a click anywhere on the area opens the picker, again for a removed file', async ({
    page,
  }) => {
    const papers = fileDrop(page, 'papers');
    for (let i = 0; i < 2; i++) {
      const picker = page.waitForEvent('filechooser');
      await page.getByTestId('papers__field').click({ position: { x: 12, y: 12 } });
      await (await picker).setFiles([text('a.txt')]);
      await expect(papers.file(0)).toContainText('a.txt');
      await expect(papers.file(0)).toContainText('5 byte');
      await papers.remove(0);
      await expect(papers.list).toHaveCount(0);
    }
  });

  test('a file over the area marks it, and dropping adds it', async ({ page }) => {
    const papers = fileDrop(page, 'papers');
    expect(await drag(page, 'papers', 'dragenter')).toBe(true);
    await expect(papers.host).toHaveAttribute('data-dragging');
    await expect(page.getByTestId('papers__prompt')).toHaveText('Let go to add');
    await drag(page, 'papers', 'dragleave');
    await expect(papers.host).not.toHaveAttribute('data-dragging');
    await drag(page, 'papers', 'dragover');
    await drag(page, 'papers', 'drop');
    await expect(papers.host).not.toHaveAttribute('data-dragging');
    await expect(papers.file(0)).toContainText('dropped.txt');
    await expect(page.getByTestId('papers').getByRole('status')).toHaveText('Files: 1');
  });

  test('refuses with a reason, until the next files', async ({ page }) => {
    const papers = fileDrop(page, 'papers');
    await drag(page, 'papers', 'drop', 'song.mp3');
    await expect(papers.error).toContainText('song.mp3: this type of file is not accepted');
    await expect(papers.host).toHaveBbState('invalid');
    await page.getByTestId('papers__input').setInputFiles([text('large.txt', 1001)]);
    await expect(papers.error).toContainText('large.txt is too large (at most 1 kB)');
    await page.getByTestId('papers__input').setInputFiles([text('good.txt')]);
    await expect(papers.host).toHaveBbState('valid');
    await expect(papers.file(0)).toContainText('good.txt');
  });

  test('blocks the submit while empty and required, then sends the files', async ({ page }) => {
    const papers = fileDrop(page, 'papers');
    await page.getByTestId('form').evaluate((form) =>
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const files = new FormData(form as HTMLFormElement).getAll('papers') as File[];
        document.body.dataset['sent'] = files.map((f) => f.name).join();
      }),
    );
    await page.getByTestId('send').click();
    await expect(papers.error).toContainText('Please add a file');
    await page.getByTestId('papers__input').setInputFiles([text('a.txt'), text('b.txt')]);
    await expect(papers.host).toHaveBbState('valid');
    await page.getByTestId('send').click();
    await expect(page.locator('body')).toHaveAttribute('data-sent', 'a.txt,b.txt');
  });

  test('a disabled area takes nothing and does not let the browser open the file', async ({
    page,
  }) => {
    expect(await drag(page, 'off', 'dragover')).toBe(true);
    expect(await drag(page, 'off', 'drop')).toBe(true);
    await expect(fileDrop(page, 'off').host).not.toHaveAttribute('data-dragging');
    await expect(fileDrop(page, 'off').list).toHaveCount(0);
  });

  test('dragged text is left alone', async ({ page }) => {
    const prevented = await page.getByTestId('papers__field').evaluate((field) => {
      const dataTransfer = new DataTransfer();
      dataTransfer.setData('text/plain', 'hello');
      const event = new DragEvent('dragover', { dataTransfer, bubbles: true, cancelable: true });
      field.dispatchEvent(event);
      return event.defaultPrevented;
    });
    expect(prevented).toBe(false);
  });
});
