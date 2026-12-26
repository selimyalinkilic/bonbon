import { html, isServer, nothing, svg, type PropertyValues, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emit, emitChange } from '../../internal/events.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import type { Strings } from '../../internal/i18n.js';
import { Popup } from '../../internal/popup.js';
import { RovingFocus } from '../../internal/roving-focus.js';
import { Typeahead } from '../../internal/typeahead.js';

import { strings } from './menu.strings.js';
import { itemStyles, styles } from './menu.styles.js';

/** The elements that hold items. */
const MENUS = 'bb-menu, bb-context-menu';

/**
 * One action of a `bb-menu`; the menu owns focus and keyboard.
 * Menüdeki eylemlerden biri.
 *
 * @tag bb-menu-item
 * @summary Action (role menuitem) of a bb-menu, or a setting that turns on and off with type checkbox.
 * @state idle | checked | unchecked
 * @testid-part item check
 * @motion check draws on, background fade
 * @since 0.1.0
 * @model checked (input, change)
 * @attr {string} value - Reported by `bb-choose`
 * @attr {string} type - normal | checkbox
 * @attr {boolean} checked - A checkbox item is on
 * @attr {string} variant - default | danger
 * @attr {boolean} disabled - The item cannot be chosen
 * @slot - The item label
 * @slot start - Content before the label, such as an icon
 * @slot end - Content after the label, such as a keyboard shortcut
 * @csspart item - The row
 * @csspart check - The check mark of a checkbox item
 * @fires {Event} input - A checkbox item was turned on or off by the user
 * @fires {Event} change - A checkbox item was turned on or off by the user
 */
