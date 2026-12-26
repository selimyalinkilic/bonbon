/**
 * Playwright helper for `bb-masked-input`. Locates the host and its parts through the test contract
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

export interface MaskedInputHandle {
  /** The `bb-masked-input` host. */
  readonly host: LocatorLike;
  readonly field: LocatorLike;
  readonly input: LocatorLike;
  readonly error: LocatorLike;
  readonly brand: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-masked-input` whose host has `data-testid="<testId>"`. */
export function maskedInput(page: PageLike, testId: string): MaskedInputHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    field: part('field'),
    input: part('input'),
    error: part('error'),
    brand: part('brand'),
    state: () => host.getAttribute('data-state'),
  };
}
