/**
 * Playwright helper for `bb-skeleton`. Locates the host and its parts through the test contract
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

export interface SkeletonHandle {
  /** The `bb-skeleton` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-skeleton` whose host has `data-testid="<testId>"`. */
export function skeleton(page: PageLike, testId: string): SkeletonHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    state: () => host.getAttribute('data-state'),
  };
}
