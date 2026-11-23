/**
 * Playwright helper for `bb-icon`. Structural types only, so this file does not depend on the
 * Playwright package; any `Page` and `Locator` fit.
 */
export interface IconLocator {
  getAttribute(name: string): Promise<string | null>;
  evaluate<R>(fn: (el: HTMLElement) => R): Promise<R>;
  waitFor(options?: { timeout?: number }): Promise<void>;
}

export interface IconPage {
  getByTestId(id: string): IconLocator;
}

export type IconState = 'ready' | 'missing';

export interface IconHelper {
  /** Resolves when the icon reports `data-state` ready or missing (lazy and sprite modes). */
  state(): Promise<IconState | null>;
  isDecorative(): Promise<boolean>;
  /** Accessible name, or `null` when the icon is decorative. */
  accessibleName(): Promise<string | null>;
  /** True while any animation or transition is running on the inner SVG. */
  isAnimating(): Promise<boolean>;
}

/** Locate a `bb-icon` by the `data-testid` set on its host. */
export function icon(page: IconPage, testId: string): IconHelper {
  const host = page.getByTestId(testId);
  return {
    async state() {
      return (await host.getAttribute('data-state')) as IconState | null;
    },
    async isDecorative() {
      return (await host.getAttribute('aria-hidden')) === 'true';
    },
    async accessibleName() {
      return (await host.getAttribute('role')) === 'img' ? host.getAttribute('aria-label') : null;
    },
    isAnimating() {
      return host.evaluate((el) => {
        const svg = el.shadowRoot?.querySelector('svg');
        return svg ? svg.getAnimations({ subtree: true }).length > 0 : false;
      });
    },
  };
}
