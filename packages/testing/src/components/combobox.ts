/**
 * Playwright helper for `bb-combobox`. Locates the host and its parts through the test contract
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

export type ComboboxState = 'open' | 'closed';

export interface ComboboxHandle {
  /** The `bb-combobox` host. */
  readonly host: LocatorLike;
  readonly field: LocatorLike;
  readonly label: LocatorLike;
  /** The native input inside the shadow root. */
  readonly input: LocatorLike;
  readonly description: LocatorLike;
  readonly error: LocatorLike;
  readonly toggle: LocatorLike;
  readonly listbox: LocatorLike;
  /** The chips; only there with `multiple` and a choice. */
  readonly tags: LocatorLike;
  /** Shown in the list when nothing matches. */
  readonly empty: LocatorLike;
  /** Only there with `clearable` and a choice. */
  readonly clear: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<ComboboxState | null>;
  isInvalid(): Promise<boolean>;
  isDisabled(): Promise<boolean>;
  /** The text in the field: a search, or the label of the choice. */
  value(): Promise<string>;
  /** `data-value` of the host: the chosen value, or `null` when nothing is chosen. */
  chosen(): Promise<string | null>;
  errorText(): Promise<string>;
  fill(value: string): Promise<void>;
  press(key: string): Promise<void>;
}

/** Wrap the `bb-combobox` whose host has `data-testid="<testId>"`. */
export function combobox(page: PageLike, testId: string): ComboboxHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    field: part('field'),
    label: part('label'),
    input: part('input'),
    description: part('description'),
    error: part('error'),
    toggle: part('toggle'),
    listbox: part('listbox'),
    tags: part('tags'),
    empty: part('empty'),
    clear: part('clear'),
    state: async () => (await host.getAttribute('data-state')) as ComboboxState | null,
    isInvalid: async () => (await host.getAttribute('data-invalid')) !== null,
    isDisabled: async () => (await host.getAttribute('disabled')) !== null,
    value: () => part('input').inputValue(),
    chosen: () => host.getAttribute('data-value'),
    errorText: async () => ((await part('error').textContent()) ?? '').trim(),
    fill: (value) => part('input').fill(value),
    press: (key) => part('input').press(key),
  };
}
