/**
 * Playwright helper for `bb-cropper`. Locates the host and its parts through the test contract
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

export interface CropperHandle {
  /** The `bb-cropper` host, around the picture. */
  readonly host: LocatorLike;
  readonly stage: LocatorLike;
  readonly picture: LocatorLike;
  readonly frame: LocatorLike;
  readonly tools: LocatorLike;
  readonly zoom: LocatorLike;
  readonly rotate: LocatorLike;
  readonly flip: LocatorLike;
  readonly reset: LocatorLike;
  readonly error: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-cropper` whose host has `data-testid="<testId>"`. */
export function cropper(page: PageLike, testId: string): CropperHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    stage: part('stage'),
    picture: part('picture'),
    frame: part('frame'),
    tools: part('tools'),
    zoom: part('zoom'),
    rotate: part('rotate'),
    flip: part('flip'),
    reset: part('reset'),
    error: part('error'),
    state: () => host.getAttribute('data-state'),
  };
}
