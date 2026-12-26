import { html, isServer, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitLifecycle } from '../../internal/events.js';
import { setPopoverOpen } from '../../internal/popover.js';
import { isReduced, readMotion } from '../../motion/js/env.js';

import { strings } from './toast.strings.js';
import { styles } from './toast.styles.js';

const ICONS: Record<string, string> = {
  info: 'M12 11v6M12 7.5v.01M12 3a9 9 0 100 18 9 9 0 000-18z',
  success: 'M5 12.5l4.5 4.5L19 7.5',
  warning: 'M12 8v5M12 17h.01M12 3l10 18H2L12 3z',
  error: 'M6 6l12 12M18 6L6 18',
  neutral: 'M5 12h14',
};
const CLOSE = 'M6 6l12 12M18 6L6 18';

const SWIPE_DISTANCE = 80;
const SWIPE_VELOCITY = 0.5;

/**
 * The stack that holds toasts: a labelled region in the top layer with a maximum of visible toasts.
 * Bildirimleri üst katmanda yığan, en fazla `max` tanesini gösteren bölge.
 *
 * @tag bb-toast-region
 * @summary Top-layer region that stacks toasts, queues the extras and re-flows with FLIP.
 * @state open
 * @testid-part region
 * @motion stack re-flow (FLIP), older toasts step back
 * @since 0.1.0
 * @attr {string} placement - top-start | top-center | top-end | bottom-start | bottom-center | bottom-end
 * @attr {number} max - Most toasts visible at once; the rest wait their turn (default 3)
 * @slot - bb-toast elements
 * @csspart region - The labelled section that lives in the top layer
 * @cssprop --bb-toast-width - Width of each toast
 */
export class BbToastRegion extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    placement: { type: String, reflect: true },
    max: { type: Number, reflect: true },
  };

  /** Where the stack sits. */
  declare placement:
    'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';
  /** Most toasts visible at once. */
  declare max: number;
  #pos = new Map<BbToast, number>();

  constructor() {
    super();
    this.placement = 'bottom-end';
    this.max = 3;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.setState('open');
    if (!isServer) this.#reflow();
  }

  get #toasts(): BbToast[] {
    return Array.from(this.children).filter(
      (c): c is BbToast => c instanceof BbToast && !c.isClosing,
    );
  }

  #reflow(): void {
    const toasts = this.#toasts;
    let free = Math.max(1, this.max) - toasts.filter((t) => t.released).length;
    for (const t of toasts) {
      if (t.released) continue;
      if (free <= 0) break;
      t.release();
      free--;
    }
    const live = toasts.filter((t) => t.released);
    live.forEach((t, i) => t.setAttribute('data-depth', String(Math.min(live.length - 1 - i, 3))));
    this.#flip(live);
  }

  /**
   * Move the toasts whose layout position changed from where they were (FLIP with WAAPI).
   * `animateLayout` is not used here: the toasts are light-DOM children of the host, where it
   * would start a page-wide View Transition; this keeps the same curve and duration.
   */
  #flip(live: BbToast[]): void {
    const next = new Map(live.map((t) => [t, t.offsetTop]));
    if (!isReduced(this) && this.#pos.size) {
      const { duration, easing } = readMotion(this);
      const anims: Animation[] = [];
      for (const t of live) {
        const before = this.#pos.get(t);
        const after = next.get(t) ?? 0;
        if (before === undefined || before === after) continue;
        anims.push(
          t.animate([{ transform: `translateY(${before - after}px)` }, { transform: 'none' }], {
            duration,
            easing,
          }),
        );
      }
      if (anims.length) void this.markAnimating(Promise.allSettled(anims.map((a) => a.finished)));
    }
    this.#pos = next;
  }

  /** Called by a toast that finished its exit: drop it and let the others slide into place. */
  removeToast(toast: BbToast): void {
    toast.remove();
    this.#pos.delete(toast);
    this.#reflow();
  }

  protected override firstUpdated(): void {
    const region = this.renderRoot.querySelector<HTMLElement>('[part~="region"]');
    if (region) setPopoverOpen(region, true);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('max') && !isServer && changed.get('max') !== undefined) this.#reflow();
  }

  override render() {
    return html`<section
      part="region"
      popover="manual"
      aria-label=${this.t('region')}
      data-testid=${ifDefined(this.testIdFor('region'))}
    >
      <slot @slotchange=${() => this.#reflow()}></slot>
    </section>`;
  }
}

