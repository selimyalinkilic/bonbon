/**
 * Playwright helper for `bb-navbar`. Locates the host and its parts through the test contract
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

export interface NavbarHandle {
  /** The `bb-navbar` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly brand: LocatorLike;
  readonly toggle: LocatorLike;
  readonly links: LocatorLike;
  readonly end: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-navbar` whose host has `data-testid="<testId>"`. */
export function navbar(page: PageLike, testId: string): NavbarHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    brand: part('brand'),
    toggle: part('toggle'),
    links: part('links'),
    end: part('end'),
    state: () => host.getAttribute('data-state'),
  };
}
