/**
 * Playwright helper for `bb-sidebar`. Locates the host and its parts through the test contract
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

export interface SidebarHandle {
  /** The `bb-sidebar` host. */
  readonly host: LocatorLike;
  readonly nav: LocatorLike;
  readonly toggle: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-sidebar` whose host has `data-testid="<testId>"`. */
export function sidebar(page: PageLike, testId: string): SidebarHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    nav: part('nav'),
    toggle: part('toggle'),
    state: () => host.getAttribute('data-state'),
  };
}
