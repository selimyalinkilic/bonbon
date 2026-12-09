/**
 * Playwright helper for `bb-input`. Locates the host and its parts through the test contract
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

export type InputState = 'valid' | 'invalid';

export interface InputHandle {
  /** The `bb-input` host. */
  readonly host: LocatorLike;
  readonly field: LocatorLike;
  readonly label: LocatorLike;
  readonly control: LocatorLike;
  /** The native input inside the shadow root. */
  readonly input: LocatorLike;
  readonly description: LocatorLike;
  readonly error: LocatorLike;
  readonly start: LocatorLike;
  readonly end: LocatorLike;
  readonly clear: LocatorLike;
  readonly reveal: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<InputState | null>;
  isInvalid(): Promise<boolean>;
  isDisabled(): Promise<boolean>;
  value(): Promise<string>;
  errorText(): Promise<string>;
  fill(value: string): Promise<void>;
  press(key: string): Promise<void>;
  clearValue(): Promise<void>;
  toggleReveal(): Promise<void>;
}

/** Wrap the `bb-input` whose host has `data-testid="<testId>"`. */
export function input(page: PageLike, testId: string): InputHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    field: part('field'),
    label: part('label'),
    control: part('control'),
    input: part('input'),
    description: part('description'),
    error: part('error'),
    start: part('start'),
    end: part('end'),
    clear: part('clear'),
    reveal: part('reveal'),
    state: async () => (await host.getAttribute('data-state')) as InputState | null,
    isInvalid: async () => (await host.getAttribute('data-state')) === 'invalid',
    isDisabled: async () => (await host.getAttribute('disabled')) !== null,
    value: () => part('input').inputValue(),
    errorText: async () => ((await part('error').textContent()) ?? '').trim(),
    fill: (value) => part('input').fill(value),
    press: (key) => part('input').press(key),
    clearValue: () => part('clear').click(),
    toggleReveal: () => part('reveal').click(),
  };
}
