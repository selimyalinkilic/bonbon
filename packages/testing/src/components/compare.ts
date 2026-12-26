/**
 * Playwright helper for `bb-compare`. Locates the host and its parts through the test contract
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

export interface CompareHandle {
  /** The `bb-compare` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly input: LocatorLike;
  readonly divider: LocatorLike;
  readonly handle: LocatorLike;
  readonly before: LocatorLike;
  readonly after: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-compare` whose host has `data-testid="<testId>"`. */
export function compare(page: PageLike, testId: string): CompareHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    input: part('input'),
    divider: part('divider'),
    handle: part('handle'),
    before: part('before'),
    after: part('after'),
    state: () => host.getAttribute('data-state'),
  };
}
