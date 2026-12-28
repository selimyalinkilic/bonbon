/**
 * Playwright helpers for `bb-hotspots` and `bb-hotspot`. They locate the host and its parts through
 * the test contract (`data-testid` on the host, `${testid}__${part}` inside), never through CSS
 * classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export interface HotspotsHandle {
  /** The `bb-hotspots` host, around the picture. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly status: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-hotspots` whose host has `data-testid="<testId>"`. */
export function hotspots(page: PageLike, testId: string): HotspotsHandle {
  const host = page.getByTestId(testId);
  return {
    host,
    base: page.getByTestId(`${testId}__base`),
    status: page.getByTestId(`${testId}__status`),
    state: () => host.getAttribute('data-state'),
  };
}

export interface HotspotHandle {
  /** The `bb-hotspot` host; it covers the picture, so press `point`. */
  readonly host: LocatorLike;
  readonly point: LocatorLike;
  readonly popover: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-hotspot` whose host has `data-testid="<testId>"`. */
export function hotspot(page: PageLike, testId: string): HotspotHandle {
  const host = page.getByTestId(testId);
  return {
    host,
    point: page.getByTestId(`${testId}__point`),
    popover: page.getByTestId(`${testId}__popover`),
    state: () => host.getAttribute('data-state'),
  };
}
