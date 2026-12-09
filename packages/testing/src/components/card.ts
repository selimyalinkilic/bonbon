/**
 * Playwright helper for `bb-card`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
  isVisible(): Promise<boolean>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export interface CardHandle {
  /** The `bb-card` host. */
  readonly host: LocatorLike;
  /** The inner `article`. */
  readonly base: LocatorLike;
  readonly media: LocatorLike;
  readonly header: LocatorLike;
  readonly body: LocatorLike;
  readonly footer: LocatorLike;
  isInteractive(): Promise<boolean>;
  /** Activate the primary link (clicks the card). */
  click(): Promise<void>;
}

/** Wrap the `bb-card` whose host has `data-testid="<testId>"`. */
export function card(page: PageLike, testId: string): CardHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    media: part('media'),
    header: part('header'),
    body: part('body'),
    footer: part('footer'),
    // `href` is reflected even when empty (every card renders `href=""`), so only a value counts.
    isInteractive: async () =>
      (await host.getAttribute('interactive')) !== null || !!(await host.getAttribute('href')),
    click: () => host.click(),
  };
}
