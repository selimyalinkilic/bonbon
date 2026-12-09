/**
 * Playwright helper for `bb-accordion` and `bb-accordion-item`. Locates hosts and parts through
 * the test contract (`data-testid` on the host, `${testid}__${part}` inside), never through CSS
 * classes.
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

export type AccordionItemState = 'open' | 'closed';

export interface AccordionItemHandle {
  /** The `bb-accordion-item` host. */
  readonly host: LocatorLike;
  readonly details: LocatorLike;
  readonly summary: LocatorLike;
  readonly heading: LocatorLike;
  readonly indicator: LocatorLike;
  readonly content: LocatorLike;
  /** `data-state` of the item. */
  state(): Promise<AccordionItemState | null>;
  isOpen(): Promise<boolean>;
  /** Click the summary. */
  toggle(): Promise<void>;
}

export interface AccordionHandle {
  /** The `bb-accordion` host. */
  readonly host: LocatorLike;
  isExclusive(): Promise<boolean>;
}

/** Wrap the `bb-accordion` group whose host has `data-testid="<testId>"`. */
export function accordion(page: PageLike, testId: string): AccordionHandle {
  const host = page.getByTestId(testId);
  return { host, isExclusive: async () => (await host.getAttribute('exclusive')) !== null };
}

/** Wrap the `bb-accordion-item` whose host has `data-testid="<testId>"`. */
export function accordionItem(page: PageLike, testId: string): AccordionItemHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  const summary = part('summary');
  return {
    host,
    details: part('details'),
    summary,
    heading: part('heading'),
    indicator: part('indicator'),
    content: part('content'),
    state: async () => (await host.getAttribute('data-state')) as AccordionItemState | null,
    isOpen: async () => (await host.getAttribute('data-state')) === 'open',
    toggle: () => summary.click(),
  };
}
