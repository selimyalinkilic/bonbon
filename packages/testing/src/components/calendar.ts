/**
 * Playwright helper for `bb-calendar`. Locates the host and its parts through the test contract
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

export interface CalendarHandle {
  /** The `bb-calendar` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly title: LocatorLike;
  readonly previous: LocatorLike;
  readonly next: LocatorLike;
  readonly grid: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-calendar` whose host has `data-testid="<testId>"`. */
export function calendar(page: PageLike, testId: string): CalendarHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    title: part('title'),
    previous: part('previous'),
    next: part('next'),
    grid: part('grid'),
    state: () => host.getAttribute('data-state'),
  };
}
