import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emit } from '../../internal/events.js';
import { toNumber } from '../../internal/number.js';

import { strings } from './scrollspy.strings.js';
import { styles } from './scrollspy.styles.js';

/** The box the section scrolls in, or the page. */
const scrollerOf = (el: Element): Element => {
  for (let box = el.parentElement; box; box = box.parentElement)
    if (
      box !== document.body &&
      box.scrollHeight > box.clientHeight &&
      /auto|scroll/.test(getComputedStyle(box).overflowY)
    )
      return box;
  return document.scrollingElement ?? document.documentElement;
};

/**
 * Contents of a page. It marks the section that is being read.
 *
 * @tag bb-scrollspy
 * @summary Table of contents that follows the page: the link of the section on the screen is marked.
 * @state idle
 * @testid-part base bar
 * @motion the bar slides to the current link
 * @since 0.1.0
 * @slot - Links to the sections, such as `<a href="#prices">`; `data-level="2"` moves one in
 * @csspart base - The navigation landmark
 * @csspart bar - The mark beside the current link
 * @fires {CustomEvent<{ id: string }>} bb-reach - Another section is being read
 */
export class BbScrollspy extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String },
    offset: { type: Number },
  };

  /** Name of the navigation. */
  declare label: string;
  /** Distance from the top at which a section counts as being read, in pixels. */
  declare offset: number;

  #current: HTMLAnchorElement | undefined;
  /** A link the user chose; it stays the current one until they scroll themselves. */
  #chosen: HTMLAnchorElement | undefined;
  #frame = 0;
  #listening: AbortController | undefined;

  constructor() {
    super();
    this.label = '';
    this.offset = 96;
    if (!isServer) this.addEventListener('click', this.#onClick);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer) return;
    this.#listening = new AbortController();
    const options = { passive: true, signal: this.#listening.signal };
    // Capture: the scroll event of a box inside the page does not bubble.
    document.addEventListener('scroll', this.#later, { ...options, capture: true });
    addEventListener('resize', this.#later, options);
    for (const type of ['wheel', 'touchmove', 'keydown'])
      addEventListener(type, () => (this.#chosen = undefined), options);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#listening?.abort();
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.#look();
  }

  readonly #later = (): void => {
    this.#frame ||= requestAnimationFrame(() => {
      this.#frame = 0;
      this.#look();
    });
  };

  #sections(): { link: HTMLAnchorElement; section: Element }[] {
    return [...this.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')].flatMap((link) => {
      let id = link.hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // Not encoded: it is the id as it stands.
      }
      const section = document.getElementById(id);
      return section && section.getClientRects().length > 0 ? [{ link, section }] : [];
    });
  }

  readonly #look = (): void => {
    const all = this.#sections();
    if (all.length === 0) return;
    let found = all[0]!;
    const box = scrollerOf(found.section);
    const page = box === document.scrollingElement;
    const top = page ? 0 : box.getBoundingClientRect().top;
    const line = top + toNumber(this.offset, 96) + 1;
    for (const one of all) if (one.section.getBoundingClientRect().top <= line) found = one;
    // The last sections may be too short to ever reach the line.
    if (box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 1)
      found = all.at(-1)!;
    const link = all.find((one) => one.link === this.#chosen)?.link ?? found.link;
    this.#mark(link, link === found.link ? found.section.id : '');
  };

  #mark(link: HTMLAnchorElement, id: string): void {
    const bar = this.renderRoot.querySelector<HTMLElement>('[part~="bar"]');
    bar?.style.setProperty('--_top', `${link.offsetTop}px`);
    bar?.style.setProperty('--_size', `${link.offsetHeight}px`);
    if (link === this.#current && link.hasAttribute('aria-current')) return;
    const first = !this.#current;
    this.#current = link;
    for (const other of this.querySelectorAll('a[aria-current]'))
      if (other !== link) other.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'location');
    if (!first) emit(this, 'bb-reach', { id: id || decodeURIComponent(link.hash.slice(1)) });
  }

  readonly #onClick = (event: Event): void => {
    const link = (event.target as Element | null)?.closest?.('a');
    if (!link || !this.#sections().some((one) => one.link === link)) return;
    this.#chosen = link;
    this.#later();
  };

  override render() {
    return html`<nav
      part="base"
      aria-label=${this.label || this.t('label')}
      data-testid=${ifDefined(this.testIdFor('base'))}
    >
      <span part="bar" aria-hidden="true" data-testid=${ifDefined(this.testIdFor('bar'))}></span>
      <slot @slotchange=${this.#later}></slot>
    </nav>`;
  }
}
