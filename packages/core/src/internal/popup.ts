import { attachAnchor, supportsAnchorPositioning, type AnchorOptions } from './anchor.js';
import { emitLifecycle } from './events.js';
import { setPopoverOpen } from './popover.js';
import { focusTarget } from './trigger.js';

/** Space kept between the popup and the edge of the screen, in px. */
const EDGE = 8;

export interface PopupHost extends HTMLElement {
  open: boolean;
  placement: NonNullable<AnchorOptions['placement']>;
  readonly renderRoot: HTMLElement | DocumentFragment;
}

export interface PopupOptions {
  /** Part name of the popover surface; the trigger sits in the part `anchor`. */
  surface: string;
  /** What the trigger says it opens; without it the clicks and the ARIA of the trigger stay alone. */
  haspopup?: 'menu' | 'dialog';
  /** The trigger was clicked while the popup is closed. */
  onTrigger?: (event: MouseEvent) => void;
  /** Move the focus into the open popup. */
  focusInside: () => void;
  /** Where the focus goes back to when there is no trigger. */
  returnTo?: () => HTMLElement | null;
}

/** Where native positioning may go when the placement does not fit; the last ones suit phones. */
function fallbacks(placement: string): string {
  const [side, align] = placement.split('-');
  if (side === 'left' || side === 'right') return 'flip-inline, bottom, top';
  if (!align) return 'flip-block';
  const other = side === 'top' ? 'bottom' : 'top';
  return `flip-block, flip-inline, flip-block flip-inline, ${side}, ${other}`;
}

/**
 * A popover that belongs to the control in the `trigger` slot of its host: opening and closing,
 * placement, ARIA on the trigger and giving the focus back. Shared by bb-menu and bb-popover, which
 * keep `open` as their own property and call `sync()` when it changed.
 */
export class Popup {
  readonly #host: PopupHost;
  readonly #options: PopupOptions;
  #wasOpen = false;
  #suppressClick = false;
  #cleanup: (() => void) | undefined;
  #generation = 0;
  #shift = 0;

  constructor(host: PopupHost, options: PopupOptions) {
    this.#host = host;
    this.#options = options;
  }

  get trigger(): HTMLElement | null {
    return this.#host.querySelector<HTMLElement>(':scope > [slot="trigger"]');
  }

  get surface(): HTMLElement | null {
    return this.#part(this.#options.surface);
  }

  /** The text of the trigger, which names a popup without a label. */
  get triggerName(): string {
    const { trigger } = this;
    const text = trigger?.getAttribute('aria-label') ?? trigger?.textContent ?? '';
    return text.replace(/\s+/g, ' ').trim();
  }

