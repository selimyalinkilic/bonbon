/**
 * Playwright helper for `bb-progress`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  getAttribute(name: string): Promise<string | null>;
  isVisible(): Promise<boolean>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export type ProgressState = 'loading' | 'complete' | 'indeterminate';

export interface ProgressHandle {
  /** The `bb-progress` host (it carries `role="progressbar"` once upgraded). */
  readonly host: LocatorLike;
  readonly track: LocatorLike;
  readonly fill: LocatorLike;
  readonly value: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<ProgressState | null>;
  /** `aria-valuenow` as a number; `null` while indeterminate. */
  valueNow(): Promise<number | null>;
  /** Rounded percentage from `data-value`; `null` while indeterminate. */
  percent(): Promise<number | null>;
  isComplete(): Promise<boolean>;
  isIndeterminate(): Promise<boolean>;
}

const num = (raw: string | null): number | null => (raw === null ? null : Number(raw));

/** Wrap the `bb-progress` whose host has `data-testid="<testId>"`. */
export function progress(page: PageLike, testId: string): ProgressHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    track: part('track'),
    fill: part('fill'),
    value: part('value'),
    state: async () => (await host.getAttribute('data-state')) as ProgressState | null,
    valueNow: async () => num(await host.getAttribute('aria-valuenow')),
    percent: async () => num(await host.getAttribute('data-value')),
    isComplete: async () => (await host.getAttribute('data-state')) === 'complete',
    isIndeterminate: async () => (await host.getAttribute('data-state')) === 'indeterminate',
  };
}
