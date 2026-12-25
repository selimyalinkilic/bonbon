import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { attachAnchor, supportsAnchorPositioning } from '../../internal/anchor.js';
import { BonbonElement } from '../../internal/base.js';
import { emit, emitChange, emitLifecycle } from '../../internal/events.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { closestLang } from '../../internal/i18n.js';
import { setPopoverOpen } from '../../internal/popover.js';
import { RovingFocus } from '../../internal/roving-focus.js';
import { focusTarget } from '../../internal/trigger.js';
import { Typeahead } from '../../internal/typeahead.js';

import { strings } from './menu.strings.js';
import { itemStyles, styles } from './menu.styles.js';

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
  static override strings = strings;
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

  readonly #typeahead = new Typeahead({ lang: () => (isServer ? 'tr' : closestLang(this)) });
  readonly #roving = new RovingFocus({ orientation: 'vertical', items: () => this.#enabled() });
  /** What takes the focus when the menu opens. */
  #enter: 'first' | 'last' | 'menu' = 'first';
  #wasOpen = false;
  #suppressClick = false;
  #cleanup: (() => void) | undefined;
  #generation = 0;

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
    this.#cleanup?.();
    this.#cleanup = undefined;
    this.#wasOpen = false;
    this.open = false;
    this.#typeahead.reset();
  }

  /** Open the menu; the focus goes to the first item. */
  show(): void {
    this.#show('first');
  }

  /** Close the menu; the focus returns to the trigger if it was inside. */
  close(): void {
    this.#close();
  }

  get #menu(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="menu"]');
  }

  get #trigger(): HTMLElement | null {
    return this.querySelector<HTMLElement>(':scope > [slot="trigger"]');
  }

  #items(): BbMenuItem[] {
    return Array.from(this.querySelectorAll<BbMenuItem>('bb-menu-item')).filter(
      (item) => item.closest('bb-menu') === this,
    );
  }

  #enabled(): BbMenuItem[] {
    return this.#items().filter((item) => !item.disabled && !item.hidden);
  }

  #itemOf(event: Event): BbMenuItem | null {
    const item = (event.target as Element | null)?.closest?.<BbMenuItem>('bb-menu-item') ?? null;
    return item?.closest('bb-menu') === this ? item : null;
  }

  /** The focused element, when it is an item or the menu surface. */
  #hasFocus(): boolean {
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    return !!active && this.contains(active) && !this.#trigger?.contains(active);
  }

  #show(enter: 'first' | 'last' | 'menu'): void {
    this.#enter = enter;
    this.open = true;
  }

  #close(): void {
    // Before the popover goes: hiding the focused element would drop the focus to the page.
    if (this.#hasFocus()) this.#trigger?.focus({ preventScroll: true });
    this.open = false;
  }

  #syncTrigger = async (): Promise<void> => {
    const trigger = this.#trigger;
    if (isServer || !trigger) return;
    this._name = (trigger.getAttribute('aria-label') ?? trigger.textContent ?? '')
      .replace(/\s+/g, ' ')
      .trim();
    const target = await focusTarget(trigger);
    target.setAttribute('aria-haspopup', 'menu');
    target.setAttribute('aria-expanded', String(this.open));
  };

  #syncItems = (): void => {
    this.#items().forEach((item, i) => item.style.setProperty('--bb-i', String(i)));
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open')) this.setState(this.open ? 'open' : 'closed');
  }

  protected override firstUpdated(): void {
    if (isServer) return;
    if (!supportsAnchorPositioning()) this.setAttribute('data-anchor', 'js');
    // Set from script: the CSS baseline gate does not list `position-try-fallbacks` yet.
    else
      this.#menu?.style.setProperty(
        'position-try-fallbacks',
        'flip-block, flip-inline, flip-block flip-inline',
      );
    this.#menu?.setAttribute('role', 'menu');
    // The control in the slot brings the keyboard; these only follow its clicks.
    const anchor = this.renderRoot.querySelector<HTMLElement>('[part~="anchor"]');
    anchor?.addEventListener('pointerdown', this.#onTriggerPointerDown);
    anchor?.addEventListener('click', this.#onTriggerClick);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (isServer || !changed.has('open') || this.open === this.#wasOpen) return;
    const menu = this.#menu;
    const anchor = this.renderRoot.querySelector<HTMLElement>('[part~="anchor"]');
    if (!menu || !anchor) return;
    this.#wasOpen = this.open;
    const generation = ++this.#generation;
    void this.#syncTrigger();
    if (this.open) {
      this.removeAttribute('data-positioned');
      this.setAttribute('data-side', this.placement.startsWith('top') ? 'top' : 'bottom');
      setPopoverOpen(menu, true);
      const native = !this.hasAttribute('data-anchor');
      if (native) this.#focusInside();
      emitLifecycle(this, 'bb-open');
      void attachAnchor(anchor, menu, { placement: this.placement, offset: 6 }).then((cleanup) => {
        if (generation !== this.#generation || !this.open) {
          cleanup();
          return;
        }
        this.#cleanup = cleanup;
        requestAnimationFrame(() => {
          if (generation !== this.#generation) return;
          this.setAttribute('data-positioned', '');
          this.#measureSide(anchor, menu);
          // The fallback keeps the menu invisible until it is placed, and that cannot take focus.
          if (!native) this.#focusInside();
        });
      });
    } else {
      this.#cleanup?.();
      this.#cleanup = undefined;
      // `open` was set from outside while the focus was in the menu.
      if (this.#hasFocus()) this.#trigger?.focus({ preventScroll: true });
      setPopoverOpen(menu, false);
      this.#typeahead.reset();
      this.#enter = 'first';
      this.removeAttribute('data-positioned');
      emitLifecycle(this, 'bb-close');
    }
    void this.trackMotion();
  }

  #focusInside(): void {
    const items = this.#enabled();
    const target = this.#enter === 'menu' ? undefined : items.at(this.#enter === 'last' ? -1 : 0);
    (target ?? this.#menu)?.focus({ preventScroll: true });
    // Only the menu may scroll to the item; the page stays where it is.
    const menu = this.#menu;
    if (menu) menu.scrollTop = this.#enter === 'last' ? menu.scrollHeight : 0;
  }

  /** Which side of the trigger the menu really opened on (it flips near the viewport edge). */
  #measureSide(anchor: HTMLElement, menu: HTMLElement): void {
    const below = menu.getBoundingClientRect().top >= anchor.getBoundingClientRect().bottom - 1;
    this.setAttribute('data-side', below ? 'bottom' : 'top');
  }

  #choose(item: BbMenuItem, stay: boolean): void {
    if (item.type === 'checkbox') {
      item.checked = !item.checked;
      emitChange(item);
    }
    const detail = { value: item.value, checked: item.checked };
    if (emit(this, 'bb-choose', detail, { cancelable: true }) && !stay) this.#close();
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

  readonly #onTriggerPointerDown = (): void => {
    // Light dismiss closes the menu on pointerdown; the click that follows must not reopen it.
    this.#suppressClick = this.open;
  };

  readonly #onTriggerClick = (event: MouseEvent): void => {
    if (this.#suppressClick) {
      this.#suppressClick = false;
      this.#close();
      return;
    }
    if (event.defaultPrevented) return;
    if (this.open) this.#close();
    // Without a pointer (detail 0) the first item takes the focus, as the arrow keys expect.
    else this.#show(event.detail === 0 ? 'first' : 'menu');
  };

  readonly #onToggle = (event: Event): void => {
    // Light dismiss closes the popover natively; keep our state in step.
    if (
      (event as ToggleEvent).newState === 'closed' &&
      this.open &&
      !this.#menu?.matches(':popover-open')
    )
      this.open = false;
  };

  readonly #onPointerOver = (event: PointerEvent): void => {
    const item = this.#itemOf(event);
    if (item && !item.disabled && this.open) item.focus({ preventScroll: true });
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const { key } = event;
    if (this.#trigger?.contains(event.target as Node)) {
      if (key !== 'ArrowDown' && key !== 'ArrowUp') return;
      event.preventDefault();
      this.#show(key === 'ArrowUp' ? 'last' : 'first');
      return;
    }
    if (!this.open) return;
    const item = this.#itemOf(event);
    if (key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.#close();
    } else if (key === 'Tab') {
      // Not prevented: the browser moves on from the trigger.
      this.#close();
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

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const name = this.label || this.ariaLabel || this._name || this.t('label');
    return html`<span part="anchor" data-testid=${testid('anchor')}
        ><slot name="trigger" @slotchange=${this.#syncTrigger}></slot
      ></span>
      <div
        part="menu"
        popover="auto"
        tabindex="-1"
        aria-label=${name}
        data-testid=${testid('menu')}
        @toggle=${this.#onToggle}
      >
        <slot @slotchange=${this.#syncItems}></slot>
      </div>`;
  }
}
