/**
 * Playwright helper for `bb-carousel`. Locates the host and its parts through the test contract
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

export interface CarouselHandle {
  /** The `bb-carousel` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly track: LocatorLike;
  readonly controls: LocatorLike;
  readonly previous: LocatorLike;
  readonly next: LocatorLike;
  readonly dots: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-carousel` whose host has `data-testid="<testId>"`. */
export function carousel(page: PageLike, testId: string): CarouselHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    track: part('track'),
    controls: part('controls'),
    previous: part('previous'),
    next: part('next'),
    dots: part('dots'),
    state: () => host.getAttribute('data-state'),
  };
}
