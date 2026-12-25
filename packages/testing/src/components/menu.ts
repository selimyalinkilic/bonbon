/**
 * Playwright helpers for `bb-menu` and `bb-menu-item`. Locates hosts and parts through the test
 * contract (`data-testid` on the host, `${testid}__${part}` inside), never CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
  keyboard: { press(key: string): Promise<void>; type(text: string): Promise<void> };
}

export type MenuState = 'open' | 'closed';
export type MenuItemState = 'idle' | 'checked' | 'unchecked';

export interface MenuHandle {
  /** The `bb-menu` host. */
  readonly host: LocatorLike;
  /** The wrapper around the trigger. */
  readonly anchor: LocatorLike;
  readonly menu: LocatorLike;
  state(): Promise<MenuState | null>;
  isOpen(): Promise<boolean>;
  /** Click the trigger. */
  toggle(): Promise<void>;
  /** Press a key where the focus is: on the trigger or in the menu. */
  press(key: string): Promise<void>;
  /** Type characters for typeahead. */
  type(text: string): Promise<void>;
}

export interface MenuItemHandle {
  /** The `bb-menu-item` host. */
  readonly host: LocatorLike;
  readonly item: LocatorLike;
  readonly check: LocatorLike;
  state(): Promise<MenuItemState | null>;
  isChecked(): Promise<boolean>;
  click(): Promise<void>;
}

/** Wrap the `bb-menu` whose host has `data-testid="<testId>"`. */
export function menu(page: PageLike, testId: string): MenuHandle {
  const host = page.getByTestId(testId);
  const anchor = page.getByTestId(`${testId}__anchor`);
  return {
    host,
    anchor,
    menu: page.getByTestId(`${testId}__menu`),
    state: async () => (await host.getAttribute('data-state')) as MenuState | null,
    isOpen: async () => (await host.getAttribute('data-state')) === 'open',
    toggle: () => anchor.click(),
    press: (key) => page.keyboard.press(key),
    type: (text) => page.keyboard.type(text),
  };
}

/** Wrap the `bb-menu-item` whose host has `data-testid="<testId>"`. */
export function menuItem(page: PageLike, testId: string): MenuItemHandle {
  const host = page.getByTestId(testId);
  const item = page.getByTestId(`${testId}__item`);
  return {
    host,
    item,
    check: page.getByTestId(`${testId}__check`),
    state: async () => (await host.getAttribute('data-state')) as MenuItemState | null,
    isChecked: async () => (await host.getAttribute('data-state')) === 'checked',
    click: () => item.click(),
  };
}
