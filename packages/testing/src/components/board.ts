/**
 * Playwright helper for `bb-board`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  focus(): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
  getByRole(role: 'button', options: { name: string }): LocatorLike;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
  keyboard: { press(key: string): Promise<void> };
}

export interface BoardHandle {
  /** The `bb-board` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  /** The handle of the card with this text. */
  handle(card: string): LocatorLike;
  /** Move a card with the keyboard, for example `move('Print labels', 'ArrowRight')`. */
  move(card: string, ...keys: string[]): Promise<void>;
}

/** Wrap the `bb-board` whose host has `data-testid="<testId>"`. */
export function board(page: PageLike, testId: string): BoardHandle {
  const host = page.getByTestId(testId);
  const handle = (card: string) => host.getByRole('button', { name: `Move ${card}` });
  return {
    host,
    base: page.getByTestId(`${testId}__base`),
    handle,
    move: async (card, ...keys) => {
      await handle(card).focus();
      for (const key of ['Space', ...keys, 'Space']) await page.keyboard.press(key);
    },
  };
}
