/**
 * Playwright helper for `bb-button`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  focus(): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
  isVisible(): Promise<boolean>;
  locator(selector: string): LocatorLike;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export type ButtonState = 'idle' | 'loading';

export interface ButtonHandle {
  /** The `bb-button` host. */
  readonly host: LocatorLike;
  /** The native button or link inside the shadow root. */
  readonly base: LocatorLike;
  readonly label: LocatorLike;
  readonly spinner: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<ButtonState | null>;
  /** `data-pressed` of a toggle button: `on`, `off`, or `null` for a plain button. */
  toggleState(): Promise<'on' | 'off' | null>;
  isLoading(): Promise<boolean>;
  isDisabled(): Promise<boolean>;
  click(): Promise<void>;
}

/** Wrap the `bb-button` whose host has `data-testid="<testId>"`. */
export function button(page: PageLike, testId: string): ButtonHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    label: part('label'),
    spinner: part('spinner'),
    state: async () => (await host.getAttribute('data-state')) as ButtonState | null,
    toggleState: async () => (await host.getAttribute('data-pressed')) as 'on' | 'off' | null,
    isLoading: async () => (await host.getAttribute('data-state')) === 'loading',
    isDisabled: async () => (await host.getAttribute('disabled')) !== null,
    click: () => host.click(),
  };
}
