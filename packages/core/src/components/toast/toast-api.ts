import { isServer } from 'lit';

import type { BbToast, BbToastRegion } from './class.js';

type ToastVariant = BbToast['variant'];
type ToastCloseReason = 'timeout' | 'dismiss' | 'api';
type ToastPlacement = BbToastRegion['placement'];

export interface ToastOptions {
  /** Message text. */
  message: string;
  heading?: string;
  variant?: ToastVariant;
  /** Milliseconds; 0 keeps it until dismissed. Default 5000. */
  duration?: number;
  /** Close button. Default true. */
  dismissible?: boolean;
  /** An action button; clicking it runs `onClick` and dismisses the toast. */
  action?: { label: string; onClick?: () => void };
  /** Region to use; by default the first `bb-toast-region` on the page (one is created if none). */
  region?: BbToastRegion;
  /** Placement of the region that is created when the page has none. */
  placement?: ToastPlacement;
  /** `data-testid` of the toast. */
  testId?: string;
}

export interface ToastHandle {
  /** The `bb-toast` element (`undefined` on the server). */
  readonly element: BbToast | undefined;
  /** Close it (reason `api`). */
  dismiss(): void;
  /** Resolves with the close reason once the toast started leaving. */
  readonly closed: Promise<ToastCloseReason>;
}

function findRegion(options: ToastOptions): BbToastRegion {
  if (options.region) return options.region;
  const found = document.querySelector<BbToastRegion>('bb-toast-region');
  if (found) return found;
  const region = document.createElement('bb-toast-region') as BbToastRegion;
  if (options.placement) region.placement = options.placement;
  document.body.append(region);
  return region;
}

/** Show a toast. Needs `import 'bonbon-ui/components/toast'` (registers both elements). */
export function toast(input: string | ToastOptions): ToastHandle {
  const options: ToastOptions = typeof input === 'string' ? { message: input } : input;
  if (isServer || typeof document === 'undefined') {
    return { element: undefined, dismiss: () => undefined, closed: new Promise(() => undefined) };
  }
  const el = document.createElement('bb-toast') as BbToast;
  el.variant = options.variant ?? 'info';
  if (options.duration !== undefined) el.duration = options.duration;
  el.dismissible = options.dismissible ?? true;
  if (options.heading) el.heading = options.heading;
  if (options.testId) el.setAttribute('data-testid', options.testId);
  el.append(document.createTextNode(options.message));
  const action = options.action;
  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.slot = 'action';
    button.textContent = action.label;
    button.addEventListener('click', () => {
      action.onClick?.();
      el.dismiss('dismiss');
    });
    el.append(button);
  }
  const closed = new Promise<ToastCloseReason>((resolve) => {
    el.addEventListener(
      'bb-close',
      (event) => resolve((event as CustomEvent<{ reason: ToastCloseReason }>).detail.reason),
      { once: true },
    );
  });
  findRegion(options).append(el);
  return { element: el, dismiss: () => el.dismiss('api'), closed };
}
