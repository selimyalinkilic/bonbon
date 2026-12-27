import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { toNumber } from '../../internal/number.js';
import { Popup } from '../../internal/popup.js';
import { styles as popoverStyles } from '../popover/popover.styles.js';

import { strings } from './hover-card.strings.js';
import { styles } from './hover-card.styles.js';

/**
 * Shows a look at what is behind a link while the pointer or the focus rests on it.
 *
 * @tag bb-hover-card
 * @summary Preview beside a link or button that opens on hover and focus; its content can be reached and used.
 * @state open | closed
 * @testid-part anchor popover
 * @motion that of bb-popover
 * @since 0.1.0
 * @slot trigger - The link or button
 * @slot - The content of the card
 * @csspart anchor - The wrapper around the trigger that the card is placed against
 * @csspart popover - The card
 * @cssprop --bb-popover-max-inline-size - Widest the card may grow
 * @cssprop --bb-popover-padding - Inner padding
 * @fires {CustomEvent<undefined>} bb-open - The card opened, a moment to load what it shows
 * @fires {CustomEvent<undefined>} bb-close - The card closed
 */
export class BbHoverCard extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, popoverStyles, styles];
  static override strings = strings;
  static override properties = {
    open: { type: Boolean, reflect: true },
    placement: { type: String, reflect: true },
    label: { type: String },
    delay: { type: Number },
    hideDelay: { type: Number, attribute: 'hide-delay' },
    disabled: { type: Boolean, reflect: true },
    _name: { state: true },
  };

  /** Whether the card is shown. */
  declare open: boolean;
  /** Where it opens; it flips when there is no room. */
  declare placement:
    'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'top-end' | 'left' | 'right';
  /** Accessible name of the card; the text of the trigger when empty. */
  declare label: string;
  /** Milliseconds the pointer rests on the trigger before the card opens. */
  declare delay: number;
  /** Milliseconds it stays after the pointer left, the time to reach the card. */
  declare hideDelay: number;
  /** The card never opens. */
  declare disabled: boolean;
  declare _name: string;

  readonly #popup = new Popup(this, { surface: 'popover', focusInside: () => undefined });
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.open = false;
    this.placement = 'bottom-start';
    this.label = '';
    this.delay = 400;
    this.hideDelay = 250;
    this.disabled = false;
    this._name = '';
    if (isServer) return;
    this.addEventListener('focusin', this.#onFocusIn);
    this.addEventListener('focusout', this.#onFocusOut);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.#timer);
    document.removeEventListener('keydown', this.#onKeydown);
    this.#popup.disconnect();
  }

  /** Open the card. */
  show(): void {
    this.#later(true, 0);
  }

  /** Close the card; the focus returns to the trigger if it was inside. */
  close(): void {
    clearTimeout(this.#timer);
    this.#popup.close();
  }

  #later(open: boolean, delay: number): void {
    clearTimeout(this.#timer);
    if (open === this.open || (open && this.disabled)) return;
    const wait = Math.max(0, toNumber(delay, 0));
    if (wait === 0) this.open = open;
    else this.#timer = setTimeout(() => (this.open = open), wait);
  }

  readonly #onEnter = (event: PointerEvent): void => {
    // A finger does not rest: there the trigger does what it does.
    if (event.pointerType !== 'touch') this.#later(true, this.delay);
  };

  readonly #onLeave = (event: PointerEvent): void => {
    // Somebody who reads or types in the card with the keyboard keeps it.
    if (event.pointerType !== 'touch' && !this.#popup.hasFocus())
      this.#later(false, this.hideDelay);
  };

  readonly #onFocusIn = (event: FocusEvent): void => {
    // Not after a click: the pointer is there and has its own delay.
    if ((event.target as Element).matches(':focus-visible')) this.#later(true, 0);
  };

  readonly #onFocusOut = (event: FocusEvent): void => {
    const to = event.relatedTarget;
    if (!(to instanceof Node) || !this.contains(to)) this.#later(false, 0);
  };

  /** On the document: with the pointer on it the focus is somewhere else. */
  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    this.close();
  };

  readonly #syncTrigger = (): void => {
    if (!isServer) this._name = this.#popup.triggerName;
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open')) this.setState(this.open ? 'open' : 'closed');
    if (changed.has('disabled') && this.disabled) this.#later(false, 0);
  }

  protected override firstUpdated(): void {
    if (isServer) return;
    this.#popup.connect();
    // In server markup the slot is filled before anyone hears of it.
    this.#syncTrigger();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (isServer || !changed.has('open') || !this.#popup.sync()) return;
    if (this.open) document.addEventListener('keydown', this.#onKeydown);
    else document.removeEventListener('keydown', this.#onKeydown);
    void this.trackMotion();
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<span
        part="anchor"
        data-testid=${testid('anchor')}
        @pointerenter=${this.#onEnter}
        @pointerleave=${this.#onLeave}
        ><slot name="trigger" @slotchange=${this.#syncTrigger}></slot
      ></span>
      <div
        part="popover"
        popover="manual"
        role="group"
        aria-label=${this.label || this.ariaLabel || this._name || this.t('label')}
        data-testid=${testid('popover')}
        @pointerenter=${this.#onEnter}
        @pointerleave=${this.#onLeave}
      >
        <slot></slot>
      </div>`;
  }
}