  #part(name: string): HTMLElement | null {
    return this.#host.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`);
  }

  /** Once, after the first render in the browser. */
  connect(): void {
    if (!supportsAnchorPositioning()) this.#host.setAttribute('data-anchor', 'js');
    // The control in the slot brings the keyboard; these only follow its clicks.
    if (this.#options.haspopup) {
      const anchor = this.#part('anchor');
      anchor?.addEventListener('pointerdown', this.#onPointerDown);
      anchor?.addEventListener('click', this.#onClick);
    }
    this.surface?.addEventListener('toggle', this.#onToggle);
  }

  disconnect(): void {
    this.#detach();
    this.#wasOpen = false;
    this.#host.open = false;
  }

  /** ARIA on the control that takes the focus. */
  async syncTrigger(): Promise<void> {
    const { trigger } = this;
    const { haspopup } = this.#options;
    if (!trigger || !haspopup) return;
    const target = await focusTarget(trigger);
    target.setAttribute('aria-haspopup', haspopup);
    target.setAttribute('aria-expanded', String(this.#host.open));
  }

  /** Whether the focus is in the host but not on the trigger. */
  hasFocus(): boolean {
    const active = (this.#host.getRootNode() as Document | ShadowRoot).activeElement;
    return !!active && this.#host.contains(active) && !this.trigger?.contains(active);
  }

  close(): void {
    this.#returnFocus();
    this.#host.open = false;
  }

  /** Before the popover goes: hiding the focused element would drop the focus to the page. */
  #returnFocus(): void {
    if (!this.hasFocus()) return;
    (this.trigger ?? this.#options.returnTo?.())?.focus({ preventScroll: true });
  }

  /** Follow `open`. Returns whether something changed. */
  sync(): boolean {
    const host = this.#host;
    const { surface } = this;
    const anchor = this.#part('anchor');
    if (host.open === this.#wasOpen || !surface || !anchor) return false;
    this.#wasOpen = host.open;
    void this.syncTrigger();
    if (host.open) {
      this.#show(anchor, surface);
    } else {
      this.#detach();
      this.#returnFocus();
      setPopoverOpen(surface, false);
      host.removeAttribute('data-positioned');
      emitLifecycle(host, 'bb-close');
    }
    return true;
  }

  #show(anchor: HTMLElement, surface: HTMLElement): void {
    const host = this.#host;
    const native = !host.hasAttribute('data-anchor');
    const generation = ++this.#generation;
    host.removeAttribute('data-positioned');
    host.setAttribute('data-side', host.placement.split('-')[0] ?? 'bottom');
    // Set from script: the CSS baseline gate does not list `position-try-fallbacks` yet.
    if (native) surface.style.setProperty('position-try-fallbacks', fallbacks(host.placement));
    setPopoverOpen(surface, true);
    if (native) {
      this.#measure();
      this.#options.focusInside();
      window.addEventListener('resize', this.#measure, { passive: true });
    }
    emitLifecycle(host, 'bb-open');
    void attachAnchor(anchor, surface, {
      placement: host.placement,
      offset: 6,
      onPosition: this.#measure,
    }).then((cleanup) => {
      if (generation !== this.#generation || !host.open) {
        cleanup();
        return;
      }
      this.#cleanup = cleanup;
      requestAnimationFrame(() => {
        if (generation !== this.#generation || !host.open) return;
        host.setAttribute('data-positioned', '');
        this.#measure();
        // The fallback keeps the popup invisible until it is placed, and that cannot take focus.
        if (!native) this.#options.focusInside();
      });
    });
  }

  #detach(): void {
    this.#generation += 1;
    this.#cleanup?.();
    this.#cleanup = undefined;
    window.removeEventListener('resize', this.#measure);
  }

  /** The side it really opened on (it flips near an edge), and a shift that keeps it on screen. */
  readonly #measure = (): void => {
    const { surface } = this;
    const anchor = this.#part('anchor');
    if (!surface || !anchor || !this.#host.open) return;
    // Offsets, not the bounding box: the entrance is still moving and scaling that one.
    const native = !this.#host.hasAttribute('data-anchor');
    const box = surface.getBoundingClientRect();
    const left = native ? surface.offsetLeft : box.left;
    const top = native ? surface.offsetTop : box.top;
    const from = anchor.getBoundingClientRect();
    let side = 'right';
    if (top + surface.offsetHeight <= from.top + 1) side = 'top';
    else if (top >= from.bottom - 1) side = 'bottom';
    else if (left + surface.offsetWidth <= from.left + 1) side = 'left';
    this.#host.setAttribute('data-side', side);
    if (!native) return;
    const over = left + surface.offsetWidth - (document.documentElement.clientWidth - EDGE);
    const shift = Math.round(Math.max(EDGE - left, 0) || -Math.max(over, 0));
    if (shift === this.#shift) return;
    this.#shift = shift;
    surface.style.setProperty('--_shift', `${shift}px`);
  };

  readonly #onPointerDown = (): void => {
    // Light dismiss closes the popup on pointerdown; the click that follows must not reopen it.
    this.#suppressClick = this.#host.open;
  };

  readonly #onClick = (event: MouseEvent): void => {
    const suppressed = this.#suppressClick;
    this.#suppressClick = false;
    if (event.defaultPrevented && !suppressed) return;
    if (suppressed || this.#host.open) this.close();
    else this.#options.onTrigger?.(event);
  };

  readonly #onToggle = (event: Event): void => {
    // Light dismiss closes the popover natively; keep the state in step. The event comes in a later
    // task, so after a quick reopen it still reports the previous close.
    if ((event as ToggleEvent).newState !== 'closed' || this.surface?.matches(':popover-open'))
      return;
    if (this.#host.open) this.#host.open = false;
  };
}
