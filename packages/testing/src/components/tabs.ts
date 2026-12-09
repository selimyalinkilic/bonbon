/**
 * Playwright helpers for `bb-tabs`, `bb-tab` and `bb-tab-panel`. Locates hosts and parts through
 * the test contract (`data-testid` on the host, `${testid}__${part}` inside), never CSS classes.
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

export type TabState = 'active' | 'inactive';

export interface TabHandle {
  /** The `bb-tab` (or `bb-tab-panel`) host. */
  readonly host: LocatorLike;
  /** The inner part: `__tab` for a tab, `__panel` for a panel. */
  readonly part: LocatorLike;
  state(): Promise<TabState | null>;
  isActive(): Promise<boolean>;
}

export interface TabsHandle {
  /** The `bb-tabs` host. */
  readonly host: LocatorLike;
  readonly tablist: LocatorLike;
  readonly indicator: LocatorLike;
  /** `data-value` of the host: the selected value, or `null` when none. */
  value(): Promise<string | null>;
  /** Press an arrow, Home, End, Enter or Space key. */
  press(
    key: 'ArrowRight' | 'ArrowLeft' | 'ArrowDown' | 'ArrowUp' | 'Home' | 'End' | 'Enter' | 'Space',
  ): Promise<void>;
}

function handle(page: PageLike, testId: string, partName: 'tab' | 'panel'): TabHandle {
  const host = page.getByTestId(testId);
  return {
    host,
    part: page.getByTestId(`${testId}__${partName}`),
    state: async () => (await host.getAttribute('data-state')) as TabState | null,
    isActive: async () => (await host.getAttribute('data-state')) === 'active',
  };
}

/** Wrap the `bb-tab` whose host has `data-testid="<testId>"`. */
export const tab = (page: PageLike, testId: string): TabHandle => handle(page, testId, 'tab');

/** Wrap the `bb-tab-panel` whose host has `data-testid="<testId>"`. */
export const tabPanel = (page: PageLike, testId: string): TabHandle =>
  handle(page, testId, 'panel');

/** Wrap the `bb-tabs` whose host has `data-testid="<testId>"`. */
export function tabs(page: PageLike, testId: string): TabsHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    tablist: part('tablist'),
    indicator: part('indicator'),
    value: () => host.getAttribute('data-value'),
    press: (key) => host.press(key),
  };
}
