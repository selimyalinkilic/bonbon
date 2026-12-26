/**
 * Playwright helper for `bb-number-field`. Locates the host and its parts through the test contract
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

export type NumberFieldState = 'valid' | 'invalid';

export interface NumberFieldHandle {
  /** The `bb-number-field` host. */
  readonly host: LocatorLike;
  readonly field: LocatorLike;
  readonly label: LocatorLike;
  /** The native input inside the shadow root. */
  readonly input: LocatorLike;
  readonly description: LocatorLike;
  readonly error: LocatorLike;
  readonly increment: LocatorLike;
  readonly decrement: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<NumberFieldState | null>;
  isInvalid(): Promise<boolean>;
  isDisabled(): Promise<boolean>;
  /** The text in the field, written in the language of the page. */
  value(): Promise<string>;
  errorText(): Promise<string>;
  fill(value: string): Promise<void>;
  press(key: string): Promise<void>;
}

/** Wrap the `bb-number-field` whose host has `data-testid="<testId>"`. */
export function numberField(page: PageLike, testId: string): NumberFieldHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    field: part('field'),
    label: part('label'),
    input: part('input'),
    description: part('description'),
    error: part('error'),
    increment: part('increment'),
    decrement: part('decrement'),
    state: async () => (await host.getAttribute('data-state')) as NumberFieldState | null,
    isInvalid: async () => (await host.getAttribute('data-state')) === 'invalid',
    isDisabled: async () => (await host.getAttribute('disabled')) !== null,
    value: () => part('input').inputValue(),
    errorText: async () => ((await part('error').textContent()) ?? '').trim(),
    fill: (value) => part('input').fill(value),
    press: (key) => part('input').press(key),
  };
}
