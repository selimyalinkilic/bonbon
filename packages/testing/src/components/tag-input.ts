/**
 * Playwright helper for `bb-tag-input`. Locates the host and its parts through the test contract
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

export interface TagInputHandle {
  /** The `bb-tag-input` host. */
  readonly host: LocatorLike;
  readonly field: LocatorLike;
  readonly input: LocatorLike;
  readonly tags: LocatorLike;
  readonly error: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-tag-input` whose host has `data-testid="<testId>"`. */
export function tagInput(page: PageLike, testId: string): TagInputHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    field: part('field'),
    input: part('input'),
    tags: part('tags'),
    error: part('error'),
    state: () => host.getAttribute('data-state'),
  };
}
