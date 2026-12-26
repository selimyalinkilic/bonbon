/**
 * Playwright helper for `bb-stat`. Locates the host and its parts through the test contract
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

export interface StatHandle {
  /** The `bb-stat` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly label: LocatorLike;
  readonly value: LocatorLike;
  readonly change: LocatorLike;
  readonly note: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-stat` whose host has `data-testid="<testId>"`. */
export function stat(page: PageLike, testId: string): StatHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    label: part('label'),
    value: part('value'),
    change: part('change'),
    note: part('note'),
    state: () => host.getAttribute('data-state'),
  };
}
