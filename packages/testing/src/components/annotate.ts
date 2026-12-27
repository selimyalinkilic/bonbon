/**
 * Playwright helper for `bb-annotate`. Locates the host and its parts through the test contract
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

export interface AnnotateHandle {
  /** The `bb-annotate` host, around the picture. */
  readonly host: LocatorLike;
  readonly stage: LocatorLike;
  readonly drawing: LocatorLike;
  readonly tools: LocatorLike;
  readonly colors: LocatorLike;
  readonly sizes: LocatorLike;
  readonly undo: LocatorLike;
  readonly redo: LocatorLike;
  readonly remove: LocatorLike;
  readonly add: LocatorLike;
  readonly text: LocatorLike;
  readonly error: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-annotate` whose host has `data-testid="<testId>"`. */
export function annotate(page: PageLike, testId: string): AnnotateHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    stage: part('stage'),
    drawing: part('drawing'),
    tools: part('tools'),
    colors: part('colors'),
    sizes: part('sizes'),
    undo: part('undo'),
    redo: part('redo'),
    remove: part('remove'),
    add: part('add'),
    text: part('text'),
    error: part('error'),
    state: () => host.getAttribute('data-state'),
  };
}
