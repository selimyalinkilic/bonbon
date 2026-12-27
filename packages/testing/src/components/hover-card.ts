/**
 * Playwright helper for `bb-hover-card`. Locates the host and its parts through the test contract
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

export interface HoverCardHandle {
  /** The `bb-hover-card` host. */
  readonly host: LocatorLike;
  readonly anchor: LocatorLike;
  readonly popover: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-hover-card` whose host has `data-testid="<testId>"`. */
export function hoverCard(page: PageLike, testId: string): HoverCardHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    anchor: part('anchor'),
    popover: part('popover'),
    state: () => host.getAttribute('data-state'),
  };
}
