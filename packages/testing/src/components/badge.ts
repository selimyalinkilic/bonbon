/**
 * Playwright helper for `bb-badge`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  getAttribute(name: string): Promise<string | null>;
  isVisible(): Promise<boolean>;
  textContent(): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export type BadgeVariant = 'accent' | 'neutral' | 'info' | 'success' | 'warning' | 'error';

export interface BadgeHandle {
  /** The `bb-badge` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly dot: LocatorLike;
  variant(): Promise<BadgeVariant | null>;
  /** Visible text of the badge. */
  text(): Promise<string>;
  /** `true` when the badge announces changes (`role="status"`). */
  isLive(): Promise<boolean>;
}

/** Wrap the `bb-badge` whose host has `data-testid="<testId>"`. */
export function badge(page: PageLike, testId: string): BadgeHandle {
  const host = page.getByTestId(testId);
  const base = page.getByTestId(`${testId}__base`);
  return {
    host,
    base,
    dot: page.getByTestId(`${testId}__dot`),
    variant: async () => (await host.getAttribute('variant')) as BadgeVariant | null,
    text: async () => ((await host.textContent()) ?? '').trim(),
    isLive: async () => (await base.getAttribute('role')) === 'status',
  };
}
