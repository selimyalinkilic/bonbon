import { expect, type Locator, type Page } from '@playwright/test';

import { waitForMotionIdle } from './motion.js';
import type { BbCloseMethod, BbStateValue } from './types.js';

/**
 * Generic handle for one component instance, found by its `data-testid`. Component helper files
 * (`src/components/<name>.ts`) extend it with component-specific verbs and narrower state types.
 */
export class BbHandle<State extends string = BbStateValue> {
  readonly page: Page;
  readonly testid: string;

  constructor(page: Page, testid: string) {
    this.page = page;
    this.testid = testid;
  }

  /** The host element. */
  get locator(): Locator {
    return this.page.getByTestId(this.testid);
  }

  /** An internal part: `${testid}__${part}`. */
  part(name: string): Locator {
    return this.page.getByTestId(`${this.testid}__${name}`);
  }

  /** True when `data-state="open"` or, for native elements, the `open` attribute is present. */
  async isOpen(): Promise<boolean> {
    return this.locator.evaluate(
      (el) => el.getAttribute('data-state') === 'open' || el.hasAttribute('open'),
    );
  }

  /** Activate the component: clicks the host, or the `<summary>` of a native `<details>`. */
  async toggle(): Promise<this> {
    const host = this.locator;
    const target =
      (await host.evaluate((el) => el.tagName)) === 'DETAILS'
        ? host.locator('summary').first()
        : host;
    await target.click();
    await waitForMotionIdle(host);
    return this;
  }

  /** Open if closed; no-op when already open. */
  async open(): Promise<this> {
    if (!(await this.isOpen())) await this.toggle();
    await waitForMotionIdle(this.locator);
    return this;
  }

  /** Close if open, by clicking the trigger or with Escape; no-op when already closed. */
  async close(method: BbCloseMethod = 'click'): Promise<this> {
    if (await this.isOpen()) {
      if (method === 'escape') await this.page.keyboard.press('Escape');
      else await this.toggle();
    }
    await waitForMotionIdle(this.locator);
    return this;
  }

  /** Open, then pick the option with this accessible name (or visible text as fallback). */
  async choose(label: string): Promise<this> {
    await this.open();
    const byRole = this.page.getByRole('option', { name: label, exact: true });
    const option =
      (await byRole.count()) > 0
        ? byRole.first()
        : this.locator.getByText(label, { exact: true }).first();
    await option.click();
    await waitForMotionIdle(this.locator);
    return this;
  }

  async expectState(state: State, options?: { timeout?: number }): Promise<this> {
    await expect(this.locator).toHaveAttribute('data-state', state, options);
    return this;
  }

  async expectVisible(options?: { timeout?: number }): Promise<this> {
    await expect(this.locator).toBeVisible(options);
    return this;
  }

  async expectHidden(options?: { timeout?: number }): Promise<this> {
    await expect(this.locator).toBeHidden(options);
    return this;
  }
}
