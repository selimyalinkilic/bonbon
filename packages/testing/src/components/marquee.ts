/**
 * Playwright helper for `bb-marquee`. Locates the host and its parts through the test contract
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

export interface MarqueeHandle {
  /** The `bb-marquee` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly toggle: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-marquee` whose host has `data-testid="<testId>"`. */
export function marquee(page: PageLike, testId: string): MarqueeHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    toggle: part('toggle'),
    state: () => host.getAttribute('data-state'),
  };
}
