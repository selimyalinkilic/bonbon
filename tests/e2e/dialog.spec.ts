/**
 * E2E tests for bb-dialog on the playground fixture page `/pages/dialog.html`.
 *
 * Locate only by `data-testid`. No fixed waits: assertions and `expect.poll` retry. Dialogs are
 * opened with `show()` after focusing their opener, so the tests do not depend on native
 * `commandfor`; the commandfor test is skipped where the browser lacks it.
 */
import { test, type Page } from '@playwright/test';

import { expect, setMotion, waitForMotionIdle } from '../../packages/testing/src/main.js';

/**
 * `data-testid` of the element that has focus, looking through open shadow roots. Returns
 * `outside` when no element inside the page has focus (focus left the document).
 */
function focusedTestId(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    let el: Element | null = document.activeElement;
    if (!el || el === document.body) return 'outside';
    while (el.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    return el.getAttribute('data-testid') ?? el.localName;
  });
}

/** Focus the opener and open the dialog with its public `show()`. */
async function openDialog(page: Page, testId: string): Promise<void> {
  await page.getByTestId(`open-${testId}`).focus();
  await page.evaluate((id) => {
    (document.querySelector(`[data-testid="${id}"]`) as HTMLElement & { show(): void }).show();
  }, testId);
  await expect(page.getByTestId(testId)).toHaveBbState('open');
}

