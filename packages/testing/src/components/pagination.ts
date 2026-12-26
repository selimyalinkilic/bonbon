/**
 * Playwright helper for `bb-pagination`. Locates the host and its parts through the test contract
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

export interface PaginationHandle {
  /** The `bb-pagination` host. */
  readonly host: LocatorLike;
  readonly list: LocatorLike;
  readonly previous: LocatorLike;
  readonly next: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-pagination` whose host has `data-testid="<testId>"`. */
export function pagination(page: PageLike, testId: string): PaginationHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    list: part('list'),
    previous: part('previous'),
    next: part('next'),
    state: () => host.getAttribute('data-state'),
  };
}
