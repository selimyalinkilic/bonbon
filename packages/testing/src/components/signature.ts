/**
 * Playwright helper for `bb-signature`. Locates the host and its parts through the test contract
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

export interface SignatureHandle {
  /** The `bb-signature` host. */
  readonly host: LocatorLike;
  readonly label: LocatorLike;
  readonly pad: LocatorLike;
  readonly undo: LocatorLike;
  readonly clear: LocatorLike;
  readonly name: LocatorLike;
  readonly error: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-signature` whose host has `data-testid="<testId>"`. */
export function signature(page: PageLike, testId: string): SignatureHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    label: part('label'),
    pad: part('pad'),
    undo: part('undo'),
    clear: part('clear'),
    name: part('name'),
    error: part('error'),
    state: () => host.getAttribute('data-state'),
  };
}
