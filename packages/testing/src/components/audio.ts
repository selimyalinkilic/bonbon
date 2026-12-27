/**
 * Playwright helper for `bb-audio`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
  getByRole(role: 'slider'): LocatorLike;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export type AudioState = 'idle' | 'active' | 'complete' | 'invalid';

export interface AudioHandle {
  /** The `bb-audio` host. */
  readonly host: LocatorLike;
  readonly play: LocatorLike;
  /** The slider of the position. */
  readonly seek: LocatorLike;
  readonly time: LocatorLike;
  readonly mute: LocatorLike;
  readonly speed: LocatorLike;
  state(): Promise<AudioState | null>;
  /** Press the play button. */
  toggle(): Promise<void>;
}

/** Wrap the `bb-audio` whose host has `data-testid="<testId>"`. */
export function audio(page: PageLike, testId: string): AudioHandle {
  const host = page.getByTestId(testId);
  const part = (name: string) => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    play: part('play'),
    seek: part('seek').getByRole('slider'),
    time: part('time'),
    mute: part('mute'),
    speed: part('speed'),
    state: async () => (await host.getAttribute('data-state')) as AudioState | null,
    toggle: () => part('play').click(),
  };
}
