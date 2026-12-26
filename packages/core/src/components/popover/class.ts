import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { Popup } from '../../internal/popup.js';

import { strings } from './popover.strings.js';
import { styles } from './popover.styles.js';

/**
 * A small panel that opens next to its button and holds any content.
 * Düğmesinin yanında açılan, içine her şey konabilen küçük panel.
 *
 * @tag bb-popover
 * @summary Non-modal panel anchored to its trigger, closed by Escape, a click elsewhere or tabbing out.
 * @state open | closed
 * @testid-part anchor popover
 * @motion pops from the side of the trigger (scale and a small step), exit is a short fade
 * @since 0.1.0
 * @attr {boolean} open - Shows the popover
 * @attr {string} placement - bottom-start | bottom | bottom-end | top-start | top | top-end | left | right
 * @attr {string} label - Accessible name of the popover; the text of the trigger when empty
 * @slot trigger - The button that opens the popover
 * @slot - The content
 * @csspart anchor - The wrapper around the trigger that the popover is placed against
 * @csspart popover - The surface that holds the content
 * @cssprop --bb-popover-max-inline-size - Widest the popover may grow
 * @cssprop --bb-popover-padding - Inner padding
 * @fires {CustomEvent<undefined>} bb-open - The popover opened
 * @fires {CustomEvent<undefined>} bb-close - The popover closed
 */
export class BbPopover extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    open: { type: Boolean, reflect: true },
    placement: { type: String, reflect: true },
    label: { type: String },
    _name: { state: true },
  };

  /** Whether the popover is shown. */
  declare open: boolean;
  /** Where it opens; it flips when there is no room. */
  declare placement:
    'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'top-end' | 'left' | 'right';
  /** Accessible name of the popover; the text of the trigger when empty. */
  declare label: string;
  declare _name: string;

  readonly #popup = new Popup(this, {
    surface: 'popover',
    haspopup: 'dialog',
    onTrigger: () => this.show(),
    focusInside: () => this.#focusInside(),
  });

  constructor() {
    super();
    this.open = false;
    this.placement = 'bottom-start';
    this.label = '';
    this._name = '';
    if (isServer) return;
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusout', this.#onFocusOut);
    this.addEventListener('command', this.#onCommand);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#popup.disconnect();
  }

  /** Open the popover; the focus goes inside. */
  show(): void {
    this.open = true;
  }

  /** Close the popover; the focus returns to the trigger if it was inside. */
  close(): void {
    this.#popup.close();
  }

  readonly #syncTrigger = (): void => {
    if (isServer) return;
    this._name = this.#popup.triggerName;
    void this.#popup.syncTrigger();
  };

  #focusInside(): void {
    const wanted = this.querySelector<HTMLElement>('[autofocus]');
    (wanted ?? this.#popup.surface)?.focus({ preventScroll: true });
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    // A list or menu inside handles its own Escape first.
    if (event.key !== 'Escape' || event.defaultPrevented || !this.open) return;
    event.preventDefault();
    event.stopPropagation();
    this.close();
  };

  readonly #onFocusOut = (event: FocusEvent): void => {
    // Null when the window loses the focus or the click hit nothing focusable: not a move.
    const to = event.relatedTarget;
    if (this.open && to instanceof Node && !this.contains(to)) this.open = false;
  };

  readonly #onCommand = (event: Event & { command?: string }): void => {
    if (event.target !== this) return;
    if (event.command === '--show') this.show();
    else if (event.command === '--close') this.close();
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open')) this.setState(this.open ? 'open' : 'closed');
  }

  protected override firstUpdated(): void {
    if (isServer) return;
    this.#popup.connect();
    // In server markup the slot is filled before anyone hears of it.
    this.#syncTrigger();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (isServer || !changed.has('open') || !this.#popup.sync()) return;
    void this.trackMotion();
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const name = this.label || this.ariaLabel || this._name || this.t('label');
    return html`<span part="anchor" data-testid=${testid('anchor')}
        ><slot name="trigger" @slotchange=${this.#syncTrigger}></slot
      ></span>
      <div
        part="popover"
        popover="auto"
        role="dialog"
        tabindex="-1"
        aria-label=${name}
        data-testid=${testid('popover')}
      >
        <slot></slot>
      </div>`;
  }
}
