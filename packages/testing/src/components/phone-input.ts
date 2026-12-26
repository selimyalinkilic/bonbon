/**
 * Playwright helper for `bb-phone-input`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  fill(value: string): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export interface PhoneInputHandle {
  /** The `bb-phone-input` host. */
  readonly host: LocatorLike;
  readonly input: LocatorLike;
  readonly country: LocatorLike;
  readonly search: LocatorLike;
  readonly listbox: LocatorLike;
  readonly error: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-phone-input` whose host has `data-testid="<testId>"`. */
export function phoneInput(page: PageLike, testId: string): PhoneInputHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    input: part('input'),
    country: part('country'),
    search: part('search'),
    listbox: part('listbox'),
    error: part('error'),
    state: () => host.getAttribute('data-state'),
  };
}
