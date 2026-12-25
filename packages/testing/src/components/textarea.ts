/**
 * Playwright helper for `bb-textarea`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  focus(): Promise<void>;
  fill(value: string): Promise<void>;
  press(key: string): Promise<void>;
  inputValue(): Promise<string>;
  textContent(): Promise<string | null>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export type TextareaState = 'valid' | 'invalid';

export interface TextareaHandle {
  /** The `bb-textarea` host. */
  readonly host: LocatorLike;
  readonly field: LocatorLike;
  readonly label: LocatorLike;
  /** The native textarea inside the shadow root. */
  readonly input: LocatorLike;
  readonly description: LocatorLike;
  readonly error: LocatorLike;
  /** Only there with `counter`. */
  readonly counter: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<TextareaState | null>;
  isInvalid(): Promise<boolean>;
  isDisabled(): Promise<boolean>;
  value(): Promise<string>;
  errorText(): Promise<string>;
  fill(value: string): Promise<void>;
  press(key: string): Promise<void>;
}

/** Wrap the `bb-textarea` whose host has `data-testid="<testId>"`. */
export function textarea(page: PageLike, testId: string): TextareaHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    field: part('field'),
    label: part('label'),
    input: part('input'),
    description: part('description'),
    error: part('error'),
    counter: part('counter'),
    state: async () => (await host.getAttribute('data-state')) as TextareaState | null,
    isInvalid: async () => (await host.getAttribute('data-state')) === 'invalid',
    isDisabled: async () => (await host.getAttribute('disabled')) !== null,
    value: () => part('input').inputValue(),
    errorText: async () => ((await part('error').textContent()) ?? '').trim(),
    fill: (value) => part('input').fill(value),
    press: (key) => part('input').press(key),
  };
}
