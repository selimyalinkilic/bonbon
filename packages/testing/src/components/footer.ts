/**
 * Playwright helper for `bb-footer`. Locates the host and its parts through the test contract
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

export interface FooterHandle {
  /** The `bb-footer` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly brand: LocatorLike;
  readonly groups: LocatorLike;
  readonly legal: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-footer` whose host has `data-testid="<testId>"`. */
export function footer(page: PageLike, testId: string): FooterHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    brand: part('brand'),
    groups: part('groups'),
    legal: part('legal'),
    state: () => host.getAttribute('data-state'),
  };
}
