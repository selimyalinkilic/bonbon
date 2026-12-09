/**
 * Playwright helpers for `bb-segmented` and `bb-segment`. Locates hosts and parts through the
 * test contract (`data-testid` on the host, `${testid}__${part}` inside), never CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  focus(): Promise<void>;
  press(key: string): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export type SegmentState = 'active' | 'inactive';

export interface SegmentHandle {
  /** The `bb-segment` host. */
  readonly host: LocatorLike;
  readonly segment: LocatorLike;
  readonly label: LocatorLike;
  state(): Promise<SegmentState | null>;
  isActive(): Promise<boolean>;
  select(): Promise<void>;
}

export interface SegmentedHandle {
  /** The `bb-segmented` host (it carries `role="radiogroup"`). */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly indicator: LocatorLike;
  /** `data-value` of the host: the selected value, or `null` when none. */
  value(): Promise<string | null>;
  isDisabled(): Promise<boolean>;
  /** Press an arrow, Home or End key on the focused segment. */
  press(key: 'ArrowRight' | 'ArrowLeft' | 'ArrowDown' | 'ArrowUp' | 'Home' | 'End'): Promise<void>;
}

/** Wrap the `bb-segment` whose host has `data-testid="<testId>"`. */
export function segment(page: PageLike, testId: string): SegmentHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    segment: part('segment'),
    label: part('segment-label'),
    state: async () => (await host.getAttribute('data-state')) as SegmentState | null,
    isActive: async () => (await host.getAttribute('data-state')) === 'active',
    select: () => host.click(),
  };
}

/** Wrap the `bb-segmented` whose host has `data-testid="<testId>"`. */
export function segmented(page: PageLike, testId: string): SegmentedHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    indicator: part('indicator'),
    value: () => host.getAttribute('data-value'),
    isDisabled: async () => (await host.getAttribute('disabled')) !== null,
    press: (key) => host.press(key),
  };
}
