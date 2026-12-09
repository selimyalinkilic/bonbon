/**
 * Playwright helpers for `bb-select` and `bb-option`. Locates hosts and parts through the test
 * contract (`data-testid` on the host, `${testid}__${part}` inside), never CSS classes.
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
  keyboard: { press(key: string): Promise<void>; type(text: string): Promise<void> };
}

export type SelectState = 'open' | 'closed';

export interface SelectHandle {
  /** The `bb-select` host. */
  readonly host: LocatorLike;
  readonly trigger: LocatorLike;
  readonly value: LocatorLike;
  readonly chevron: LocatorLike;
  readonly listbox: LocatorLike;
  state(): Promise<SelectState | null>;
  isOpen(): Promise<boolean>;
  /** `data-value` of the host: the chosen value, or `null` when nothing is chosen. */
  chosen(): Promise<string | null>;
  /** Press a key while the trigger has focus. */
  press(key: string): Promise<void>;
  /** Type characters for typeahead. */
  type(text: string): Promise<void>;
  /** Open the list by clicking the trigger. */
  open(): Promise<void>;
}

export interface OptionHandle {
  /** The `bb-option` host. */
  readonly host: LocatorLike;
  readonly option: LocatorLike;
  readonly check: LocatorLike;
  isSelected(): Promise<boolean>;
  click(): Promise<void>;
}

/** Wrap the `bb-select` whose host has `data-testid="<testId>"`. */
export function select(page: PageLike, testId: string): SelectHandle {
  const host = page.getByTestId(testId);
  const trigger = page.getByTestId(`${testId}__trigger`);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    trigger,
    value: part('value'),
    chevron: part('chevron'),
    listbox: part('listbox'),
    state: async () => (await host.getAttribute('data-state')) as SelectState | null,
    isOpen: async () => (await host.getAttribute('data-state')) === 'open',
    chosen: () => host.getAttribute('data-value'),
    press: (key) => trigger.press(key),
    type: (text) => page.keyboard.type(text),
    open: () => trigger.click(),
  };
}

/** Wrap the `bb-option` whose host has `data-testid="<testId>"`. */
export function option(page: PageLike, testId: string): OptionHandle {
  const host = page.getByTestId(testId);
  return {
    host,
    option: page.getByTestId(`${testId}__option`),
    check: page.getByTestId(`${testId}__check`),
    isSelected: async () => (await host.getAttribute('data-state')) === 'selected',
    click: () => host.click(),
  };
}
