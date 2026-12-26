/**
 * Playwright helper for `bb-alert`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export interface AlertHandle {
  /** The `bb-alert` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly heading: LocatorLike;
  readonly close: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-alert` whose host has `data-testid="<testId>"`. */
export function alert(page: PageLike, testId: string): AlertHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    heading: part('heading'),
    close: part('close'),
    state: () => host.getAttribute('data-state'),
  };
}
