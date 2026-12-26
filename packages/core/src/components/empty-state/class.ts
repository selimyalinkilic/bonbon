import { html, svg } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { styles } from './empty-state.styles.js';

const TRAY = 'M4 13l3-8h10l3 8v6H4zM4 13h5a3 3 0 006 0h5';

/**
 * What a list says while there is nothing in it.
 *
 * @tag bb-empty-state
 * @summary Picture, heading, text and actions for a place that has nothing to show yet.
 * @state idle
 * @testid-part base picture heading text actions
 * @motion none
 * @since 0.1.0
 * @slot - The text: why it is empty and what to do
 * @slot picture - Replaces the picture, for example with a `bb-sticker`
 * @slot heading - Heading; use an `h2` or `h3` when the page needs one
 * @slot actions - Buttons
 * @csspart base - The wrapper
 * @csspart picture - The picture
 * @csspart heading - The heading
 * @csspart text - The text
 * @csspart actions - The row of buttons
 */
export class BbEmptyState extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override properties = {
    heading: { type: String },
    size: { type: String, reflect: true },
    framed: { type: Boolean, reflect: true },
  };

  /** Heading; the slot of the same name takes markup. */
  declare heading: string;
  /** Size: `sm` for a card or a menu, `md`, or `lg` for a whole page. */
  declare size: 'sm' | 'md' | 'lg';
  /** Draws a dashed line around it. */
  declare framed: boolean;

  constructor() {
    super();
    this.heading = '';
    this.size = 'md';
    this.framed = false;
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<div part="base" data-testid=${testid('base')}>
      <div part="picture" data-testid=${testid('picture')}>
        <slot name="picture"
          ><span class="disc"
            ><svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${TRAY}></path>`}</svg></span
          ></slot
        >
      </div>
      <div part="heading" data-testid=${testid('heading')}>
        <slot name="heading">${this.heading}</slot>
      </div>
      <div part="text" data-testid=${testid('text')}><slot></slot></div>
      <div part="actions" data-testid=${testid('actions')}><slot name="actions"></slot></div>
    </div>`;
  }
}
