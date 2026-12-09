/**
 * Playwright helper for `bb-theme-toggle`. Locates the host and its parts through the test
 * contract (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  focus(): Promise<void>;
  press(key: string): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeToggleHandle {
  /** The `bb-theme-toggle` host. */
  readonly host: LocatorLike;
  /** The native button inside the shadow root. */
  readonly button: LocatorLike;
  readonly icon: LocatorLike;
  /** `data-state` of the host: the current mode. */
  mode(): Promise<ThemeMode | null>;
  click(): Promise<void>;
  /** Press Enter on the focused button. */
  toggleWithKeyboard(): Promise<void>;
}

/** Wrap the `bb-theme-toggle` whose host has `data-testid="<testId>"`. */
export function themeToggle(page: PageLike, testId: string): ThemeToggleHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    button: part('button'),
    icon: part('icon'),
    mode: async () => (await host.getAttribute('data-state')) as ThemeMode | null,
    click: () => part('button').click(),
    toggleWithKeyboard: async () => {
      await part('button').focus();
      await part('button').press('Enter');
    },
  };
}
