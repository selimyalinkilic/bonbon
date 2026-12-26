/**
 * Playwright helper for `bb-lightbox`. Locates the host and its parts through the test contract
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

export interface LightboxHandle {
  /** The `bb-lightbox` host, with the links. */
  readonly host: LocatorLike;
  readonly stage: LocatorLike;
  readonly picture: LocatorLike;
  readonly caption: LocatorLike;
  readonly previous: LocatorLike;
  readonly next: LocatorLike;
  readonly count: LocatorLike;
  readonly close: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-lightbox` whose host has `data-testid="<testId>"`. */
export function lightbox(page: PageLike, testId: string): LightboxHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    stage: part('stage'),
    picture: part('picture'),
    caption: part('caption'),
    previous: part('previous'),
    next: part('next'),
    count: part('count'),
    close: part('close'),
    state: () => host.getAttribute('data-state'),
  };
}
