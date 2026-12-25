/**
 * Playwright helper for `bb-popover`. Locates the host and its parts through the test contract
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
  keyboard: { press(key: string): Promise<void> };
}

export type PopoverState = 'open' | 'closed';

export interface PopoverHandle {
  /** The `bb-popover` host. */
  readonly host: LocatorLike;
  /** The wrapper around the trigger. */
  readonly anchor: LocatorLike;
  readonly popover: LocatorLike;
  state(): Promise<PopoverState | null>;
  isOpen(): Promise<boolean>;
  /** Click the trigger. */
  toggle(): Promise<void>;
  /** Press Escape (the focus must be on the trigger or in the popover). */
  pressEscape(): Promise<void>;
}

/** Wrap the `bb-popover` whose host has `data-testid="<testId>"`. */
export function popover(page: PageLike, testId: string): PopoverHandle {
  const host = page.getByTestId(testId);
  const anchor = page.getByTestId(`${testId}__anchor`);
  return {
    host,
    anchor,
    popover: page.getByTestId(`${testId}__popover`),
    state: async () => (await host.getAttribute('data-state')) as PopoverState | null,
    isOpen: async () => (await host.getAttribute('data-state')) === 'open',
    toggle: () => anchor.click(),
    pressEscape: () => page.keyboard.press('Escape'),
  };
}