test.describe('bb-dialog', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/dialog.html');
  });

  test.describe('focus', () => {
    test('focus moves into the dialog and Tab cycles through its controls', async ({ page }) => {
      await openDialog(page, 'plain');
      await expect.poll(() => focusedTestId(page)).toBe('plain__close');

      const order: (string | null)[] = [];
      for (let i = 0; i < 4; i += 1) {
        await page.keyboard.press('Tab');
        order.push(await focusedTestId(page));
      }
      // The native modal trap keeps focus inside the dialog; past the last control Chromium may
      // hand focus to the browser UI ("outside") but never to the page behind the dialog.
      expect(order.slice(0, 3)).toEqual(['plain-inner', 'plain-cancel', 'plain-confirm']);
      expect(['plain__close', 'outside']).toContain(order[3]);
    });

    test('Shift+Tab from the first control wraps to the last one', async ({ page }) => {
      await openDialog(page, 'plain');
      await expect.poll(() => focusedTestId(page)).toBe('plain__close');
      // Wraps to the last control. On the way browsers may stop at the browser UI ("outside") and,
      // in Firefox and WebKit, at the native dialog itself; never at the page behind.
      const stops: (string | null)[] = [];
      while (stops.at(-1) !== 'plain-confirm' && stops.length < 3) {
        await page.keyboard.press('Shift+Tab');
        stops.push(await focusedTestId(page));
      }
      expect(stops.at(-1)).toBe('plain-confirm');
      for (const stop of stops.slice(0, -1)) expect(['plain__dialog', 'outside']).toContain(stop);
    });

    test('focus returns to the opener after the dialog closes with Escape', async ({ page }) => {
      await openDialog(page, 'plain');
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('plain')).toHaveBbState('closed');
      await expect.poll(() => focusedTestId(page)).toBe('open-plain');
    });
  });

  test.describe('close requests', () => {
    test('Escape, close button, backdrop and api each report their reason', async ({ page }) => {
      const log = page.getByTestId('close-log');
      const guarded = page.getByTestId('guarded');

      await openDialog(page, 'guarded');
      await page.keyboard.press('Escape');
      await expect(log).toHaveText('escape');
      await expect(guarded).toHaveBbState('closed');

      await openDialog(page, 'guarded');
      await page.getByTestId('guarded__close').click();
      await expect(log).toHaveText('close-button');
      await expect(guarded).toHaveBbState('closed');

      await openDialog(page, 'guarded');
      await page.getByTestId('guarded__backdrop').click({ position: { x: 2, y: 2 } });
      await expect(log).toHaveText('backdrop');
      await expect(guarded).toHaveBbState('closed');

      await openDialog(page, 'guarded');
      await page.evaluate(() =>
        (
          document.querySelector('[data-testid="guarded"]') as HTMLElement & { close(): boolean }
        ).close(),
      );
      await expect(log).toHaveText('api');
      await expect(guarded).toHaveBbState('closed');
      await expect(log).toHaveAttribute('data-count', '4');
    });

    test('a cancelled request keeps the dialog open until the request is allowed', async ({
      page,
    }) => {
      const log = page.getByTestId('close-log');
      const guarded = page.getByTestId('guarded');

      await page.getByTestId('block-close').check();
      await openDialog(page, 'guarded');
      await page.keyboard.press('Escape');
      await expect(log).toHaveAttribute('data-count', '1');
      await expect(guarded).toHaveBbState('open');

      await page.keyboard.press('Escape');
      await expect(log).toHaveAttribute('data-count', '2');
      await expect(guarded).toHaveBbState('open');

      // The page is inert while the modal is open, so the checkbox is cleared from script.
      await page.evaluate(() => {
        (document.querySelector('[data-testid="block-close"]') as HTMLInputElement).checked = false;
      });
      await page.keyboard.press('Escape');
      await expect(log).toHaveAttribute('data-count', '3');
      await expect(guarded).toHaveBbState('closed');
    });

    test('a non-dismissible dialog has no close button and ignores Escape and the backdrop', async ({
      page,
    }) => {
      const sticky = page.getByTestId('sticky');
      await openDialog(page, 'sticky');
      await expect(page.getByTestId('sticky__close')).toHaveCount(0);
      await page.keyboard.press('Escape');
      await page.getByTestId('sticky__backdrop').click({ position: { x: 2, y: 2 } });
      await expect(sticky).toHaveBbState('open');
    });
  });

  test.describe('exit order', () => {
    test('bb-after-close is sent only after the exit animation has finished', async ({ page }) => {
      await setMotion(page, 'mechanical');
      const exit = page.getByTestId('exit');
      const events = async (): Promise<{ name: string; running: number }[]> =>
        JSON.parse((await page.getByTestId('exit-log').getAttribute('data-events')) ?? '[]');

      await openDialog(page, 'exit');
      await page.getByTestId('exit-close').click();
      await expect.poll(async () => (await events()).length).toBe(2);
      await waitForMotionIdle(exit);

      const sequence = await events();
      expect(sequence.map((e) => e.name)).toEqual(['bb-close', 'bb-after-close']);
      expect(sequence[1]?.running).toBe(0);
    });
  });

  test.describe('modal and modeless', () => {
    test('a non-modal dialog leaves the page interactive', async ({ page }) => {
      await openDialog(page, 'modeless');
      const isModal = await page.evaluate(() =>
        (document.querySelector('[data-testid="modeless"]') as HTMLElement).shadowRoot
          ?.querySelector('dialog')
          ?.matches(':modal'),
      );
      expect(isModal).toBe(false);
      await page.getByTestId('page-action').focus();
      await expect(page.getByTestId('page-action')).toBeFocused();
    });
  });

  test.describe('commandfor and command', () => {
    test('a button with commandfor and command=show-modal opens the dialog and command=close closes it', async ({
      page,
    }) => {
      // Skip only when the browser never dispatches `command` to a custom element; a dispatched
      // command that does not open the dialog is a real failure.
      const dispatched = await page.evaluate(() => {
        const probe = document.createElement('bb-dialog');
        let received = false;
        probe.addEventListener('command', () => {
          received = true;
        });
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('command', 'show-modal');
        button.append('probe');
        document.body.append(probe, button);
        probe.id = 'command-probe';
        button.setAttribute('commandfor', 'command-probe');
        button.click();
        probe.remove();
        button.remove();
        return received;
      });
      test.skip(!dispatched, 'this browser does not dispatch command events to custom elements');

      await page.getByTestId('open-plain').click();
      await expect(page.getByTestId('plain')).toHaveBbState('open');
      await page.getByTestId('plain-cancel').click();
      await expect(page.getByTestId('plain')).toHaveBbState('closed');
    });
  });
});
