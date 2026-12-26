import { html, isServer } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { itemStyles, styles } from './list.styles.js';

/**
 * One row of a `bb-list`: text, a link with `href`, or a button with `interactive`.
 *
 * @tag bb-list-item
 * @summary Row with an icon or picture, a title, a description and room for a control at the end.
 * @state idle
 * @testid-part base row description
 * @motion background fade
 * @since 0.1.0
 * @slot - The title
 * @slot start - Icon or picture before the text
 * @slot description - Second line, when it needs markup
 * @slot end - After the text and outside the link: a badge, a switch or a button
 * @csspart base - The wrapper
 * @csspart row - The link, the button or the plain row
 * @csspart description - The second line
 */
export class BbListItem extends BonbonElement {
  static override styles = [BonbonElement.styles, itemStyles];
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override properties = {
    href: { type: String, reflect: true },
    interactive: { type: Boolean, reflect: true },
    description: { type: String },
    current: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  /** Address; the row is a link. */
  declare href: string;
  /** The row is a button; listen to `click`. */
  declare interactive: boolean;
  /** Second line. */
  declare description: string;
  /** This row is the open one. */
  declare current: boolean;
  /** A link or button that cannot be used. */
  declare disabled: boolean;

  constructor() {
    super();
    this.href = '';
    this.interactive = false;
    this.description = '';
    this.current = false;
    this.disabled = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Client only: the SSR markup carries no role on a custom element.
    if (!isServer && !this.hasAttribute('role')) this.setAttribute('role', 'listitem');
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const current = ifDefined(this.current ? 'true' : undefined);
    const inner = html`<slot name="start"></slot
      ><span class="text"
        ><span class="title"><slot></slot></span
        ><span part="description" data-testid=${testid('description')}
          ><slot name="description">${this.description}</slot></span
        ></span
      >`;
    const row =
      this.href && !this.disabled
        ? html`<a part="row" href=${this.href} aria-current=${current} data-testid=${testid('row')}
            >${inner}</a
          >`
        : this.href || this.interactive
          ? html`<button
              part="row"
              type="button"
              ?disabled=${this.disabled}
              aria-current=${current}
              data-testid=${testid('row')}
            >
              ${inner}
            </button>`
          : html`<div part="row" aria-current=${current} data-testid=${testid('row')}>
              ${inner}
            </div>`;
    return html`<div part="base" data-testid=${testid('base')}>
      ${row}<slot name="end"></slot>
    </div>`;
  }
}

/**
 * Rows below each other with a line between them.
 *
 * @tag bb-list
 * @summary Framed or plain list of rows that can be text, links or buttons.
 * @state idle
 * @testid-part base
 * @motion none
 * @since 0.1.0
 * @slot - The `bb-list-item` elements
 * @csspart base - The list
 */
export class BbList extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override properties = {
    label: { type: String },
    plain: { type: Boolean, reflect: true },
  };

  /** Accessible name of the list. */
  declare label: string;
  /** No frame around the rows, for a list inside a card. */
  declare plain: boolean;

  constructor() {
    super();
    this.label = '';
    this.plain = false;
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  override render() {
    return html`<div
      part="base"
      role=${ifDefined(this.served ? undefined : 'list')}
      aria-label=${ifDefined((!this.served && this.label) || undefined)}
      data-testid=${ifDefined(this.testIdFor('base'))}
    >
      <slot></slot>
    </div>`;
  }
}