export class BbMenuItem extends BonbonElement {
  static override styles = [BonbonElement.styles, itemStyles];
  static override properties = {
    value: { type: String },
    type: { type: String, reflect: true },
    checked: { type: Boolean, reflect: true },
    variant: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  /** Reported by `bb-choose`. */
  declare value: string;
  /** A `checkbox` item turns on and off. */
  declare type: 'normal' | 'checkbox';
  /** Whether a checkbox item is on. */
  declare checked: boolean;
  /** `danger` marks an action that removes something. */
  declare variant: 'default' | 'danger';
  declare disabled: boolean;

  constructor() {
    super();
    this.value = '';
    this.type = 'normal';
    this.checked = false;
    this.variant = 'default';
    this.disabled = false;
  }

  /** The visible text (the `start` and `end` slots are not part of it). */
  get label(): string {
    let text = '';
    for (const node of this.childNodes) {
      // A comment's textContent is its own data: Lit leaves a `?lit$...$` marker per binding.
      if (node.nodeType === Node.COMMENT_NODE) continue;
      if (node instanceof Element && node.slot) continue;
      text += node.textContent ?? '';
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    const checkbox = this.type === 'checkbox';
    this.setState(checkbox ? (this.checked ? 'checked' : 'unchecked') : 'idle');
    // Client only: the SSR markup carries no role on a custom element.
    if (isServer) return;
    if (changed.has('type') || changed.has('checked')) {
      this.setAttribute('role', checkbox ? 'menuitemcheckbox' : 'menuitem');
      if (checkbox) this.setAttribute('aria-checked', String(this.checked));
      else this.removeAttribute('aria-checked');
    }
    if (changed.has('disabled')) {
      if (this.disabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
    if (!this.hasAttribute('tabindex')) this.tabIndex = -1;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<span part="item" data-testid=${testid('item')}
      >${
        this.type === 'checkbox'
          ? html`<svg
              part="check"
              viewBox="0 0 24 24"
              aria-hidden="true"
              data-testid=${testid('check')}
            >
              ${svg`<path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"></path>`}
            </svg>`
          : nothing
      }<slot name="start"></slot><span class="text"><slot></slot></span><slot name="end"></slot
    ></span>`;
  }
}

/**
 * A button that opens a list of actions.
 * Düğmeye basınca açılan eylem listesi.
 *
 * @tag bb-menu
 * @summary Menu button (APG): a trigger and a popover of actions with arrow keys, typeahead and focus return.
 * @state open | closed
 * @testid-part anchor menu
 * @motion menu unfolds from the trigger (clip-path and scale-y), items stagger in, exit is a short fade
 * @since 0.1.0
 * @attr {boolean} open - Shows the menu
 * @attr {string} placement - bottom-start | bottom-end | top-start | top-end
 * @attr {string} label - Accessible name of the menu; the text of the trigger when empty
 * @slot trigger - The button that opens the menu
 * @slot - The `bb-menu-item` elements; an `hr` separates groups
 * @csspart anchor - The wrapper around the trigger that the menu is placed against
 * @csspart menu - The popover surface
 * @cssprop --bb-menu-max-block-size - Tallest the menu may grow before it scrolls
 * @fires {CustomEvent<undefined>} bb-open - The menu opened
 * @fires {CustomEvent<undefined>} bb-close - The menu closed
 * @fires {CustomEvent<{ value: string; checked: boolean }>} bb-choose - An item was chosen; preventDefault() keeps the menu open
 */
export class BbMenu extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings: Strings = strings;
  static override properties = {
    open: { type: Boolean, reflect: true },
    placement: { type: String, reflect: true },
    label: { type: String },
    _name: { state: true },
  };

  /** Whether the menu is shown. */
  declare open: boolean;
  /** Where the menu opens; it flips near an edge of the screen. */
  declare placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  /** Accessible name of the menu; the text of the trigger when empty. */
  declare label: string;
  declare _name: string;

  readonly #typeahead = new Typeahead({ lang: () => this.language });
  readonly #roving = new RovingFocus({ orientation: 'vertical', items: () => this.#enabled() });
  /** What takes the focus when the menu opens. */
  #enter: 'first' | 'last' | 'menu' = 'first';
  readonly #popup = new Popup(this, {
    surface: 'menu',
    haspopup: 'menu',
    // Without a pointer (detail 0) the first item takes the focus, as the arrow keys expect.
    onTrigger: (event) => this.showWith(event.detail === 0 ? 'first' : 'menu'),
    focusInside: () => this.#focusInside(),
    returnTo: () => this.returnTo,
  });
  /** What had the focus before, for a menu without a trigger. */
  protected returnTo: HTMLElement | null = null;

  constructor() {
    super();
    this.open = false;
    this.placement = 'bottom-start';
    this.label = '';
    this._name = '';
    if (isServer) return;
    // Capture: the menu closes and gives the focus back before the handlers of the item run, so
    // one that opens a dialog gets the trigger as the element to return to.
    this.addEventListener('click', this.#onItemClick, { capture: true });
    this.addEventListener('pointerover', this.#onPointerOver);
    this.addEventListener('keydown', this.#onKeydown);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#popup.disconnect();
    this.#typeahead.reset();
  }

  /** Open the menu; the focus goes to the first item. */
  show(): void {
    this.showWith('first');
  }

  /** Close the menu; the focus returns to the trigger if it was inside. */
  close(): void {
    this.#popup.close();
  }

  #items(): BbMenuItem[] {
    return Array.from(this.querySelectorAll<BbMenuItem>('bb-menu-item')).filter(
      (item) => item.closest(MENUS) === this,
    );
  }

  #enabled(): BbMenuItem[] {
    return this.#items().filter((item) => !item.disabled && !item.hidden);
  }

  #itemOf(event: Event): BbMenuItem | null {
    const item = (event.target as Element | null)?.closest?.<BbMenuItem>('bb-menu-item') ?? null;
    return item?.closest(MENUS) === this ? item : null;
  }

  /** Opens the menu with the focus on an item, or on the menu itself after a pointer. */
  protected showWith(enter: 'first' | 'last' | 'menu'): void {
    this.#enter = enter;
    this.open = true;
  }

  readonly #syncTrigger = (): void => {
    if (isServer) return;
    this._name = this.#popup.triggerName;
    void this.#popup.syncTrigger();
  };

  readonly #syncItems = (): void => {
    this.#items().forEach((item, i) => item.style.setProperty('--bb-i', String(i)));
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open')) this.setState(this.open ? 'open' : 'closed');
  }

