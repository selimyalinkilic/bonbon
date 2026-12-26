import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { strings } from './breadcrumbs.strings.js';
import { styles } from './breadcrumbs.styles.js';

/**
 * The way from the start page to this one.
 * Ana sayfadan bu sayfaya giden yol.
 *
 * @tag bb-breadcrumbs
 * @summary Breadcrumb navigation around your own links, with a button for the pages between when the way is long.
 * @state idle
 * @testid-part base more
 * @motion the line under a link fades in
 * @since 0.1.0
 * @slot - The links in order; the last one is the current page
 * @csspart base - The navigation landmark
 * @csspart more - The button that shows the pages between
 */
export class BbBreadcrumbs extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String },
    separator: { type: String, reflect: true },
    max: { type: Number, reflect: true },
    _folded: { state: true },
    _unfolded: { state: true },
  };

  /** Accessible name of the navigation. */
  declare label: string;
  /** Sign between two entries: `chevron`, `slash` or `dot`. */
  declare separator: 'chevron' | 'slash' | 'dot';
  /** Most entries shown; the ones after the first fold into a button (0 = show all). */
  declare max: number;
  declare _folded: boolean;
  declare _unfolded: boolean;

  constructor() {
    super();
    this.label = '';
    this.separator = 'chevron';
    this.max = 0;
    this._folded = false;
    this._unfolded = false;
  }

  readonly #sync = (): void => {
    const entries = [...this.children];
    const max = Math.max(2, Math.floor(this.max));
    const folded = this.max > 0 && !this._unfolded ? Math.max(0, entries.length - max) : 0;
    for (const [i, entry] of entries.entries()) {
      // The first one stands before the button, the others after it.
      if (i === 0 && folded > 0) entry.slot = 'first';
      else entry.removeAttribute('slot');
      entry.toggleAttribute('data-folded', i > 0 && i <= folded);
      if (i === entries.length - 1) entry.setAttribute('aria-current', 'page');
      else entry.removeAttribute('aria-current');
    }
    this._folded = folded > 0;
  };

  protected override willUpdate(): void {
    this.setState('idle');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.#sync();
  }

  readonly #unfold = async (): Promise<void> => {
    this._unfolded = true;
    await this.updateComplete;
    // The button is gone; the first page it held takes its place.
    (this.children[1] as HTMLElement | undefined)?.focus();
  };

  override render() {
    return html`<nav
      part="base"
      aria-label=${this.label || this.t('label')}
      data-testid=${ifDefined(this.testIdFor('base'))}
    >
      <slot name="first"></slot>
      ${
        this._folded
          ? html`<span class="more"
              ><button
                part="more"
                type="button"
                aria-label=${this.t('more')}
                data-testid=${ifDefined(this.testIdFor('more'))}
                @click=${this.#unfold}
              >
                …
              </button></span
            >`
          : nothing
      }
      <slot @slotchange=${this.#sync}></slot>
    </nav>`;
  }
}
