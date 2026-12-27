/**
 * Playwright helper for `bb-code`. Locates the host and its parts through the test contract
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

export interface CodeHandle {
  /** The `bb-code` host. */
  readonly host: LocatorLike;
  readonly label: LocatorLike;
  readonly code: LocatorLike;
  readonly copy: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-code` whose host has `data-testid="<testId>"`. */
export function code(page: PageLike, testId: string): CodeHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    label: part('label'),
    code: part('code'),
    copy: part('copy'),
    state: () => host.getAttribute('data-state'),
  };
}