  protected override firstUpdated(): void {
    if (isServer) return;
    this.#popup.connect();
    // In server markup the slots are filled before anyone hears of it.
    this.#syncTrigger();
    this.#syncItems();
    // Client only: the SSR markup carries no role on its items either.
    this.#popup.surface?.setAttribute('role', 'menu');
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (isServer || !changed.has('open') || !this.#popup.sync()) return;
    if (!this.open) {
      this.#typeahead.reset();
      this.#enter = 'first';
    }
    void this.trackMotion();
  }

  #focusInside(): void {
    const items = this.#enabled();
    const target = this.#enter === 'menu' ? undefined : items.at(this.#enter === 'last' ? -1 : 0);
    const menu = this.#popup.surface;
    (target ?? menu)?.focus({ preventScroll: true });
    // Only the menu may scroll to the item; the page stays where it is.
    if (menu) menu.scrollTop = this.#enter === 'last' ? menu.scrollHeight : 0;
  }

  #choose(item: BbMenuItem, stay: boolean): void {
    if (item.type === 'checkbox') {
      item.checked = !item.checked;
      emitChange(item);
    }
    const detail = { value: item.value, checked: item.checked };
    if (emit(this, 'bb-choose', detail, { cancelable: true }) && !stay) this.#popup.close();
  }

  readonly #onItemClick = (event: MouseEvent): void => {
    const item = this.#itemOf(event);
    if (!item) return;
    if (item.disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    // Settings are often changed several at a time.
    this.#choose(item, item.type === 'checkbox' && !this.#entering);
  };

  /** Enter closes the menu for a checkbox item too. */
  #entering = false;

  readonly #onPointerOver = (event: PointerEvent): void => {
    const item = this.#itemOf(event);
    if (item && !item.disabled && this.open) item.focus({ preventScroll: true });
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const { key } = event;
    if (this.#popup.trigger?.contains(event.target as Node)) {
      if (key !== 'ArrowDown' && key !== 'ArrowUp') return;
      event.preventDefault();
      this.showWith(key === 'ArrowUp' ? 'last' : 'first');
      return;
    }
    if (!this.open) return;
    const item = this.#itemOf(event);
    if (key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.#popup.close();
    } else if (key === 'Tab') {
      // Not prevented: the browser moves on from the trigger.
      this.#popup.close();
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      this.#entering = key === 'Enter';
      item?.click();
      this.#entering = false;
    } else if (key === 'ArrowUp' && !item) {
      event.preventDefault();
      this.#enabled().at(-1)?.focus();
    } else if (!this.#roving.handleKeydown(event) && key.length === 1) {
      const items = this.#enabled();
      const labels = items.map((i) => i.label);
      const hit = this.#typeahead.match(key, labels, item ? items.indexOf(item) : -1);
      if (hit < 0) return;
      event.preventDefault();
      items[hit]?.focus();
    }
  };

  /** What the menu is placed against. */
  protected renderAnchor(): TemplateResult {
    return html`<span part="anchor" data-testid=${ifDefined(this.testIdFor('anchor'))}
      ><slot name="trigger" @slotchange=${this.#syncTrigger}></slot
    ></span>`;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const name = this.label || this.ariaLabel || this._name || this.t('label');
    return html`${this.renderAnchor()}
      <div
        part="menu"
        popover="auto"
        tabindex="-1"
        aria-label=${name}
        data-testid=${testid('menu')}
      >
        <slot @slotchange=${this.#syncItems}></slot>
      </div>`;
  }
}
