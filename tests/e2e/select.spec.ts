/**
 * E2E tests for bb-select and bb-option on the fixture page `/pages/select.html`.
 *
 * - Locate only by `data-testid` and the `select()` / `option()` helpers.
 * - The APG select-only combobox keys are checked per key; disabled options are skipped.
 * - Disabled controls get `dispatchEvent('click')` so the click reaches the component unfiltered.
 * - No fixed waits: assertions retry, and the list is awaited through its `data-state`.
 */
import { test } from '@playwright/test';

import { expect, option, select, setMotion } from '../../packages/testing/src/main.js';

test.describe('bb-select', () => {
  test.beforeEach(async ({ page }) => {
    await setMotion(page, 'reduced');
    await page.goto('/pages/select.html');
  });

  test.describe('keyboard (APG select-only combobox)', () => {
    test('ArrowDown on the closed trigger opens the list on the first enabled option', async ({
      page,
    }) => {
      const city = select(page, 'sel-city');
      await page.getByTestId('sel-city__trigger').focus();
      await city.press('ArrowDown');
      await expect(city.host).toHaveBbState('open');
      await expect(option(page, 'opt-ankara').host).toHaveAttribute('data-active', '');
    });

    test('ArrowDown skips the disabled option and Enter chooses the active one', async ({
      page,
    }) => {
      const city = select(page, 'sel-city');
      await page.getByTestId('sel-city__trigger').focus();
      await city.press('ArrowDown');
      await expect(city.host).toHaveBbState('open');
      await city.press('ArrowDown');
      await city.press('ArrowDown');
      await city.press('ArrowDown');
      await expect(option(page, 'opt-edirne').host).toHaveAttribute('data-active', '');
      await city.press('Enter');
      await expect(city.host).toHaveBbState('closed');
      await expect(city.host).toHaveAttribute('data-value', 'edirne');
    });

    test('ArrowUp from the first option stays on it and does not wrap', async ({ page }) => {
      const city = select(page, 'sel-city');
      await page.getByTestId('sel-city__trigger').focus();
      await city.press('ArrowDown');
      await expect(city.host).toHaveBbState('open');
      await city.press('ArrowUp');
      await expect(option(page, 'opt-ankara').host).toHaveAttribute('data-active', '');
      await expect(option(page, 'opt-edirne').host).not.toHaveAttribute('data-active', '');
    });

    test('Home and End jump to the first and last enabled option', async ({ page }) => {
      const city = select(page, 'sel-city');
      await page.getByTestId('sel-city__trigger').focus();
      await city.press('Home');
      await expect(city.host).toHaveBbState('open');
      await expect(option(page, 'opt-ankara').host).toHaveAttribute('data-active', '');
      await city.press('End');
      await expect(option(page, 'opt-edirne').host).toHaveAttribute('data-active', '');
    });

    test('Space chooses the active option', async ({ page }) => {
      const city = select(page, 'sel-city');
      await page.getByTestId('sel-city__trigger').focus();
      await city.press('ArrowDown');
      await expect(city.host).toHaveBbState('open');
      await city.press('Space');
      await expect(city.host).toHaveAttribute('data-value', 'ankara');
    });

    test('Escape closes the list, keeps the value and returns focus to the trigger', async ({
      page,
    }) => {
      const city = select(page, 'sel-city');
      await page.getByTestId('sel-city__trigger').focus();
      await city.press('ArrowDown');
      await expect(city.host).toHaveBbState('open');
      await city.press('Escape');
      await expect(city.host).toHaveBbState('closed');
      await expect(city.host).not.toHaveAttribute('data-value', /.+/);
      await expect(page.getByTestId('sel-city__trigger')).toBeFocused();
    });
  });

  test.describe('typeahead', () => {
    test('typing a letter on the closed trigger chooses the first matching option', async ({
      page,
    }) => {
      const city = select(page, 'sel-city');
      await page.getByTestId('sel-city__trigger').focus();
      await city.type('d');
      await expect(city.host).toHaveAttribute('data-value', 'denizli');
    });

    test('typeahead skips a disabled option', async ({ page }) => {
      const city = select(page, 'sel-city');
      await page.getByTestId('sel-city__trigger').focus();
      await city.type('m');
      await expect(city.host).not.toHaveAttribute('data-value', /.+/);
    });

    test('typing while open moves the active option', async ({ page }) => {
      const city = select(page, 'sel-city');
      await page.getByTestId('sel-city__trigger').focus();
      await city.press('ArrowDown');
      await expect(city.host).toHaveBbState('open');
      await city.type('e');
      await expect(option(page, 'opt-edirne').host).toHaveAttribute('data-active', '');
    });
  });

  test.describe('options and events', () => {
    test('a click on an option chooses it and closes the list', async ({ page }) => {
      const city = select(page, 'sel-city');
      await city.open();
      await expect(city.host).toHaveBbState('open');
      await option(page, 'opt-bursa').click();
      await expect(city.host).toHaveAttribute('data-value', 'bursa');
      await expect(city.host).toHaveBbState('closed');
      await expect(option(page, 'opt-bursa').host).toHaveAttribute('aria-selected', 'true');
    });

    test('a disabled option cannot be chosen', async ({ page }) => {
      const city = select(page, 'sel-city');
      await city.open();
      await option(page, 'opt-mugla').host.dispatchEvent('click');
      await expect(city.host).not.toHaveAttribute('data-value', /.+/);
    });

    test('choosing a value fires input and change once each', async ({ page }) => {
      await page.getByTestId('sel-city').evaluate((el) => {
        const log: string[] = [];
        Object.assign(window, { selectLog: log });
        el.addEventListener('input', () => log.push('input'));
        el.addEventListener('change', () => log.push('change'));
      });
      await select(page, 'sel-city').open();
      await option(page, 'opt-ankara').click();
      const log = await page.evaluate(
        () => (window as unknown as { selectLog: string[] }).selectLog,
      );
      expect(log).toEqual(['input', 'change']);
    });

    test('choosing the same option again fires no change', async ({ page }) => {
      await select(page, 'sel-city').open();
      await option(page, 'opt-ankara').click();
      await page.getByTestId('sel-city').evaluate((el) => {
        const log: string[] = [];
        Object.assign(window, { selectLog: log });
        el.addEventListener('change', () => log.push('change'));
      });
      await select(page, 'sel-city').open();
      await option(page, 'opt-ankara').click();
      const log = await page.evaluate(
        () => (window as unknown as { selectLog: string[] }).selectLog,
      );
      expect(log).toEqual([]);
    });
  });

  test.describe('form', () => {
    test('the submitted data holds the chosen value of each select', async ({ page }) => {
      await select(page, 'sel-city').open();
      await option(page, 'opt-bursa').click();
      await page.getByTestId('sel-submit').click();
      await expect(page.getByTestId('sel-result')).toHaveText(/"city":"bursa"/);
      await expect(page.getByTestId('sel-result')).toHaveText(/"course":"physics"/);
    });

    test('a required select blocks submit until a value is chosen', async ({ page }) => {
      await page.getByTestId('sel-submit').click();
      await expect(page.getByTestId('sel-result')).toBeEmpty();
    });

    test('form reset restores the initial values', async ({ page }) => {
      await select(page, 'sel-city').open();
      await option(page, 'opt-denizli').click();
      await select(page, 'sel-preset').open();
      await option(page, 'course-chemistry').click();
      await page.getByTestId('sel-reset').click();
      await expect(select(page, 'sel-city').host).not.toHaveAttribute('data-value', /.+/);
      await expect(select(page, 'sel-preset').host).toHaveAttribute('data-value', 'physics');
    });
  });

  test.describe('disabled', () => {
    test('a disabled select does not open', async ({ page }) => {
      const disabled = select(page, 'sel-disabled');
      await page.getByTestId('sel-disabled__trigger').dispatchEvent('click');
      await expect(disabled.host).toHaveBbState('closed');
    });

    test('the trigger is dimmed but the label keeps the full text colour', async ({ page }) => {
      const colours = await page.getByTestId('sel-disabled__trigger').evaluate((trigger) => {
        const label = (trigger.getRootNode() as ShadowRoot).getElementById('label');
        return {
          opacity: getComputedStyle(trigger).opacity,
          label: label ? getComputedStyle(label).color : '',
        };
      });
      const enabled = await page.getByTestId('sel-enabled__trigger').evaluate((trigger) => {
        const label = (trigger.getRootNode() as ShadowRoot).getElementById('label');
        return label ? getComputedStyle(label).color : '';
      });
      expect(Number(colours.opacity)).toBeLessThan(1);
      expect(colours.label).toBe(enabled);
    });
  });

  test.describe('placement', () => {
    test('a default select opens below its trigger', async ({ page }) => {
      const city = select(page, 'sel-city');
      await city.open();
      await expect(city.host).toHaveBbState('open');
      await expect(city.host).toHaveAttribute('data-side', 'bottom');
    });

    test('a top-start select opens above its trigger', async ({ page }) => {
      const top = select(page, 'sel-top');
      await top.open();
      await expect(top.host).toHaveBbState('open');
      await expect(top.host).toHaveAttribute('data-side', 'top');
    });
  });
});

test('the closed field shows the icon of the chosen option', async ({ page }) => {
  await page.goto('/pages/select.html');
  await page.evaluate(() => {
    const el = document.createElement('bb-select');
    el.dataset['testid'] = 'icons';
    el.setAttribute('label', 'Drink');
    el.innerHTML =
      '<bb-option value="tea"><i slot="start" id="t">T</i>Tea</bb-option><bb-option value="milk"><i slot="start">M</i>Milk</bb-option><bb-option value="none">None</bb-option>';
    document.querySelector('main')!.append(el);
  });
  const icon = page.getByTestId('icons__icon');
  await expect(icon).toHaveCount(0);
  const choose = async (name: string) => {
    await page.getByTestId('icons__trigger').click();
    await page.getByTestId('icons').getByRole('option', { name }).click();
  };
  await choose('Tea');
  await expect(icon).toHaveText('T');
  await expect(page.locator('#t')).toHaveCount(1);
  await choose('Milk');
  await expect(icon).toHaveText('M');
  await choose('None');
  await expect(icon).toHaveCount(0);
});
