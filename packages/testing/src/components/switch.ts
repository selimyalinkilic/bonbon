/**
 * Playwright helper for `bb-switch`. Locates the host and its parts through the test contract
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

export type SwitchState = 'on' | 'off';

export interface SwitchHandle {
  /** The `bb-switch` host (it carries `role="switch"`). */
  readonly host: LocatorLike;
  readonly track: LocatorLike;
  readonly thumb: LocatorLike;
  readonly label: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<SwitchState | null>;
  isOn(): Promise<boolean>;
  isDisabled(): Promise<boolean>;
  toggle(): Promise<void>;
  /** Press Space on the focused switch. */
  toggleWithKeyboard(): Promise<void>;
}

/** Wrap the `bb-switch` whose host has `data-testid="<testId>"`. */
export function switchControl(page: PageLike, testId: string): SwitchHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    track: part('track'),
    thumb: part('thumb'),
    label: part('label'),
    state: async () => (await host.getAttribute('data-state')) as SwitchState | null,
    isOn: async () => (await host.getAttribute('data-state')) === 'on',
    isDisabled: async () => (await host.getAttribute('disabled')) !== null,
    toggle: () => host.click(),
    toggleWithKeyboard: async () => {
      await host.focus();
      await host.press('Space');
    },
  };
}
