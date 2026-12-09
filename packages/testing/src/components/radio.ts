/**
 * Playwright helpers for `bb-radio-group` and `bb-radio`. Locates hosts and parts through the
 * test contract (`data-testid` on the host, `${testid}__${part}` inside), never CSS classes.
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

export type RadioState = 'checked' | 'unchecked';

export interface RadioHandle {
  /** The `bb-radio` host. */
  readonly host: LocatorLike;
  readonly control: LocatorLike;
  readonly dot: LocatorLike;
  readonly label: LocatorLike;
  state(): Promise<RadioState | null>;
  isChecked(): Promise<boolean>;
  select(): Promise<void>;
}

export interface RadioGroupHandle {
  /** The `bb-radio-group` host (it carries `role="radiogroup"`). */
  readonly host: LocatorLike;
  readonly label: LocatorLike;
  readonly items: LocatorLike;
  /** `data-value` of the host: the selected value, or `null` when none. */
  value(): Promise<string | null>;
  isDisabled(): Promise<boolean>;
  /** Focus the group's current tab stop and press an arrow, Home or End key. */
  press(key: 'ArrowRight' | 'ArrowLeft' | 'ArrowDown' | 'ArrowUp' | 'Home' | 'End'): Promise<void>;
}

/** Wrap the `bb-radio` whose host has `data-testid="<testId>"`. */
export function radio(page: PageLike, testId: string): RadioHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    control: part('control'),
    dot: part('dot'),
    label: part('label'),
    state: async () => (await host.getAttribute('data-state')) as RadioState | null,
    isChecked: async () => (await host.getAttribute('data-state')) === 'checked',
    select: () => host.click(),
  };
}

/** Wrap the `bb-radio-group` whose host has `data-testid="<testId>"`. */
export function radioGroup(page: PageLike, testId: string): RadioGroupHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    label: part('label'),
    items: part('items'),
    value: () => host.getAttribute('data-value'),
    isDisabled: async () => (await host.getAttribute('disabled')) !== null,
    press: (key) => host.press(key),
  };
}
