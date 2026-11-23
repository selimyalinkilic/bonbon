import { expect as baseExpect, type Locator } from '@playwright/test';

import type { BbStateValue } from './types.js';

/** Playwright `expect` extended with `toHaveBbState(state)` (retries like built-in matchers). */
export const expect = baseExpect.extend({
  async toHaveBbState(
    locator: Locator,
    state: BbStateValue | (string & {}),
    options?: { timeout?: number },
  ) {
    const name = 'toHaveBbState';
    let pass = true;
    let message = '';
    try {
      // With `.not`, retry until the state differs instead of waiting out the full timeout.
      if (this.isNot) await baseExpect(locator).not.toHaveAttribute('data-state', state, options);
      else await baseExpect(locator).toHaveAttribute('data-state', state, options);
      pass = !this.isNot;
    } catch (error) {
      pass = this.isNot;
      message = error instanceof Error ? error.message : String(error);
    }
    if (this.isNot) {
      return {
        name,
        pass,
        message: () => `${name}: expected data-state not to be "${state}" on ${locator.toString()}`,
      };
    }
    return { name, pass, message: () => message || `${name}: data-state is "${state}"` };
  },
});
