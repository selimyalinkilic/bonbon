/**
 * Playwright helper for `bb-command`. Locates the host and its parts through the test contract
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

export interface CommandHandle {
  /** The `bb-command` host. */
  readonly host: LocatorLike;
  readonly dialog: LocatorLike;
  readonly backdrop: LocatorLike;
  readonly panel: LocatorLike;
  readonly search: LocatorLike;
  readonly input: LocatorLike;
  readonly list: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-command` whose host has `data-testid="<testId>"`. */
export function command(page: PageLike, testId: string): CommandHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    dialog: part('dialog'),
    backdrop: part('backdrop'),
    panel: part('panel'),
    search: part('search'),
    input: part('input'),
    list: part('list'),
    state: () => host.getAttribute('data-state'),
  };
}
