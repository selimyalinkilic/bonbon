/**
 * Playwright helper for `bb-chip`. Locates the host and its parts through the test contract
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

export interface ChipHandle {
  /** The `bb-chip` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly remove: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-chip` whose host has `data-testid="<testId>"`. */
export function chip(page: PageLike, testId: string): ChipHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    remove: part('remove'),
    state: () => host.getAttribute('data-state'),
  };
}
