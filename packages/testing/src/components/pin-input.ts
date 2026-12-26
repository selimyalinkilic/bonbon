/**
 * Playwright helper for `bb-pin-input`. Locates the host and its parts through the test contract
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

export interface PinInputHandle {
  /** The `bb-pin-input` host. */
  readonly host: LocatorLike;
  readonly control: LocatorLike;
  readonly input: LocatorLike;
  readonly error: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-pin-input` whose host has `data-testid="<testId>"`. */
export function pinInput(page: PageLike, testId: string): PinInputHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    control: part('control'),
    input: part('input'),
    error: part('error'),
    state: () => host.getAttribute('data-state'),
  };
}
