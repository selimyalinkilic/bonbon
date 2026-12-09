import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { strings } from './badge.strings.js';
import { styles } from './badge.styles.js';

/**
 * A small status label. The status is always spelled in text; color only supports it.
 * Durumu her zaman yazıyla söyleyen küçük etiket; renk yalnızca destekler.
 *
 * @tag bb-badge
 * @summary Static status pill with optional dot, pulse and live announcement.
 * @state idle
 * @testid-part base dot
 * @motion pop(on content change), pulse(dot)
 * @since 0.1.0
 * @attr {boolean} live - Announces content changes politely (`role="status"`)
 * @slot - The visible text (spell the status, for example "Hata: ödeme alınamadı")
 * @slot start - Icon before the text
 * @csspart base - The pill
 * @csspart dot - The status dot
 * @cssprop --bb-badge-bg - Background of the pill
 */
export class BbBadge extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    dot: { type: Boolean, reflect: true },
    pulse: { type: Boolean, reflect: true },
    live: { type: Boolean, reflect: true },
  };

  /** Look: `accent`, `neutral`, `info`, `success`, `warning` or `error`. */
  declare variant: 'accent' | 'neutral' | 'info' | 'success' | 'warning' | 'error';
  /** Size: `sm` or `md`. */
  declare size: 'sm' | 'md';
  /** Shows a status dot before the text. */
  declare dot: boolean;
  /** Animates a ring around the dot (implies `dot`); still under reduced motion. */
  declare pulse: boolean;
  /** Gives the pill `role="status"` so changes are announced. */
  declare live: boolean;

  #ready = false;

  protected override willUpdate(): void {
    this.setState('idle'); // static; the vocabulary has no other value
  }

  constructor() {
    super();
    this.variant = 'accent';
    this.size = 'md';
    this.dot = false;
    this.pulse = false;
    this.live = false;
  }

  /** A short pop when the content changes after the first render. */
  #onSlotChange = (): void => {
    if (!this.#ready) {
      this.#ready = true;
      return;
    }
    const base = this.renderRoot.querySelector<HTMLElement>('[part~="base"]');
    if (!base) return;
    base.removeAttribute('data-popping');
    void base.offsetWidth; // restart the animation
    base.setAttribute('data-popping', '');
  };

  #onAnimationEnd = (event: AnimationEvent): void => {
    if (event.animationName === 'bb-badge-pop') {
      (event.currentTarget as HTMLElement).removeAttribute('data-popping');
    }
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<span
      part="base"
      role=${ifDefined(this.live ? 'status' : undefined)}
      data-testid=${testid('base')}
      @animationend=${this.#onAnimationEnd}
      >${
        this.dot || this.pulse
          ? html`<span part="dot" aria-hidden="true" data-testid=${testid('dot')}></span>`
          : nothing
      }<slot name="start"></slot><slot @slotchange=${this.#onSlotChange}></slot
    ></span>`;
  }
}
