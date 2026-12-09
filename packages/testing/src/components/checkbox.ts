/**
 * Playwright helper for `bb-checkbox`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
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

export type CheckboxState = 'checked' | 'unchecked' | 'indeterminate';

export interface CheckboxHandle {
  /** The `bb-checkbox` host (it carries `role="checkbox"`). */
  readonly host: LocatorLike;
  readonly box: LocatorLike;
  readonly mark: LocatorLike;
  readonly label: LocatorLike;
  readonly description: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<CheckboxState | null>;
  isChecked(): Promise<boolean>;
  isIndeterminate(): Promise<boolean>;
  isDisabled(): Promise<boolean>;
  toggle(): Promise<void>;
  /** Press Space on the focused checkbox. */
  toggleWithKeyboard(): Promise<void>;
}

/** Wrap the `bb-checkbox` whose host has `data-testid="<testId>"`. */
export function checkbox(page: PageLike, testId: string): CheckboxHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    box: part('box'),
    mark: part('mark'),
    label: part('label'),
    description: part('description'),
    state: async () => (await host.getAttribute('data-state')) as CheckboxState | null,
    isChecked: async () => (await host.getAttribute('data-state')) === 'checked',
    isIndeterminate: async () => (await host.getAttribute('data-state')) === 'indeterminate',
    isDisabled: async () => (await host.getAttribute('disabled')) !== null,
    toggle: () => host.click(),
    toggleWithKeyboard: async () => {
      await host.focus();
      await host.press('Space');
    },
  };
}
