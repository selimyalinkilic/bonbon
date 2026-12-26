/**
 * Playwright helper for `bb-chat-bubble`. Locates the host and its parts through the test contract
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

export interface ChatBubbleHandle {
  /** The `bb-chat-bubble` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly name: LocatorLike;
  readonly bubble: LocatorLike;
  readonly meta: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-chat-bubble` whose host has `data-testid="<testId>"`. */
export function chatBubble(page: PageLike, testId: string): ChatBubbleHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    name: part('name'),
    bubble: part('bubble'),
    meta: part('meta'),
    state: () => host.getAttribute('data-state'),
  };
}
