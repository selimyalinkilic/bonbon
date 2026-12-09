/**
 * Playwright helpers for `bb-tooltip`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  hover(options?: { timeout?: number }): Promise<void>;
  focus(): Promise<void>;
  press(key: string): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
  keyboard: { press(key: string): Promise<void> };
}

export type TooltipState = 'open' | 'closed';

export interface TooltipHandle {
  /** The `bb-tooltip` host. */
  readonly host: LocatorLike;
  readonly anchor: LocatorLike;
  readonly tooltip: LocatorLike;
  readonly arrow: LocatorLike;
  state(): Promise<TooltipState | null>;
  isOpen(): Promise<boolean>;
  /** Hover the trigger wrapper. */
  hover(): Promise<void>;
  /** Hide with the Escape key. */
  escape(): Promise<void>;
  /** The side the tooltip is really on after any flip: `top`, `right`, `bottom` or `left`. */
  side(): Promise<string | null>;
}

/** Wrap the `bb-tooltip` whose host has `data-testid="<testId>"`. */
export function tooltip(page: PageLike, testId: string): TooltipHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  const anchor = part('anchor');
  return {
    host,
    anchor,
    tooltip: part('tooltip'),
    arrow: part('arrow'),
    state: async () => (await host.getAttribute('data-state')) as TooltipState | null,
    isOpen: async () => (await host.getAttribute('data-state')) === 'open',
    hover: () => anchor.hover(),
    escape: () => page.keyboard.press('Escape'),
    side: () => host.getAttribute('data-side'),
  };
}
