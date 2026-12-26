/**
 * Playwright helper for `bb-table`. Locates the host and its parts through the test contract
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

export interface TableHandle {
  /** The `bb-table` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly table: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-table` whose host has `data-testid="<testId>"`. */
export function table(page: PageLike, testId: string): TableHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    table: part('table'),
    state: () => host.getAttribute('data-state'),
  };
}
