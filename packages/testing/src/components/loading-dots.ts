/**
 * Playwright helper for `bb-loading-dots`. Locates the host and its three dots through the test
 * contract (`data-testid` on the host, `${testid}__dot-1..3` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface DotsLocatorLike {
  getAttribute(name: string): Promise<string | null>;
  isVisible(): Promise<boolean>;
}
interface DotsPageLike {
  getByTestId(testId: string): DotsLocatorLike;
}

export interface LoadingDotsHandle {
  /** The `bb-loading-dots` host. */
  readonly host: DotsLocatorLike;
  /** The three dots, in order. */
  readonly dots: readonly [DotsLocatorLike, DotsLocatorLike, DotsLocatorLike];
  /** One dot by position (1, 2 or 3). */
  dot(index: 1 | 2 | 3): DotsLocatorLike;
  /** True while the off-screen pause is active. */
  isOffscreen(): Promise<boolean>;
}

/** Wrap the `bb-loading-dots` whose host has `data-testid="<testId>"`. */
export function loadingDots(page: DotsPageLike, testId: string): LoadingDotsHandle {
  const host = page.getByTestId(testId);
  const dot = (index: 1 | 2 | 3): DotsLocatorLike => page.getByTestId(`${testId}__dot-${index}`);
  return {
    host,
    dots: [dot(1), dot(2), dot(3)],
    dot,
    isOffscreen: async () => (await host.getAttribute('data-offscreen')) !== null,
  };
}
