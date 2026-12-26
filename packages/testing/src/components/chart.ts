/**
 * Playwright helper for `bb-bar-chart`, `bb-line-chart` and `bb-donut-chart`. Locates the host and its parts through the test contract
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

export interface ChartHandle {
  /** The chart. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly legend: LocatorLike;
  readonly toggle: LocatorLike;
  readonly plot: LocatorLike;
  readonly points: LocatorLike;
  readonly tip: LocatorLike;
  readonly table: LocatorLike;
  readonly center: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-bar-chart` whose host has `data-testid="<testId>"`. */
export function chart(page: PageLike, testId: string): ChartHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    legend: part('legend'),
    toggle: part('toggle'),
    plot: part('plot'),
    points: part('points'),
    tip: part('tip'),
    table: part('table'),
    center: part('center'),
    state: () => host.getAttribute('data-state'),
  };
}
