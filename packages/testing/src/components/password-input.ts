/**
 * Playwright helper for `bb-password-input`. Locates the host and its parts through the test contract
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

export interface PasswordInputHandle {
  /** The `bb-password-input` host. */
  readonly host: LocatorLike;
  readonly input: LocatorLike;
  readonly reveal: LocatorLike;
  readonly strength: LocatorLike;
  readonly rules: LocatorLike;
  readonly error: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-password-input` whose host has `data-testid="<testId>"`. */
export function passwordInput(page: PageLike, testId: string): PasswordInputHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    input: part('input'),
    reveal: part('reveal'),
    strength: part('strength'),
    rules: part('rules'),
    error: part('error'),
    state: () => host.getAttribute('data-state'),
  };
}
