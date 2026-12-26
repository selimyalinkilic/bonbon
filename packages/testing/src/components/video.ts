/**
 * Playwright helper for `bb-video`. Locates the host and its parts through the test contract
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

export interface VideoHandle {
  /** The `bb-video` host, around the video. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly start: LocatorLike;
  readonly bar: LocatorLike;
  readonly play: LocatorLike;
  readonly back: LocatorLike;
  readonly forward: LocatorLike;
  readonly seek: LocatorLike;
  readonly time: LocatorLike;
  readonly mute: LocatorLike;
  readonly volume: LocatorLike;
  readonly captions: LocatorLike;
  readonly language: LocatorLike;
  readonly speed: LocatorLike;
  readonly pip: LocatorLike;
  readonly download: LocatorLike;
  readonly fullscreen: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-video` whose host has `data-testid="<testId>"`. */
export function video(page: PageLike, testId: string): VideoHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    start: part('start'),
    bar: part('bar'),
    play: part('play'),
    back: part('back'),
    forward: part('forward'),
    seek: part('seek'),
    time: part('time'),
    mute: part('mute'),
    volume: part('volume'),
    captions: part('captions'),
    language: part('language'),
    speed: part('speed'),
    pip: part('pip'),
    download: part('download'),
    fullscreen: part('fullscreen'),
    state: () => host.getAttribute('data-state'),
  };
}
