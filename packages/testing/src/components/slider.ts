/**
 * Playwright helper for `bb-slider`. Locates the host and its parts through the test contract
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

export interface SliderHandle {
  /** The `bb-slider` host. */
  readonly host: LocatorLike;
  readonly label: LocatorLike;
  /** The value as text. Only there with `show-value`. */
  readonly valueText: LocatorLike;
  /** The native range input inside the shadow root. */
  readonly input: LocatorLike;
  readonly track: LocatorLike;
  readonly fill: LocatorLike;
  readonly thumb: LocatorLike;
  readonly description: LocatorLike;
  value(): Promise<number>;
  isDisabled(): Promise<boolean>;
  /** Move the thumb to a value the slider can hold. */
  set(value: number): Promise<void>;
  press(key: string): Promise<void>;
}

/** Wrap the `bb-slider` whose host has `data-testid="<testId>"`. */
export function slider(page: PageLike, testId: string): SliderHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    label: part('label'),
    valueText: part('value'),
    input: part('input'),
    track: part('track'),
    fill: part('fill'),
    thumb: part('thumb'),
    description: part('description'),
    value: async () => Number(await part('input').inputValue()),
    isDisabled: async () => (await host.getAttribute('disabled')) !== null,
    set: (value) => part('input').fill(String(value)),
    press: (key) => part('input').press(key),
  };
}
