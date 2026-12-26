/**
 * Playwright helper for `bb-color-picker`. Locates the host and its parts through the test contract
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

export interface ColorPickerHandle {
  /** The `bb-color-picker` host. */
  readonly host: LocatorLike;
  readonly input: LocatorLike;
  readonly open: LocatorLike;
  readonly popover: LocatorLike;
  readonly area: LocatorLike;
  readonly hue: LocatorLike;
  readonly swatches: LocatorLike;
  readonly error: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-color-picker` whose host has `data-testid="<testId>"`. */
export function colorPicker(page: PageLike, testId: string): ColorPickerHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    input: part('input'),
    open: part('open'),
    popover: part('popover'),
    area: part('area'),
    hue: part('hue'),
    swatches: part('swatches'),
    error: part('error'),
    state: () => host.getAttribute('data-state'),
  };
}
