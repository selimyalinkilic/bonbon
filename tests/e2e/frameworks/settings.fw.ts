/**
 * One spec for every framework example (T-31). All five examples (Next, Nuxt, SvelteKit, Angular,
 * Solid) render the same settings page with the same `data-testid`s, so the same user steps must
 * give the same result: the form elements are wired to the framework's state, the dialog and the
 * toast work, and the cookie theme survives a reload.
 *
 * Locate by role, text and `data-testid`; the CSS selectors pierce the open shadow roots.
 */
import { expect, type Page, test } from '@playwright/test';

/** Open the page and wait until the elements are upgraded and the framework has hydrated. */
async function open(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() =>
    ['bb-button', 'bb-input', 'bb-select', 'bb-switch', 'bb-dialog'].every(
      (tag) => customElements.get(tag) && document.querySelector(tag)?.shadowRoot,
    ),
  );
  await page.waitForLoadState('networkidle');
}

const property = <T>(page: Page, selector: string, name: string): Promise<T> =>
  page.evaluate(
    ([s, n]) => (document.querySelector(s as string) as never)[n as string],
    [selector, name],
  );

test('the page upgrades without console errors or warnings', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e}`));
  await open(page);
  expect(problems).toEqual([]);
});

test('typing in the input reaches the framework state (toast names the typed value)', async ({
  page,
}) => {
  await open(page);
  const input = page.locator('bb-input input');
  await expect(input).toHaveValue('Deniz');
  await input.fill('Ayşe');
  await page.getByTestId('save').click();
  await expect(page.getByTestId('saved-toast')).toContainText('Saved settings for Ayşe');
  await expect(page.locator('bb-badge')).toContainText('1 saved');
});

test('picking an option in the select sets its value', async ({ page }) => {
  await open(page);
  await expect.poll(() => property<string>(page, 'bb-select', 'value')).toBe('en');
  await page.getByRole('combobox').click();
  await page.locator('bb-option[value="tr"]').click();
  await expect.poll(() => property<string>(page, 'bb-select', 'value')).toBe('tr');
});

test('the switch and the checkbox toggle on the other tab', async ({ page }) => {
  await open(page);
  await page.locator('bb-tab[value="notifications"]').click();
  await expect(page.locator('bb-tab-panel[value="notifications"]')).toBeVisible();

  await expect.poll(() => property<boolean>(page, 'bb-switch', 'checked')).toBe(true);
  await page.locator('bb-switch').click();
  await expect.poll(() => property<boolean>(page, 'bb-switch', 'checked')).toBe(false);

  await expect.poll(() => property<boolean>(page, 'bb-checkbox', 'checked')).toBe(false);
  await page.locator('bb-checkbox').click();
  await expect.poll(() => property<boolean>(page, 'bb-checkbox', 'checked')).toBe(true);
});

test('the dialog opens, Cancel and Escape close it, Delete closes it and shows a toast', async ({
  page,
}) => {
  await open(page);
  const dialog = page.getByTestId('confirm');

  await page.getByTestId('delete').click();
  await expect(dialog).toHaveAttribute('open', '');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).not.toHaveAttribute('open', '');

  await page.getByTestId('delete').click();
  await expect(dialog).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toHaveAttribute('open', '');

  await page.getByTestId('delete').click();
  await page.getByTestId('confirm-delete').click();
  await expect(dialog).not.toHaveAttribute('open', '');
  await expect(page.getByTestId('deleted-toast')).toContainText('Account deleted');
});

test('the theme toggle writes the cookie and the server renders it after a reload', async ({
  page,
  context,
}) => {
  await open(page);
  await page.locator('bb-theme-toggle').getByRole('button').click();
  await expect
    .poll(async () => (await context.cookies()).find((c) => c.name === 'bb-theme')?.value)
    .toBeTruthy();
  const theme = (await context.cookies()).find((c) => c.name === 'bb-theme')!.value;
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

  const response = await page.request.get('/', { headers: { cookie: `bb-theme=${theme}` } });
  expect(await response.text()).toMatch(new RegExp(`<html[^>]*data-theme="${theme}"`));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
});
