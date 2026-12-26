import { html, svg, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emit } from '../../internal/events.js';
import { formatNumber } from '../../internal/intl.js';
import { toNumber } from '../../internal/number.js';

import { pageList } from './pages.js';
import { strings } from './pagination.strings.js';
import { styles } from './pagination.styles.js';

/**
 * Steps through the pages of a list.
 * Uzun bir listenin sayfaları arasında gezinti.
 *
 * @tag bb-pagination
 * @summary Page navigation with previous and next, gaps for long lists, as buttons or real links.
 * @state idle
 * @testid-part base list previous next
 * @motion the new current page hops into place
 * @since 0.1.0
 * @csspart base - The navigation landmark
 * @csspart list - The row of pages
 * @csspart previous - The button or link to the page before
 * @csspart next - The button or link to the page after
 * @cssprop --bb-pagination-size - Height of the buttons
 * @fires {CustomEvent<{ page: number }>} bb-page-change - Cancelable; the user asked for another page
 */
export class BbPagination extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    page: { type: Number, reflect: true },
    total: { type: Number, reflect: true },
    around: { type: Number, reflect: true },
    href: { type: String },
    label: { type: String },
    size: { type: String, reflect: true },
    compact: { type: Boolean, reflect: true },
  };

  /** Current page, from 1. */
  declare page: number;
  /** Number of pages. */
  declare total: number;
  /** Pages shown on each side of the current one. */
  declare around: number;
  /** Makes real links: an address with `{page}` in it, for example `/news?page={page}`. */
  declare href: string;
  /** Accessible name of the navigation. */
  declare label: string;
  /** Size: `sm` or `md`. */
  declare size: 'sm' | 'md';
  /** Shows "3 / 20" between the arrows instead of the numbers. */
  declare compact: boolean;

  constructor() {
    super();
    this.page = 1;
    this.total = 1;
    this.around = 1;
    this.href = '';
    this.label = '';
    this.size = 'md';
    this.compact = false;
  }

  get #total(): number {
    return Math.max(1, Math.floor(toNumber(this.total, 1)));
  }

  get #page(): number {
    return Math.min(this.#total, Math.max(1, Math.floor(toNumber(this.page, 1))));
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  #go(event: Event, page: number): void {
    if (page < 1 || page > this.#total || page === this.#page) {
      event.preventDefault();
      return;
    }
    // A new tab or window leaves this list where it is.
    const { ctrlKey, metaKey, shiftKey } = event as MouseEvent;
    if (this.href && (ctrlKey || metaKey || shiftKey)) return;
    if (emit(this, 'bb-page-change', { page }, { cancelable: true })) this.page = page;
    else event.preventDefault();
  }

  #item(page: number, content: unknown, name: string, part?: string): TemplateResult {
    const off = page < 1 || page > this.#total;
    const current = !part && page === this.#page;
    const testid = ifDefined(part && this.testIdFor(part));
    const click = (event: Event) => this.#go(event, page);
    // Without an address at the ends: aria-disabled, so the focus is not lost on the last page.
    return this.href
      ? html`<a
          class="item"
          part=${ifDefined(part)}
          role=${ifDefined(off ? 'link' : undefined)}
          href=${ifDefined(off ? undefined : this.href.replace('{page}', String(page)))}
          tabindex=${ifDefined(off ? '0' : undefined)}
          aria-label=${name}
          aria-current=${ifDefined(current ? 'page' : undefined)}
          aria-disabled=${ifDefined(off ? 'true' : undefined)}
          data-testid=${testid}
          @click=${click}
          >${content}</a
        >`
      : html`<button
          class="item"
          part=${ifDefined(part)}
          type="button"
          aria-label=${name}
          aria-current=${ifDefined(current ? 'page' : undefined)}
          aria-disabled=${ifDefined(off ? 'true' : undefined)}
          data-testid=${testid}
          @click=${click}
        >
          ${content}
        </button>`;
  }

  override render() {
    const page = this.#page;
    const total = this.#total;
    const number = (n: number) => formatNumber(n, this.language);
    const arrow = (path: string) =>
      html`<svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>`;
    const around = Math.max(0, Math.floor(toNumber(this.around, 1)));
    const middle = this.compact
      ? html`<li class="of" aria-current="page">
          ${this.t('of').replace('{n}', number(page)).replace('{total}', number(total))}
        </li>`
      : pageList(page, total, around).map((n) =>
          n === 0
            ? html`<li class="gap" aria-hidden="true">…</li>`
            : html`<li>${this.#item(n, number(n), this.t('page').replace('{n}', number(n)))}</li>`,
        );
    return html`<nav
      part="base"
      aria-label=${this.label || this.t('label')}
      data-testid=${ifDefined(this.testIdFor('base'))}
    >
      <ul part="list" data-testid=${ifDefined(this.testIdFor('list'))}>
        <li>${this.#item(page - 1, arrow('M15 5l-7 7 7 7'), this.t('previous'), 'previous')}</li>
        ${middle}
        <li>${this.#item(page + 1, arrow('M9 5l7 7-7 7'), this.t('next'), 'next')}</li>
      </ul>
    </nav>`;
  }
}
