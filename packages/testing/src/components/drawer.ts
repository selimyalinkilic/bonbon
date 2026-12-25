/**
 * Playwright helper for `bb-drawer`. Locates the host and its parts through the test contract
 * (`data-testid` on the host, `${testid}__${part}` inside), never through CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  press(key: string): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export type DrawerState = 'open' | 'closed';

export interface DrawerHandle {
  /** The `bb-drawer` host. */
  readonly host: LocatorLike;
  readonly dialog: LocatorLike;
  readonly backdrop: LocatorLike;
  readonly panel: LocatorLike;
  readonly header: LocatorLike;
  readonly body: LocatorLike;
  readonly footer: LocatorLike;
  readonly closeButton: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<DrawerState | null>;
  isOpen(): Promise<boolean>;
  /** Click the close button. */
  close(): Promise<void>;
  /** Press Escape (the focus must be inside the drawer). */
  pressEscape(): Promise<void>;
  /** Click the backdrop (at its top-left corner, in the margin around the panel). */
  clickBackdrop(): Promise<void>;
}

/** Wrap the `bb-drawer` whose host has `data-testid="<testId>"`. */
export function drawer(page: PageLike, testId: string): DrawerHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    dialog: part('dialog'),
    backdrop: part('backdrop'),
    panel: part('panel'),
    header: part('header'),
    body: part('body'),
    footer: part('footer'),
    closeButton: part('close'),
    state: async () => (await host.getAttribute('data-state')) as DrawerState | null,
    isOpen: async () => (await host.getAttribute('data-state')) === 'open',
    close: () => part('close').click(),
    pressEscape: () => part('dialog').press('Escape'),
    clickBackdrop: () => part('backdrop').click({ position: { x: 2, y: 2 } } as never),
  };
}
