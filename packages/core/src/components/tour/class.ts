import { html, isServer, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { isRtl, logicalStep } from '../../internal/dir.js';
import { emit, emitLifecycle } from '../../internal/events.js';
import { toNumber } from '../../internal/number.js';
import { trackExit } from '../../internal/popover.js';
import { lockScroll, unlockScroll } from '../../internal/scroll-lock.js';
import '../button/index.js';

import { placeCard, sideFor, type Box, type TourSide } from './place.js';
import { stepStyles, styles } from './tour.styles.js';
import { strings } from './tour.strings.js';

/** Air between the marked part and the edge of the spot, in px. */
const AIR = 6;

/**
 * One stop of a `bb-tour`.
 *
 * @tag bb-tour-step
 * @summary Heading and text about one part of the page, which `target` points at.
 * @state active | inactive
 * @testid-part heading text
 * @motion the content fades in
 * @since 0.1.0
 * @slot - The text
 * @slot heading - Heading, when it needs markup
 * @csspart heading - The heading
 * @csspart text - The text
 */
export class BbTourStep extends BonbonElement {
  static override styles = [BonbonElement.styles, stepStyles];
  static override properties = {
    target: { type: String },
    heading: { type: String },
    placement: { type: String, reflect: true },
  };

  /** CSS selector of the part to mark; without one the card stands in the middle of the screen. */
  declare target: string;
  /** Heading; the slot of the same name takes markup. */
  declare heading: string;
  /** Side of the marked part where the card goes; it takes another one when there is no room. */
  declare placement: 'top' | 'bottom' | 'left' | 'right';

  constructor() {
    super();
    this.target = '';
    this.heading = '';
    this.placement = 'bottom';
  }

  /** The marked part, or `null` when it is not on the page or not shown. */
  get targetElement(): Element | null {
    if (!this.target) return null;
    let found: Element | null = null;
    try {
      const root = this.getRootNode() as Document | ShadowRoot;
      found = root.querySelector(this.target) ?? document.querySelector(this.target);
    } catch {
      // Not a selector: the same as a part that is not there.
    }
    const box = found?.getBoundingClientRect();
    return box && box.width > 0 && box.height > 0 ? found : null;
  }

  protected override willUpdate(): void {
    this.setState(!isServer && this.hasAttribute('data-active') ? 'active' : 'inactive');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<div part="heading" data-testid=${testid('heading')}>
        <slot name="heading">${this.heading}</slot>
      </div>
      <div part="text" data-testid=${testid('text')}><slot></slot></div>`;
  }
}

/**
 * Shows somebody around: marks one part of the page after the other and says what it is for.
 *
 * @tag bb-tour
 * @summary Guided tour of a page that dims everything but the part a step is about.
 * @state open | closed
 * @testid-part dialog spot card body footer position back next close
 * @motion the card pops in, then the spot and the card travel from step to step
 * @since 0.1.0
 * @slot - The `bb-tour-step` elements
 * @csspart dialog - The native dialog element
 * @csspart spot - The frame around the marked part; its shadow dims the rest
 * @csspart card - The card with the words
 * @csspart body - The content of the step
 * @csspart footer - The row with the position and the buttons
 * @csspart position - The number of the step, for example 2 of 5
 * @csspart back - The button to the step before
 * @csspart next - The button to the next step; on the last one it says Done
 * @csspart close - The button that ends the tour
 * @cssprop --bb-tour-width - Widest the card may grow
 * @cssprop --bb-tour-dim - Color that dims the page
 * @cssprop --bb-tour-spot-radius - Corner radius of the frame around the marked part
 * @fires {Event} bb-open - The tour started
 * @fires {Event} bb-close - The tour ended, at its last step or before
 * @fires {CustomEvent<{ step: number }>} bb-step-change - Cancelable; the user goes to another step
 * @fires {CustomEvent<undefined>} bb-complete - The user pressed Done on the last step
 */
export class BbTour extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    open: { type: Boolean, reflect: true },
    step: { type: Number, reflect: true },
    label: { type: String },
  };

  /** Whether the tour is running. */
  declare open: boolean;
  /** Current step, from 1. */
  declare step: number;
  /** Accessible name of the tour; the heading of the step when empty. */
  declare label: string;

  #total = 0;
  #shown = false;
  #completed = false;
  #watched: Element | null = null;
  #sizes: ResizeObserver | undefined;

  constructor() {
    super();
    this.open = false;
    this.step = 1;
    this.label = '';
    if (!isServer) this.addEventListener('command', this.#onCommand);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#stop();
    this.#shown = false;
    this.open = false;
  }

  /** Start the tour; after a finished one it begins at the first step again. */
  show(): void {
    this.open = true;
  }

  /** End the tour. */
  close(): void {
    this.open = false;
  }

  /** Go to the next step; on the last one the tour is complete. */
  next(): void {
    if (this.#at < this.#total) {
      this.#go(this.#at + 1);
      return;
    }
    this.#completed = true;
    emit(this, 'bb-complete');
    this.close();
  }

  /** Go to the step before. */
  back(): void {
    if (this.#at > 1) this.#go(this.#at - 1);
  }

  #go(step: number): void {
    if (emit(this, 'bb-step-change', { step }, { cancelable: true })) this.step = step;
  }

  get #steps(): BbTourStep[] {
    return [...this.querySelectorAll<BbTourStep>(':scope > bb-tour-step')];
  }

  /** `step`, kept between the first and the last. */
  get #at(): number {
    return Math.max(1, Math.min(Math.round(toNumber(this.step, 1)), this.#total));
  }

  get #current(): BbTourStep | undefined {
    return this.served ? undefined : this.#steps[this.#at - 1];
  }

  #part<T extends HTMLElement>(name: string): T | null {
    return this.renderRoot.querySelector<T>(`[part~="${name}"]`);
  }

  readonly #onCommand = (event: Event & { command?: string }): void => {
    if (event.target !== this) return;
    if (event.command === 'show-modal' || event.command === '--show') this.show();
    else if (event.command === 'close' || event.command === '--close') this.close();
  };

  readonly #onCancel = (event: Event): void => {
    if (event.target !== event.currentTarget) return;
    // The exit is ours: the platform would skip it.
    event.preventDefault();
    this.close();
  };

  readonly #onNativeClose = (event: Event): void => {
    if (event.target !== event.currentTarget) return;
    // The event comes in a later task, so after a quick restart it still reports the last close.
    if (this.#shown && !this.#part<HTMLDialogElement>('dialog')?.open) this.open = false;
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    const from = event.composedPath()[0];
    // A field in a step keeps its arrows.
    if (
      from instanceof HTMLElement &&
      (from.isContentEditable || from.matches('input, select, textarea, [role="slider"]'))
    )
      return;
    const by = logicalStep(event.key, isRtl(this));
    if (by === 0) return;
    event.preventDefault();
    // Never past the end: a key held down would close the tour.
    if (by < 0) this.back();
    else if (this.#at < this.#total) this.next();
  };

  readonly #onSlot = (): void => {
    this.requestUpdate();
  };

  /** Follow the marked part while the page scrolls or changes its size. */
  readonly #place = (): void => {
    const card = this.#part('card');
    const spot = this.#part('spot');
    if (!this.#shown || !card || !spot) return;
    const box = this.#box();
    const screen = this.#screen;
    const size = { width: card.offsetWidth, height: card.offsetHeight };
    const at = placeCard(box, size, screen, this.#side);
    card.style.translate = `${at.x}px ${at.y}px`;
    spot.toggleAttribute('data-empty', !box);
    const { x, y, width, height } = box ?? {
      x: Math.round(screen.width / 2),
      y: Math.round(screen.height / 2),
      width: 0,
      height: 0,
    };
    spot.style.translate = `${x}px ${y}px`;
    spot.style.inlineSize = `${width}px`;
    spot.style.blockSize = `${height}px`;
  };

  get #screen(): { width: number; height: number } {
    const { clientWidth: width } = document.documentElement;
    return { width, height: innerHeight };
  }

  get #side(): TourSide {
    return this.#current?.placement ?? 'bottom';
  }

  /** The marked part with some air around it, on the screen. */
  #box(): Box | undefined {
    const target = this.#current?.targetElement;
    if (!target) return undefined;
    const { x, y, width, height } = target.getBoundingClientRect();
    return { x: x - AIR, y: y - AIR, width: width + 2 * AIR, height: height + 2 * AIR };
  }

  /** Scroll to the part when it is not in view, or when there is no room for the card beside it. */
  #reveal(): void {
    const target = this.#current?.targetElement;
    const box = this.#box();
    const card = this.#part('card');
    if (!target || !box || !card) return;
    const screen = this.#screen;
    const seen =
      box.y >= 0 &&
      box.x >= 0 &&
      box.y + box.height <= screen.height &&
      box.x + box.width <= screen.width;
    const size = { width: card.offsetWidth, height: card.offsetHeight };
    if (seen && sideFor(box, size, screen, this.#side)) return;
    target.scrollIntoView({
      behavior: 'instant',
      block: box.height > screen.height / 2 ? 'start' : 'center',
      inline: 'nearest',
    });
  }

  #watch(): void {
    const card = this.#part('card');
    const target = this.#current?.targetElement ?? null;
    if (!this.#sizes) {
      this.#sizes = new ResizeObserver(this.#place);
      if (card) this.#sizes.observe(card);
      window.addEventListener('resize', this.#place, { passive: true });
      document.addEventListener('scroll', this.#place, { passive: true, capture: true });
    }
    if (target === this.#watched) return;
    if (this.#watched) this.#sizes.unobserve(this.#watched);
    this.#watched = target;
    if (target) this.#sizes.observe(target);
  }

  #stop(): void {
    this.#sizes?.disconnect();
    this.#sizes = undefined;
    this.#watched = null;
    if (isServer) return;
    window.removeEventListener('resize', this.#place);
    document.removeEventListener('scroll', this.#place, { capture: true });
    unlockScroll(this);
  }

  async #focusNext(): Promise<void> {
    const next = this.#part<HTMLElementTagNameMap['bb-button']>('next');
    await next?.updateComplete;
    if (this.#shown) next?.focus({ preventScroll: true });
  }

  #sync(changed: PropertyValues<this>): void {
    const dialog = this.#part<HTMLDialogElement>('dialog');
    if (!dialog) return;
    if (this.open !== this.#shown) {
      this.#shown = this.open;
      if (this.open) {
        trackExit(dialog);
        dialog.showModal();
        lockScroll(this);
        this.#reveal();
        this.#watch();
        this.#place();
        // Take the first place as it is; only the way from there to the next step is animated.
        void this.#part('spot')?.offsetWidth;
        void this.#focusNext();
      } else {
        this.#stop();
        dialog.close();
      }
      void this.trackMotion();
      emitLifecycle(this, this.open ? 'bb-open' : 'bb-close');
    } else if (this.open) {
      if (changed.has('step')) void this.trackMotion();
      this.#reveal();
      this.#watch();
      this.#place();
      // Back is gone on the first step, and the focus with it.
      if (!this.shadowRoot?.activeElement && !this.contains(document.activeElement))
        void this.#focusNext();
    }
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    // Not on `slotchange`: over server markup the slot is filled before anyone hears of it.
    this.#total = this.served ? 0 : this.#steps.length;
    if (this.open && changed.has('open') && this.#completed) {
      this.#completed = false;
      this.step = 1;
    }
    this.setState(this.open ? 'open' : 'closed');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (this.served) return;
    const current = this.#current;
    for (const step of this.#steps) {
      if (
        step.toggleAttribute('data-active', step === current) !==
        (step.dataset['state'] === 'active')
      )
        step.requestUpdate();
    }
    this.#sync(changed);
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const current = this.#current;
    const heading =
      current?.heading || current?.querySelector('[slot="heading"]')?.textContent?.trim();
    const at = this.#at;
    const last = at >= this.#total;
    return html`<dialog
      part="dialog"
      aria-label=${this.label || heading || this.t('label')}
      aria-describedby="body"
      data-testid=${testid('dialog')}
      @cancel=${this.#onCancel}
      @close=${this.#onNativeClose}
      @keydown=${this.#onKeydown}
    >
      <div part="spot" data-testid=${testid('spot')}></div>
      <div part="card" data-testid=${testid('card')}>
        <div part="body" id="body" aria-live="polite" data-testid=${testid('body')}>
          <slot @slotchange=${this.#onSlot}></slot>
        </div>
        <div part="footer" data-testid=${testid('footer')}>
          <span part="position" data-testid=${testid('position')}
            ><bdi
              >${this.t('position').replace('{n}', String(at)).replace('{total}', String(this.#total))}</bdi
            ></span
          >
          ${
            at > 1
              ? html`<bb-button
                  part="back"
                  variant="ghost"
                  size="sm"
                  data-testid=${testid('back')}
                  @click=${this.back}
                  >${this.t('back')}</bb-button
                >`
              : nothing
          }
          <bb-button part="next" size="sm" data-testid=${testid('next')} @click=${this.next}
            >${this.t(last ? 'done' : 'next')}</bb-button
          >
        </div>
        <button
          part="close"
          type="button"
          aria-label=${this.t('close')}
          data-testid=${testid('close')}
          @click=${this.close}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
        </button>
      </div>
    </dialog>`;
  }
}
