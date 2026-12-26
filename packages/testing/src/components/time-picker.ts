/**
 * Playwright helper for `bb-time-picker`. Locates the host and its parts through the test contract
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

export interface TimePickerHandle {
  /** The `bb-time-picker` host. */
  readonly host: LocatorLike;
  readonly input: LocatorLike;
  readonly open: LocatorLike;
  readonly popover: LocatorLike;
  readonly hours: LocatorLike;
  readonly minutes: LocatorLike;
  readonly error: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-time-picker` whose host has `data-testid="<testId>"`. */
export function timePicker(page: PageLike, testId: string): TimePickerHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    input: part('input'),
    open: part('open'),
    popover: part('popover'),
    hours: part('hours'),
    minutes: part('minutes'),
    error: part('error'),
    state: () => host.getAttribute('data-state'),
  };
}
