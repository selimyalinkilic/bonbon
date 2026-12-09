/**
 * Playwright helpers for `bb-toast-region` and `bb-toast`. Locates hosts and parts through the
 * test contract (`data-testid` on the host, `${testid}__${part}` inside), never CSS classes.
 *
 * The Playwright types are described structurally so this file needs no extra dependency.
 */
interface LocatorLike {
  click(options?: { timeout?: number }): Promise<void>;
  hover(): Promise<void>;
  focus(): Promise<void>;
  press(key: string): Promise<void>;
  getAttribute(name: string): Promise<string | null>;
}
interface PageLike {
  getByTestId(testId: string): LocatorLike;
}

export type ToastState = 'open' | 'closed';
export type ToastVariantName = 'info' | 'success' | 'warning' | 'error' | 'neutral';

export interface ToastHandle {
  /** The `bb-toast` host. */
  readonly host: LocatorLike;
  readonly toast: LocatorLike;
  readonly icon: LocatorLike;
  readonly heading: LocatorLike;
  readonly body: LocatorLike;
  readonly action: LocatorLike;
  readonly closeButton: LocatorLike;
  readonly timer: LocatorLike;
  state(): Promise<ToastState | null>;
  variant(): Promise<ToastVariantName | null>;
  /** True while the timer is paused by hover or focus. */
  isPaused(): Promise<boolean>;
  dismiss(): Promise<void>;
  hover(): Promise<void>;
  /** Press Escape on the toast (focus must be inside it). */
  pressEscape(): Promise<void>;
}

export interface ToastRegionHandle {
  /** The `bb-toast-region` host. */
  readonly host: LocatorLike;
  readonly region: LocatorLike;
  placement(): Promise<string | null>;
}

/** Wrap the `bb-toast` whose host has `data-testid="<testId>"`. */
export function toast(page: PageLike, testId: string): ToastHandle {
  const host = page.getByTestId(testId);
  const part = (name: string): LocatorLike => page.getByTestId(`${testId}__${name}`);
  return {
    host,
    toast: part('toast'),
    icon: part('icon'),
    heading: part('heading'),
    body: part('body'),
    action: part('action'),
    closeButton: part('close'),
    timer: part('timer'),
    state: async () => (await host.getAttribute('data-state')) as ToastState | null,
    variant: async () => (await host.getAttribute('data-variant')) as ToastVariantName | null,
    isPaused: async () => (await host.getAttribute('data-paused')) !== null,
    dismiss: () => part('close').click(),
    hover: () => host.hover(),
    pressEscape: () => part('toast').press('Escape'),
  };
}

/** Wrap the `bb-toast-region` whose host has `data-testid="<testId>"`. */
export function toastRegion(page: PageLike, testId: string): ToastRegionHandle {
  const host = page.getByTestId(testId);
  return {
    host,
    region: page.getByTestId(`${testId}__region`),
    placement: () => host.getAttribute('placement'),
  };
}
