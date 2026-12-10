import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { lift } from '../../motion/primitives/lift.js';
import { press } from '../../motion/primitives/press.js';

import { strings } from './card.strings.js';
import { styles } from './card.styles.js';

/**
 * A content card. Interactive cards use the block-link pattern: one primary link, stretched over
 * the whole card, so nested buttons keep working and the card has a single tab stop.
 * Bir içeriği toplayan kart; etkileşimli kartta tek bir ana bağlantı tüm kartı kaplar.
 *
 * @tag bb-card
 * @summary Article card with media, header, body and footer; optionally one block link.
 * @state idle
 * @testid-part base media header body footer
 * @motion lift, press (interactive only)
 * @since 0.1.0
 * @attr {string} accent - Fills the header band with a pastel (`lilac`, `mint`, `peach`, `sky`, `butter`, `pink`)
 * @slot media - Image or illustration at the top
 * @slot eyebrow - Small label above the heading
 * @slot heading - The card title (a heading element); it names the primary link
 * @slot - The body
 * @slot footer - Actions; nested buttons stay clickable above the block link
 * @csspart base - The article
 * @csspart media - Wrapper of the media slot
 * @csspart header - The header band (eyebrow and heading)
 * @csspart body - The body
 * @csspart footer - Wrapper of the footer slot
 * @cssprop --bb-card-padding - Padding of header, body and footer
 */
export class BbCard extends BonbonElement {
  static override styles = [BonbonElement.styles, lift, press, styles];
  static override strings = strings;
  static override properties = {
    interactive: { type: Boolean, reflect: true },
    elevation: { type: String, reflect: true },
    href: { type: String, reflect: true },
    _hasMedia: { state: true },
    _hasFooter: { state: true },
  };

  /**
   * The whole card acts as one control. With `href` the card renders the link itself; without it,
   * put one `a` or `button` directly in the `heading` slot.
   */
  declare interactive: boolean;
  /** Shadow depth: `rest` (hard shadow) or `flat`. */
  declare elevation: 'flat' | 'rest';
  /** Target of the primary link; implies `interactive`. */
  declare href: string;
  declare _hasMedia: boolean;
  declare _hasFooter: boolean;

  protected override willUpdate(): void {
    this.setState('idle'); // static; the vocabulary has no other value
  }

  constructor() {
    super();
    this.interactive = false;
    this.elevation = 'rest';
    this.href = '';
    this._hasMedia = false;
    this._hasFooter = false;
  }

  #occupied(event: Event): boolean {
    return (event.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const heading = html`<slot name="heading"></slot>`;
    return html`<article part="base" data-testid=${testid('base')}>
      <div part="media" ?hidden=${!this._hasMedia} data-testid=${testid('media')}>
        <slot name="media" @slotchange=${(e: Event) => (this._hasMedia = this.#occupied(e))}></slot>
      </div>
      <div part="header" data-testid=${testid('header')}>
        <slot name="eyebrow"></slot>
        ${this.href ? html`<a part="link" href=${this.href}>${heading}</a>` : heading}
      </div>
      <div part="body" data-testid=${testid('body')}><slot></slot></div>
      <div part="footer" ?hidden=${!this._hasFooter} data-testid=${testid('footer')}>
        <slot
          name="footer"
          @slotchange=${(e: Event) => (this._hasFooter = this.#occupied(e))}
        ></slot>
      </div>
    </article>`;
  }
}
