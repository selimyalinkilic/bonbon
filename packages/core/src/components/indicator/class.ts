import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { formatNumber } from '../../internal/intl.js';
import { toNumber } from '../../internal/number.js';

import { styles } from './indicator.styles.js';

/**
 * A count or a dot on the corner of something else, such as a button or a picture.
 *
 * @tag bb-indicator
 * @summary Count, dot or small badge on the corner of a button, a picture or a card.
 * @state idle
 * @testid-part base badge
 * @motion pop(when the count changes)
 * @since 0.1.0
 * @slot - What the badge sits on
 * @slot badge - Own badge instead of the count
 * @csspart base - The wrapper
 * @csspart badge - The count or the dot
 */
export class BbIndicator extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override properties = {
    count: { type: Number },
    max: { type: Number },
    dot: { type: Boolean, reflect: true },
    label: { type: String },
    placement: { type: String, reflect: true },
    round: { type: Boolean, reflect: true },
  };

  /** The number; nothing is shown for 0. */
  declare count: number;
  /** Highest number that is written out; above it `99+` is shown. */
  declare max: number;
  /** Shows a dot instead of a number. */
  declare dot: boolean;
  /** What is read instead of the bare number, for example `3 unread messages`. */
  declare label: string;
  /** Corner: `top-end`, `top-start`, `bottom-end` or `bottom-start`. */
  declare placement: 'top-end' | 'top-start' | 'bottom-end' | 'bottom-start';
  /** What it sits on is a circle, so the badge moves inwards onto its edge. */
  declare round: boolean;

  constructor() {
    super();
    this.count = 0;
    this.max = 99;
    this.dot = false;
    this.label = '';
    this.placement = 'top-end';
    this.round = false;
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.get('count') === undefined) return;
    const badge = this.renderRoot.querySelector<HTMLElement>('[part~="badge"]');
    if (!badge) return;
    badge.removeAttribute('data-popping');
    void badge.offsetWidth; // restart the animation
    badge.setAttribute('data-popping', '');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const count = toNumber(this.count, 0);
    const max = toNumber(this.max, 99);
    const lang = this.language;
    const text = count > max ? `${formatNumber(max, lang)}+` : formatNumber(count, lang);
    const shown = this.dot || count > 0;
    return html`<div part="base" data-testid=${testid('base')}>
      <slot></slot
      ><span class="corner"
        ><slot name="badge"
          >${
            shown
              ? html`<span part="badge" data-testid=${testid('badge')}
                  ><span aria-hidden=${ifDefined(this.label ? 'true' : undefined)}
                    >${this.dot ? nothing : text}</span
                  >${this.label ? html`<span class="sr">${this.label}</span>` : nothing}</span
                >`
              : nothing
          }</slot
        ></span
      >
    </div>`;
  }
}
