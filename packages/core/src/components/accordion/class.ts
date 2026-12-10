import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emit } from '../../internal/events.js';
import { uniqueId } from '../../internal/id.js';
import { springSize } from '../../motion/primitives/spring-size.js';
import '../icon/index.js';

import { strings } from './accordion.strings.js';
import { groupStyles, itemStyles } from './accordion.styles.js';

const LEVELS = new Set([2, 3, 4, 5, 6]);

/**
 * A stack of accordion items; with `exclusive` only one item stays open at a time.
 * Başlığa basınca içeriği yaylanarak açan öğelerin kapsayıcısı.
 *
 * @tag bb-accordion
 * @summary Group of accordion items, optionally exclusive.
 * @state idle
 * @testid-part base
 * @motion spring-size (items)
 * @since 0.1.0
 * @slot - The `bb-accordion-item` elements
 * @csspart base - The wrapper of the items
 */
export class BbAccordion extends BonbonElement {
  static override styles = [BonbonElement.styles, groupStyles];
  static override strings = strings;
  static override properties = {
    exclusive: { type: Boolean, reflect: true },
  };

  /** Only one item stays open; opening an item closes the others. Uses native `<details name>`. */
  declare exclusive: boolean;

  readonly #groupName = uniqueId('bb-acc');

  constructor() {
    super();
    this.exclusive = false;
    if (!isServer) this.addEventListener('bb-toggle', this.#onToggle);
  }

  get #items(): BbAccordionItem[] {
    return Array.from(this.children).filter(
      (el): el is BbAccordionItem => el.localName === 'bb-accordion-item',
    );
  }

  /**
   * Each item has its own shadow root, and native `<details name>` only groups inside one tree.
   * So the group hands every item the same `name` (kept on the inner details) and closes the
   * other items itself when one opens.
   */
  readonly #onToggle = (event: Event): void => {
    if (!this.exclusive) return;
    const target = event.target as Element | null;
    const detail = (event as CustomEvent<{ open: boolean }>).detail;
    if (!detail?.open || target?.localName !== 'bb-accordion-item') return;
    for (const item of this.#items) {
      if (item !== target && item.open) item.open = false;
    }
  };

  readonly #sync = (): void => {
    const items = this.#items;
    let seen = false;
    for (const item of items) {
      item.name = this.exclusive ? this.#groupName : '';
      if (this.exclusive && item.open) {
        if (seen) item.open = false;
        seen = true;
      }
    }
  };

  protected override willUpdate(): void {
    this.setState('idle'); // static group; `exclusive` is its own attribute
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('exclusive')) this.#sync();
  }

  override render() {
    return html`<div part="base" data-testid=${ifDefined(this.testIdFor('base'))}>
      <slot @slotchange=${this.#sync}></slot>
    </div>`;
  }
}

/**
 * One collapsible section: a native `details` and `summary` inside a heading of the right level.
 * Tek bir açılır bölüm: başlık seviyesi doğru, yerel `details` üzerinde.
 *
 * @tag bb-accordion-item
 * @summary Collapsible section with a heading, indicator and spring-open content.
 * @state open | closed
 * @testid-part details summary heading indicator content
 * @motion spring-size, fade-slide(content), rotate(indicator)
 * @since 0.1.0
 * @attr {boolean} disabled - Keeps the section as it is and removes it from the tab order
 * @slot summary - The heading text (a question or a short name, not a call to action)
 * @slot - The content shown when open
 * @csspart details - The native details element
 * @csspart summary - The native summary, the toggle
 * @csspart heading - The heading wrapper (a native `h2` to `h6`)
 * @csspart indicator - The plus icon that turns into a cross
 * @csspart content - The panel
 * @cssprop --bb-accordion-padding-inline - Inline padding of summary and content
 * @fires {CustomEvent<{ open: boolean }>} bb-toggle - Fired after the item opened or closed
 */
export class BbAccordionItem extends BonbonElement {
  static override styles = [BonbonElement.styles, springSize, itemStyles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties = {
    open: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    headingLevel: { type: Number, attribute: 'heading-level', reflect: true },
    name: { type: String },
  };

  /** Whether the content is shown. */
  declare open: boolean;
  /** Disables the toggle. */
  declare disabled: boolean;
  /** Level of the heading around the summary, 2 to 6 (default 3). */
  declare headingLevel: number;
  /** Native `details` group name; set by an exclusive `bb-accordion`. */
  declare name: string;

  constructor() {
    super();
    this.open = false;
    this.disabled = false;
    this.headingLevel = 3;
    this.name = '';
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open')) this.setState(this.open ? 'open' : 'closed');
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('open') && changed.get('open') !== undefined) {
      const details = this.renderRoot.querySelector('details');
      if (details) {
        void this.markAnimating(
          Promise.allSettled(details.getAnimations({ subtree: true }).map((a) => a.finished)),
        );
      }
    }
  }

  readonly #onToggle = (event: Event): void => {
    const details = event.currentTarget as HTMLDetailsElement;
    if (details.open === this.open) return;
    this.open = details.open;
    emit(this, 'bb-toggle', { open: this.open });
  };

  readonly #onSummaryClick = (event: Event): void => {
    if (this.disabled) event.preventDefault();
  };

  /** A native heading of the requested level (html-validate prefers it over role="heading"). */
  #heading(level: number, testid: unknown) {
    const slot = html`<slot name="summary"></slot>`;
    switch (level) {
      case 2:
        return html`<h2 part="heading" data-testid=${testid as string | undefined}>${slot}</h2>`;
      case 4:
        return html`<h4 part="heading" data-testid=${testid as string | undefined}>${slot}</h4>`;
      case 5:
        return html`<h5 part="heading" data-testid=${testid as string | undefined}>${slot}</h5>`;
      case 6:
        return html`<h6 part="heading" data-testid=${testid as string | undefined}>${slot}</h6>`;
      default:
        return html`<h3 part="heading" data-testid=${testid as string | undefined}>${slot}</h3>`;
    }
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const level = LEVELS.has(this.headingLevel) ? this.headingLevel : 3;
    return html`<details
      part="details"
      name=${ifDefined(this.name || undefined)}
      ?open=${this.open}
      data-testid=${testid('details')}
      @toggle=${this.#onToggle}
    >
      <summary
        part="summary"
        aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}
        tabindex=${ifDefined(this.disabled ? '-1' : undefined)}
        data-testid=${testid('summary')}
        @click=${this.#onSummaryClick}
      >
        ${this.#heading(level, testid('heading'))}
        <span part="indicator" aria-hidden="true" data-testid=${testid('indicator')}
          ><bb-icon name="plus" size="md"></bb-icon
        ></span>
      </summary>
      <div part="content" data-testid=${testid('content')}><slot></slot></div>
    </details>`;
  }
}
