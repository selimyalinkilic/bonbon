/**
 * Playwright helper for `bb-range-slider`. Locates the host and its parts through the test contract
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

export interface RangeSliderHandle {
  /** The `bb-range-slider` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly label: LocatorLike;
  readonly value: LocatorLike;
  readonly field: LocatorLike;
  readonly low: LocatorLike;
  readonly high: LocatorLike;
  readonly track: LocatorLike;
  readonly fill: LocatorLike;
  readonly thumbLow: LocatorLike;
  readonly thumbHigh: LocatorLike;
  readonly description: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-range-slider` whose host has `data-testid="<testId>"`. */
export function rangeSlider(page: PageLike, testId: string): RangeSliderHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    label: part('label'),
    value: part('value'),
    field: part('field'),
    low: part('low'),
    high: part('high'),
    track: part('track'),
    fill: part('fill'),
    thumbLow: part('thumb-low'),
    thumbHigh: part('thumb-high'),
    description: part('description'),
    state: () => host.getAttribute('data-state'),
  };
}
