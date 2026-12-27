/**
 * Playwright helper for `bb-tour`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export interface TourHandle {
  /** The `bb-tour` host. */
  readonly host: LocatorLike;
  readonly dialog: LocatorLike;
  /** The frame around the marked part. */
  readonly spot: LocatorLike;
  readonly card: LocatorLike;
  readonly position: LocatorLike;
  readonly nextButton: LocatorLike;
  readonly backButton: LocatorLike;
  readonly closeButton: LocatorLike;
  isOpen(): Promise<boolean>;
  /** Press Next, or Done on the last step. */
  next(): Promise<void>;
  back(): Promise<void>;
  close(): Promise<void>;
}

/** Wrap the `bb-tour` whose host has `data-testid="<testId>"`. */
export function tour(page: PageLike, testId: string): TourHandle {
  const host = page.getByTestId(testId);
  const part = (name: string) => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    dialog: part('dialog'),
    spot: part('spot'),
    card: part('card'),
    position: part('position'),
    nextButton: part('next'),
    backButton: part('back'),
    closeButton: part('close'),
    isOpen: async () => (await host.getAttribute('data-state')) === 'open',
    next: () => part('next').click(),
    back: () => part('back').click(),
    close: () => part('close').click(),
  };
}
