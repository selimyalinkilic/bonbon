import { html, isServer, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitLifecycle } from '../../internal/events.js';

import { strings } from './navbar.strings.js';
import { styles } from './navbar.styles.js';

/**
 * The bar at the top of a site: logo, links and what stands at the end. Where there is no room,
 * the links fold into a button.
 *
 * @tag bb-navbar
 * @summary Site header with a logo, links and actions; the links fold into a menu button when it is narrow.
 * @state open | closed
 * @testid-part base brand toggle links end
 * @motion the lines of the button turn into a cross, the links fade in
 * @since 0.1.0
 * @slot - The links; mark the open page with `aria-current="page"`
 * @slot brand - Logo or name of the site
 * @slot end - Buttons at the end; they stay when the links fold
 * @csspart base - The bar
 * @csspart brand - The place of the logo
 * @csspart toggle - The button that shows the links when the bar is narrow
 * @csspart links - The navigation landmark
 * @csspart end - The place of the buttons
 * @fires {CustomEvent<undefined>} bb-open - The folded links were shown
 * @fires {CustomEvent<undefined>} bb-close - The folded links were hidden
 */
export class BbNavbar extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String },
    open: { type: Boolean, reflect: true },
    sticky: { type: Boolean, reflect: true },
    floating: { type: Boolean, reflect: true },
  };

  /** Name of the navigation. */
  declare label: string;
  /** The folded links are shown; without effect while there is room for them. */
  declare open: boolean;
  /** Stays at the top while the page scrolls. */
  declare sticky: boolean;
  /** A rounded bar with a shadow instead of a line across the page. */
  declare floating: boolean;

  constructor() {
    super();
    this.label = '';
    this.open = false;
    this.sticky = false;
    this.floating = false;
    if (isServer) return;
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('click', this.#onClick);
  }

  protected override willUpdate(): void {
    this.setState(this.open ? 'open' : 'closed');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has('open') && (this.open || changed.get('open')))
      emitLifecycle(this, this.open ? 'bb-open' : 'bb-close');
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.open || event.defaultPrevented) return;
    this.open = false;
    this.renderRoot.querySelector<HTMLElement>('[part~="toggle"]')?.focus();
  };

  /** Whoever chose a page wants to see it. */
  readonly #onClick = (event: Event): void => {
    if ((event.target as Element | null)?.closest?.('a')) this.open = false;
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<div class="box">
      <div part="base" data-testid=${testid('base')}>
        <div part="brand" data-testid=${testid('brand')}><slot name="brand"></slot></div>
        <button
          part="toggle"
          type="button"
          aria-expanded=${this.open ? 'true' : 'false'}
          aria-controls="links"
          aria-label=${this.t('toggle')}
          data-testid=${testid('toggle')}
          @click=${() => (this.open = !this.open)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            ${svg`<path d="M4 8h16"></path><path d="M4 16h16"></path>`}
          </svg>
        </button>
        <nav
          part="links"
          id="links"
          aria-label=${this.label || this.t('label')}
          data-testid=${testid('links')}
        >
          <slot></slot>
        </nav>
        <div part="end" data-testid=${testid('end')}><slot name="end"></slot></div>
      </div>
    </div>`;
  }
}
