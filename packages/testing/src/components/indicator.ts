/**
 * Playwright helper for `bb-indicator`. Locates the host and its parts through the test contract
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

export interface IndicatorHandle {
  /** The `bb-indicator` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly badge: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-indicator` whose host has `data-testid="<testId>"`. */
export function indicator(page: PageLike, testId: string): IndicatorHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    badge: part('badge'),
    state: () => host.getAttribute('data-state'),
  };
}
