import type { Locator, Page } from '@playwright/test';

import { result, type Result } from './result.ts';

export interface KeyRow {
  key: string;
  /** Key to press instead in right-to-left documents (arrows flip). */
  rtlKey?: string;
  /** Prose from `<name>.a11y.ts`; a mention of `click` is verified, other rows are listed as skipped. */
  expect: string;
}

export interface A11yContract {
  keys?: readonly KeyRow[];
  keyboard?: readonly KeyRow[];
}

export interface KeyboardMapResult extends Result {
  /** Rows whose expectation is prose the helper cannot verify generically. */
  skipped: string[];
}

/** Press every key of the contract on the focused target and verify the checkable expectations. */
export async function keyboardMap(
  page: Page,
  target: Locator,
  contract: A11yContract,
  options: { rtl?: boolean } = {},
): Promise<KeyboardMapResult> {
  const failures: string[] = [];
  const skipped: string[] = [];
  const rows = contract.keys ?? contract.keyboard ?? [];
  for (const row of rows) {
    const key = options.rtl && row.rtlKey ? row.rtlKey : row.key;
    if (!/\bclick\b/.test(row.expect)) {
      skipped.push(`${key}: ${row.expect}`);
      continue;
    }
    const handle = await target.elementHandle();
    if (!handle) return { ...result(['target not found']), skipped };
    await handle.evaluate((el) => {
      const host = el as HTMLElement & { __bbClicks?: number };
      host.__bbClicks = 0;
      host.addEventListener('click', () => (host.__bbClicks = (host.__bbClicks ?? 0) + 1));
      host.focus();
    });
    await page.keyboard.press(key);
    const clicks = await handle.evaluate(
      (el) => (el as unknown as { __bbClicks?: number }).__bbClicks ?? 0,
    );
    if (clicks < 1) failures.push(`${key} did not activate the element (${row.expect})`);
  }
  return { ...result(failures), skipped };
}
