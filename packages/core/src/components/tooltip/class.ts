import { html, isServer, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import {
  attachAnchor,
  supportsAnchorPositioning,
  type AnchorOptions,
} from '../../internal/anchor.js';
import { BonbonElement } from '../../internal/base.js';
import { emitLifecycle } from '../../internal/events.js';
import { uniqueId } from '../../internal/id.js';
import { hintPopoverValue, setPopoverOpen } from '../../internal/popover.js';

import { strings } from './tooltip.strings.js';
import { styles } from './tooltip.styles.js';

type Side = 'top' | 'right' | 'bottom' | 'left';

/**
 * A short, non-interactive hint that shows on hover and keyboard focus of its trigger.
 * İpucu: üzerine gelince ya da odaklanınca kısa bir açıklama gösterir.
 *
 * @tag bb-tooltip
 * @summary Hover and focus tooltip (popover hint) placed with CSS anchor positioning, with a lazy Floating UI fallback.
 * @state open | closed
 * @testid-part anchor tooltip arrow
 * @motion pop from the anchor side (scale .9 to 1, 4px travel); exit is an opacity fade
 * @since 0.1.0
 * @attr {boolean} disabled - The tooltip never opens
 * @slot - The trigger element
 * @slot content - Rich tooltip content (text only, never interactive elements); replaces the `content` attribute
 * @csspart anchor - The wrapper around the trigger that the tooltip is placed against
 * @csspart tooltip - The popover surface
 * @csspart arrow - The arrow that points at the trigger
 * @cssprop --bb-tooltip-padding - Inner padding of the tooltip
 * @cssprop --bb-tooltip-gap - Distance between the trigger and the tooltip
 * @cssprop --bb-tooltip-max-inline-size - Widest the tooltip may grow
 * @fires {CustomEvent<undefined>} bb-open - The tooltip opened
 * @fires {CustomEvent<undefined>} bb-close - The tooltip closed
 */
export class BbTooltip extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    content: { type: String },
    placement: { type: String, reflect: true },
    delay: { type: Number },
    hideDelay: { type: Number, attribute: 'hide-delay' },
    open: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  /** Tooltip text (use the `content` slot for rich text). */
  declare content: string;
  /** Preferred side and alignment: top, right, bottom or left, plus `-start` or `-end`. */
  declare placement:
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'right'
    | 'right-start'
    | 'right-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'left'
    | 'left-start'
    | 'left-end';
  /** Milliseconds between hover or focus and showing. */
  declare delay: number;
  /** Milliseconds between leaving and hiding. */
  declare hideDelay: number;
  /** Whether the tooltip is shown. Set it to show or hide programmatically. */
  declare open: boolean;
  declare disabled: boolean;

  readonly #id = uniqueId('bb-tooltip');
  #showTimer: ReturnType<typeof setTimeout> | undefined;
  #hideTimer: ReturnType<typeof setTimeout> | undefined;
  #cleanup: (() => void) | undefined;
  #wasOpen = false;
  #described: Element | undefined;
  #generation = 0;
  #shift = 0;

  constructor() {
    super();
    this.content = '';
    this.placement = 'top';
    this.delay = 300;
    this.hideDelay = 100;
    this.open = false;
    this.disabled = false;
    if (!isServer) {
      this.addEventListener('focusin', this.#onFocusIn);
      this.addEventListener('focusout', this.#onFocusOut);
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer) return;
    // Client only: a hint popover where supported, a manual one otherwise.
    this.#syncDescription();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#clearTimers();
    this.#detach();
    this.#unlisten();
    this.#wasOpen = false;
  }

  get #tip(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="tooltip"]');
  }

  get #anchor(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="anchor"]');
  }

  #clearTimers(): void {
    clearTimeout(this.#showTimer);
    clearTimeout(this.#hideTimer);
  }

  #requestOpen(delay: number): void {
    if (this.disabled) return;
    clearTimeout(this.#hideTimer);
    if (this.open) return;
    clearTimeout(this.#showTimer);
    if (delay <= 0) this.open = true;
    else this.#showTimer = setTimeout(() => (this.open = true), delay);
  }

  #requestClose(delay: number): void {
    clearTimeout(this.#showTimer);
    if (!this.open) return;
    clearTimeout(this.#hideTimer);
    if (delay <= 0) this.open = false;
    else this.#hideTimer = setTimeout(() => (this.open = false), delay);
  }

  readonly #onPointerEnter = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    this.#requestOpen(this.delay);
  };
  readonly #onPointerLeave = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    this.#requestClose(this.hideDelay);
  };
  /** Keeps it open while the pointer is over the tooltip itself (WCAG 1.4.13 hoverable). */
  readonly #onTipEnter = (): void => clearTimeout(this.#hideTimer);
  readonly #onFocusIn = (event: FocusEvent): void => {
    // Only the trigger counts; the tooltip itself has no focus stops. Only keyboard-style focus
    // opens it: a pointer press, or focus handed back by script after a mouse-opened dialog closed,
    // must not pop it up behind the page.
    if (this.#isInAnchor(event.target) && (event.target as Element).matches(':focus-visible'))
      this.#requestOpen(0);
  };
  readonly #onFocusOut = (event: FocusEvent): void => {
    if (!this.#isInAnchor(event.target)) return;
    this.#requestClose(0);
  };
  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.open) return;
    this.#clearTimers();
    this.open = false;
  };
  readonly #onReposition = (): void => this.#measureSide();

  #isInAnchor(target: EventTarget | null): boolean {
    return target instanceof Node && this.contains(target) && !this.#isDescriptionNode(target);
  }

  #isDescriptionNode(node: Node): boolean {
    return node instanceof Element && node.closest('[slot="content"]') !== null;
  }

  #listen(): void {
    document.addEventListener('keydown', this.#onKeydown);
    window.addEventListener('resize', this.#onReposition, { passive: true });
    window.addEventListener('scroll', this.#onReposition, { passive: true, capture: true });
  }

  #unlisten(): void {
    document.removeEventListener('keydown', this.#onKeydown);
    window.removeEventListener('resize', this.#onReposition);
    window.removeEventListener('scroll', this.#onReposition, { capture: true });
  }

  #detach(): void {
    this.#cleanup?.();
    this.#cleanup = undefined;
  }

  /** The side the tooltip really ended up on (it flips near the viewport edge). */
  #measureSide(): void {
    const tip = this.#tip;
    const anchor = this.#anchor;
    if (!tip || !anchor || !this.open) return;
    const t = tip.getBoundingClientRect();
    const a = anchor.getBoundingClientRect();
    let side: Side;
    if (t.bottom <= a.top + 1) side = 'top';
    else if (t.top >= a.bottom - 1) side = 'bottom';
    else if (t.right <= a.left + 1) side = 'left';
    else side = 'right';
    if (this.getAttribute('data-side') !== side) this.setAttribute('data-side', side);
    // Native positioning flips but does not shift: keep a centred tooltip inside the viewport.
    if (this.hasAttribute('data-anchor') || (side !== 'top' && side !== 'bottom')) return;
    const margin = 8;
    const width = tip.offsetWidth;
    const center = t.left + t.width / 2 - this.#shift;
    const left = center - width / 2;
    const right = center + width / 2;
    const view = document.documentElement.clientWidth;
    const shift = Math.round(Math.max(margin - left, 0) - Math.max(right - (view - margin), 0));
    if (shift !== this.#shift) {
      this.#shift = shift;
      tip.style.setProperty('--_shift', `${shift}px`);
    }
  }

  /** The trigger: the first element in the default slot. */
  #trigger(): HTMLElement | null {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot:not([name])');
    return (
      slot
        ?.assignedElements({ flatten: true })
        .find((e): e is HTMLElement => e instanceof HTMLElement) ?? null
    );
  }

  /**
   * The trigger gets `aria-describedby`. The tooltip lives in the shadow root, which light DOM
   * cannot reference, so a rich `content` slot element is referenced directly and plain text is
   * mirrored into a hidden light-DOM node (in a slot that does not exist, so it never renders).
   */
  #syncDescription(): void {
    if (isServer) return;
    const trigger = this.#trigger();
    const slotted = this.querySelector(':scope > [slot="content"]');
    let target: Element | null = slotted;
    if (!target) {
      let sr = this.querySelector<HTMLElement>(':scope > [data-bb-tooltip-text]');
      if (!this.content) {
        sr?.remove();
        target = null;
      } else {
        if (!sr) {
          sr = document.createElement('span');
          sr.setAttribute('slot', 'description');
          sr.setAttribute('data-bb-tooltip-text', '');
          sr.hidden = true;
          this.append(sr);
        }
        if (sr.textContent !== this.content) sr.textContent = this.content;
        target = sr;
      }
    }
    if (target) target.id ||= `${this.#id}-text`;
    const previous = this.#described;
    if (previous && previous !== trigger) this.#unlink(previous);
    this.#described = trigger ?? undefined;
    if (trigger) {
      if (target) this.#link(trigger, target.id);
      else this.#unlink(trigger);
    }
  }

  #link(trigger: Element, id: string): void {
    const tokens = new Set(
      (trigger.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean),
    );
    tokens.add(id);
    trigger.setAttribute('aria-describedby', [...tokens].join(' '));
  }

  #unlink(trigger: Element): void {
    const id = `${this.#id}-text`;
    const tokens = (trigger.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter((t) => t && t !== id);
    if (tokens.length) trigger.setAttribute('aria-describedby', tokens.join(' '));
    else trigger.removeAttribute('aria-describedby');
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open')) this.setState(this.open ? 'open' : 'closed');
    if (changed.has('placement') && !this.open) this.#setInitialSide();
    if (changed.has('disabled') && this.disabled) {
      this.#clearTimers();
      this.open = false;
    }
  }

  #setInitialSide(): void {
    const side = (this.placement || 'top').split('-')[0] as Side;
    this.setAttribute('data-side', side);
  }

  protected override firstUpdated(): void {
    if (isServer) return;
    const tip = this.#tip;
    if (tip) tip.popover = hintPopoverValue();
    if (!supportsAnchorPositioning()) this.setAttribute('data-anchor', 'js');
    // Set from script: the CSS baseline gate does not list `position-try-fallbacks` yet.
    else
      tip?.style.setProperty(
        'position-try-fallbacks',
        'flip-block, flip-inline, flip-block flip-inline',
      );
    this.#syncDescription();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (isServer) return;
    if (changed.has('content')) this.#syncDescription();
    if (!changed.has('open')) return;
    if (this.open === this.#wasOpen) return;
    this.#wasOpen = this.open;
    const tip = this.#tip;
    const anchor = this.#anchor;
    if (!tip || !anchor) return;
    const generation = ++this.#generation;
    if (this.open) {
      this.#setInitialSide();
      this.removeAttribute('data-positioned');
      setPopoverOpen(tip, true);
      this.#listen();
      emitLifecycle(this, 'bb-open');
      const placement = this.placement as AnchorOptions['placement'];
      void attachAnchor(anchor, tip, {
        placement,
        offset: 10,
        onPosition: () => this.#measureSide(),
      }).then((cleanup) => {
        if (generation !== this.#generation || !this.open) {
          cleanup();
          return;
        }
        this.#cleanup = cleanup;
        requestAnimationFrame(() => {
          this.setAttribute('data-positioned', '');
          this.#measureSide();
        });
      });
    } else {
      this.#detach();
      this.#unlisten();
      setPopoverOpen(tip, false);
      this.removeAttribute('data-positioned');
      emitLifecycle(this, 'bb-close');
    }
    void this.trackMotion();
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<span
        part="anchor"
        data-testid=${testid('anchor')}
        @pointerenter=${this.#onPointerEnter}
        @pointerleave=${this.#onPointerLeave}
        ><slot @slotchange=${this.#syncDescription}></slot
      ></span>
      <div
        part="tooltip"
        id=${this.#id}
        popover="manual"
        role="tooltip"
        aria-label=${ifDefined(this.content || undefined)}
        data-testid=${testid('tooltip')}
        @pointerenter=${this.#onTipEnter}
        @pointerleave=${this.#onPointerLeave}
      >
        <slot name="content" @slotchange=${this.#syncDescription}>${this.content || nothing}</slot>
        <span part="arrow" aria-hidden="true" data-testid=${testid('arrow')}></span>
      </div>`;
  }
}
