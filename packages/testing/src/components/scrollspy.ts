/**
 * Playwright helper for `bb-scrollspy`. Locates the host and its parts through the test contract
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

export interface ScrollspyHandle {
  /** The `bb-scrollspy` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly bar: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-scrollspy` whose host has `data-testid="<testId>"`. */
export function scrollspy(page: PageLike, testId: string): ScrollspyHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    bar: part('bar'),
    state: () => host.getAttribute('data-state'),
  };
}
