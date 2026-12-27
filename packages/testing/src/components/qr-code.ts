/**
 * Playwright helper for `bb-qr-code`. Locates the host and its parts through the test contract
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

export interface QrCodeHandle {
  /** The `bb-qr-code` host. */
  readonly host: LocatorLike;
  readonly base: LocatorLike;
  readonly code: LocatorLike;
  /** `data-state` of the host. */
  state(): Promise<string | null>;
}

/** Wrap the `bb-qr-code` whose host has `data-testid="<testId>"`. */
export function qrCode(page: PageLike, testId: string): QrCodeHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    base: part('base'),
    code: part('code'),
    state: () => host.getAttribute('data-state'),
  };
}