/**
 * A short message that appears, waits and leaves by itself; it pauses while hovered or focused.
 * Kendiliğinden kaybolan kısa mesaj; üzerine gelince ya da odaklanınca bekler.
 *
 * @tag bb-toast
 * @summary Status message with variant icon, timer bar, swipe to dismiss and an optional action.
 * @state open | closed
 * @testid-part toast icon heading body action close timer
 * @motion spring slide from the edge, shadow lands, timer bar, swipe-out exit
 * @since 0.1.0
 * @attr {string} variant - info | success | warning | error | neutral
 * @attr {number} duration - Milliseconds before it leaves; 0 keeps it until dismissed
 * @attr {boolean} dismissible - Shows a close button
 * @attr {string} heading - Bold first line (or use the heading slot)
 * @slot - Message
 * @slot heading - Bold first line
 * @slot action - A button or link
 * @slot icon - Replaces the variant icon
 * @csspart toast - The visible card
 * @csspart icon - Icon wrapper
 * @csspart heading - Heading line
 * @csspart body - Message wrapper
 * @csspart action - Action wrapper
 * @csspart close - Close button
 * @csspart timer - Shrinking timer bar
 * @fires {Event} bb-open - The toast became visible and its timer started
 * @fires {CustomEvent<{ reason: 'timeout' | 'dismiss' | 'api' }>} bb-close - The toast started leaving
 */
