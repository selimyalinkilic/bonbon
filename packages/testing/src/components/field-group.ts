/**
 * Playwright helper for `bb-field-group`. Locates the host and its parts through the test contract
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

export interface FieldGroupHandle {
  /** The `bb-field-group` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly fields: LocatorLike;
  readonly error: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-field-group` whose host has `data-testid="<testId>"`. */
export function fieldGroup(page: PageLike, testId: string): FieldGroupHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    fields: part('fields'),
    error: part('error'),
    state: () => host.getAttribute('data-state'),
  };
}