export class BbToast extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    variant: { type: String, reflect: true },
    duration: { type: Number, reflect: true },
    dismissible: { type: Boolean, reflect: true },
    heading: { type: String },
    _hasHeading: { state: true },
  };

  /** Visual and semantic kind. */
  declare variant: 'info' | 'success' | 'warning' | 'error' | 'neutral';
  /** Milliseconds before it leaves; 0 is sticky. */
  declare duration: number;
  /** Shows a close button. */
  declare dismissible: boolean;
  /** Bold first line. */
  declare heading: string;
  declare _hasHeading: boolean;

  #released = false;
  #closing = false;
  #remaining = 0;
  #startedAt = 0;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #hover = false;
  #focus = false;
  #swipe: { x: number; y: number; t: number; id: number } | undefined;

  constructor() {
    super();
    this.variant = 'info';
    this.duration = 5000;
    this.dismissible = false;
    this.heading = '';
    this._hasHeading = false;
    if (!isServer) {
      this.addEventListener('pointerenter', () => this.#setPaused('hover', true));
      this.addEventListener('pointerleave', () => this.#setPaused('hover', false));
      this.addEventListener('focusin', () => this.#setPaused('focus', true));
      this.addEventListener('focusout', () =>
        queueMicrotask(() => this.#setPaused('focus', this.matches(':focus-within'))),
      );
      this.addEventListener('keydown', this.#onKeydown);
      this.addEventListener('pointerdown', this.#onPointerDown);
      this.addEventListener('pointermove', this.#onPointerMove);
      this.addEventListener('pointerup', this.#onPointerUp);
      this.addEventListener('pointercancel', this.#onPointerCancel);
      this.addEventListener('touchmove', this.#onTouchMove, { passive: false });
    }
  }

  /** True once it is visible (not waiting in the region queue). */
  get released(): boolean {
    return this.#released;
  }
  /** True from the moment it starts leaving. */
  get isClosing(): boolean {
    return this.#closing;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer || this.#closing) return;
    // Moved in the DOM while showing: disconnecting cleared the timer, so start it again.
    if (this.#released) {
      this.#startTimer();
      return;
    }
    if (this.parentElement?.localName === 'bb-toast-region') {
      this.hidden = true;
      this.setState('closed');
    } else {
      this.release();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.#timer);
  }

  /** Show it and start the timer. Called by the region (or at once without a region). */
  release(): void {
    if (this.#released || this.#closing) return;
    this.#released = true;
    this.hidden = false;
    this.#remaining = this.duration;
    this.setState('open');
    this.#applyDuration();
    if (isReduced(this)) this.setAttribute('data-reduced', '');
    emitLifecycle(this, 'bb-open');
    this.#startTimer();
  }

  /** Close it. Default reason is `api`. */
  dismiss(reason: 'timeout' | 'dismiss' | 'api' = 'api'): void {
    if (this.#closing) return;
    this.#closing = true;
    clearTimeout(this.#timer);
    this.setState('closed');
    emitLifecycle(this, 'bb-close', { reason });
    this.setAttribute('data-closing', '');
    if (!this.#released) {
      this.#leave();
      return;
    }
    void this.markAnimating(this.#exit()).then(() => this.#leave());
  }

  #leave(): void {
    const region = this.parentElement;
    if (region instanceof BbToastRegion) region.removeToast(this);
    else this.remove();
  }

  async #exit(): Promise<void> {
    if (isReduced(this)) return;
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    const anims = (this.renderRoot as ShadowRoot).getAnimations?.() ?? [];
    const limit = readMotion(this).duration * 2 + 100;
    if (anims.length) {
      await Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise<void>((r) => setTimeout(r, limit)),
      ]);
    }
  }

  #applyDuration(): void {
    this.style.setProperty('--_toast-duration', `${Math.max(this.duration, 0)}ms`);
  }

  #startTimer(): void {
    clearTimeout(this.#timer);
    if (this.duration <= 0 || this.#closing || !this.#released) return;
    if (this.#hover || this.#focus) return;
    this.#startedAt = Date.now();
    this.#timer = setTimeout(() => this.dismiss('timeout'), Math.max(this.#remaining, 0));
  }

  #setPaused(kind: 'hover' | 'focus', on: boolean): void {
    const was = this.#hover || this.#focus;
    if (kind === 'hover') this.#hover = on;
    else this.#focus = on;
    const now = this.#hover || this.#focus;
    this.toggleAttribute('data-paused', now);
    if (now === was || !this.#released || this.#closing) return;
    if (now) {
      if (this.#timer !== undefined) {
        clearTimeout(this.#timer);
        this.#timer = undefined;
        this.#remaining -= Date.now() - this.#startedAt;
      }
    } else {
      this.#startTimer();
    }
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || this.#closing) return;
    event.preventDefault();
    this.dismiss('dismiss');
  };

  #isControl(event: Event): boolean {
    return event
      .composedPath()
      .some((n) => n instanceof HTMLElement && (n.localName === 'button' || n.localName === 'a'));
  }

  readonly #onPointerDown = (event: PointerEvent): void => {
    if (this.#closing || !this.#released || event.button !== 0 || this.#isControl(event)) return;
    this.#swipe = { x: event.clientX, y: event.clientY, t: event.timeStamp, id: event.pointerId };
    // In the page the card would widen it on its way out; a region floats above the page.
    this.toggleAttribute('data-clip', !this.closest('bb-toast-region'));
    this.setPointerCapture?.(event.pointerId);
  };

  readonly #onPointerMove = (event: PointerEvent): void => {
    if (!this.#swipe || event.pointerId !== this.#swipe.id) return;
    this.setAttribute('data-swiping', '');
    this.style.setProperty('--_swipe', `${event.clientX - this.#swipe.x}px`);
  };

  readonly #onPointerUp = (event: PointerEvent): void => {
    const s = this.#swipe;
    if (!s || event.pointerId !== s.id) return;
    this.#swipe = undefined;
    const dx = event.clientX - s.x;
    const velocity = Math.abs(dx) / Math.max(event.timeStamp - s.t, 1);
    this.removeAttribute('data-swiping');
    if (Math.abs(dx) > SWIPE_DISTANCE || (velocity > SWIPE_VELOCITY && Math.abs(dx) > 20)) {
      this.style.setProperty('--_exit-x', dx < 0 ? '-110%' : '110%');
      this.dismiss('dismiss');
    } else {
      this.#springBack();
    }
  };

  readonly #onPointerCancel = (): void => {
    this.#swipe = undefined;
    this.removeAttribute('data-swiping');
    this.#springBack();
  };

  #springBack(): void {
    this.style.removeProperty('--_swipe');
    void this.trackMotion().then(() => {
      if (!this.#swipe) this.removeAttribute('data-clip');
    });
  }

  /** Chromium does not apply `touch-action` to text slotted here: it would scroll and cancel the swipe. */
  readonly #onTouchMove = (event: TouchEvent): void => {
    const touch = event.touches[0];
    if (!this.#swipe || !touch || !event.cancelable) return;
    const { x, y } = this.#swipe;
    if (Math.abs(touch.clientX - x) > Math.abs(touch.clientY - y)) event.preventDefault();
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('variant')) this.setAttribute('data-variant', this.variant);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('duration') && this.#released) {
      this.#applyDuration();
      this.#remaining = this.duration;
      this.#startTimer();
    }
  }

  #onHeadingSlot(event: Event): void {
    this._hasHeading = (event.target as HTMLSlotElement).assignedNodes().length > 0;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const variant = this.variant in ICONS ? this.variant : 'neutral';
    const inner = html`<span part="icon" aria-hidden="true" data-testid=${testid('icon')}
        ><slot name="icon"
          ><svg viewBox="0 0 24 24"><path d=${ICONS[variant]}></path></svg></slot
      ></span>
      <div class="content">
        <div
          part="heading"
          data-testid=${testid('heading')}
          ?hidden=${!this.heading && !this._hasHeading}
        >
          <span class="sr">${this.t(variant)}: </span
          ><slot name="heading" @slotchange=${this.#onHeadingSlot}>${this.heading}</slot>
        </div>
        <div part="body" data-testid=${testid('body')}><slot></slot></div>
      </div>
      <div part="action" data-testid=${testid('action')}><slot name="action"></slot></div>
      ${
        this.dismissible
          ? html`<button
              part="close"
              type="button"
              aria-label=${this.t('close')}
              data-testid=${testid('close')}
              @click=${() => this.dismiss('dismiss')}
            >
              ${svg`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${CLOSE}></path></svg>`}
            </button>`
          : null
      }
      <span part="timer" aria-hidden="true" data-testid=${testid('timer')}></span>`;
    return variant === 'error'
      ? html`<div part="toast" role="alert" data-testid=${testid('toast')}>${inner}</div>`
      : html`<output part="toast" data-testid=${testid('toast')}>${inner}</output>`;
  }
}
