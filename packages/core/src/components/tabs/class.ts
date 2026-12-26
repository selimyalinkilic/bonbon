import { html, isServer, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import { BonbonElement } from '../../internal/base.js';
import { emit } from '../../internal/events.js';
import { uniqueId } from '../../internal/id.js';
import { RovingFocus } from '../../internal/roving-focus.js';
import { placeIndicator } from '../../motion/indicator.js';

import { strings } from './tabs.strings.js';
import { allStyles, panelStyles, tabStyles } from './tabs.styles.js';

const FOCUSABLE =
  'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), bb-switch, bb-checkbox, bb-radio-group, bb-segmented';

/** A panel with something to focus needs no tab stop of its own. Our controls pass the focus on. */
const hasFocusable = (panel: Element): boolean =>
  panel.querySelector(FOCUSABLE) !== null ||
  [...panel.querySelectorAll('*')].some((el) => el.shadowRoot?.delegatesFocus);

/** A string safe inside a double-quoted CSS attribute selector (and inside a `<style>` element). */
function cssString(value: string): string {
  return value.replace(/[\\"<>&\n\r]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `);
}

/**
 * Server only: the selection of the first paint. A parent cannot set `active` on its children
 * before they render on the server, so the server output carries this small stylesheet instead:
 * the tab and panel whose `value` equals the selection (or the first ones) are shown as selected
 * until the client upgrade sets the real state and draws the indicator. No layout change: the
 * selected tab gets the pill look from an inset ring, which takes no space.
 */
function firstPaint(value: string) {
  const tab = value ? `bb-tab[value="${cssString(value)}"]` : 'bb-tab:first-of-type';
  const panel = value ? `bb-tab-panel[value="${cssString(value)}"]` : 'bb-tab-panel:first-of-type';
  const css = `:host(:not([data-ready])) ::slotted(${tab}){background:var(--bb-accent);color:var(--bb-on-accent);box-shadow:inset 0 0 0 var(--bb-line-width,2px) var(--bb-line),var(--bb-shadow-small)}:host(:not([data-ready])) ::slotted(${panel}){display:block;opacity:1}`;
  // `css` holds only the escaped value; Lit's SSR cannot bind inside a <style> element.
  return unsafeHTML(`<style>${css}</style>`);
}

/**
 * One tab of a `bb-tabs`; the tabs element owns selection, focus and the panel wiring.
 * Sekmenin tek başlığı.
 *
 * @tag bb-tab
 * @summary Tab button (role tab) that selects the panel with the same value.
 * @state active | inactive
 * @testid-part tab
 * @motion label color swap
 * @since 0.1.0
 * @attr {boolean} disabled - Disables this tab
 * @slot - Visible tab label
 * @csspart tab - The padded label surface
 * @cssprop --bb-tab-padding-block - Block padding of the tab
 * @cssprop --bb-tab-padding-inline - Inline padding of the tab
 */
export class BbTab extends BonbonElement {
  static override styles = [BonbonElement.styles, tabStyles];
  static override strings = strings;
  static override properties = {
    value: { type: String },
    disabled: { type: Boolean, reflect: true },
    active: { type: Boolean, reflect: true },
  };

  /** Value that pairs the tab with the `bb-tab-panel` of the same value. */
  declare value: string;
  declare disabled: boolean;
  /** Set by `bb-tabs`; change the tabs' `value` instead. */
  declare active: boolean;

  constructor() {
    super();
    this.value = '';
    this.disabled = false;
    this.active = false;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    // Runs on the server too (connectedCallback does not), so the markup already places the tab in
    // the tab strip and carries its role before any script loads.
    if (!this.hasAttribute('role')) this.setAttribute('role', 'tab');
    if (!this.hasAttribute('slot')) this.setAttribute('slot', 'tab');
    if (changed.has('active')) {
      this.setState(this.active ? 'active' : 'inactive');
      this.setAttribute('aria-selected', String(this.active));
    }
    if (changed.has('disabled')) {
      if (this.disabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
  }

  override render() {
    return html`<span part="tab" data-testid=${ifDefined(this.testIdFor('tab'))}
      ><slot></slot
    ></span>`;
  }
}

/**
 * The content of one tab; shown while the tab with the same value is selected.
 * Bir sekmenin içeriği.
 *
 * @tag bb-tab-panel
 * @summary Tab panel (role tabpanel) that fades and slides in when its tab is selected.
 * @state active | inactive
 * @testid-part panel
 * @motion fade out, fade in with a 6px travel
 * @since 0.1.0
 * @slot - Panel content
 * @csspart panel - The content wrapper
 */
export class BbTabPanel extends BonbonElement {
  static override styles = [BonbonElement.styles, panelStyles];
  static override strings = strings;
  static override properties = {
    value: { type: String },
    active: { type: Boolean, reflect: true },
  };

  /** Value that pairs the panel with the `bb-tab` of the same value. */
  declare value: string;
  /** Set by `bb-tabs`; change the tabs' `value` instead. */
  declare active: boolean;

  constructor() {
    super();
    this.value = '';
    this.active = false;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.hasAttribute('role')) this.setAttribute('role', 'tabpanel');
    if (changed.has('active')) this.setState(this.active ? 'active' : 'inactive');
  }

  override render() {
    return html`<div part="panel" data-testid=${ifDefined(this.testIdFor('panel'))}>
      <slot></slot>
    </div>`;
  }
}

/**
 * Tabs with a sliding pastel indicator, roving focus and automatic or manual activation.
 * Sekmeler: pastel gösterge sekmeler arasında kayar; oklarla gezilir.
 *
 * @tag bb-tabs
 * @summary WAI-ARIA tabs (tablist, tab, tabpanel) with a sliding indicator and auto or manual activation.
 * @state none (the selection is reflected as `data-value`)
 * @testid-part tablist indicator
 * @motion indicator slide + resize, panel fade and 6px travel
 * @since 0.1.0
 * @model value (bb-change)
 * @attr {string} activation - `auto` (arrows select, default) or `manual` (arrows move focus, Enter/Space select)
 * @attr {string} orientation - `horizontal` (default) or `vertical`
 * @slot tab - The `bb-tab` elements (set automatically on the client)
 * @slot - The `bb-tab-panel` elements
 * @csspart tablist - The row (or column) that holds the tabs and the indicator
 * @csspart indicator - The sliding pill under the selected tab
 * @fires {CustomEvent<{value: string}>} bb-change - The user selected another tab
 */
export class BbTabs extends BonbonElement {
  static override styles = [BonbonElement.styles, ...allStyles];
  static override strings = strings;
  static override properties = {
    value: { type: String, reflect: true },
    activation: { type: String, reflect: true },
    orientation: { type: String, reflect: true },
  };

  /** Value of the selected tab; the first enabled tab when empty. */
  declare value: string;
  declare activation: 'auto' | 'manual';
  declare orientation: 'horizontal' | 'vertical';
  #observer: ResizeObserver | undefined;
  #previousIndex = -1;

  constructor() {
    super();
    this.value = '';
    this.activation = 'auto';
    this.orientation = 'horizontal';
    if (!isServer) {
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKeydown);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.#observer = undefined;
  }

  #tabs(): BbTab[] {
    return Array.from(this.querySelectorAll<BbTab>('bb-tab')).filter(
      (t) => t.closest('bb-tabs') === this,
    );
  }

  #panels(): BbTabPanel[] {
    return Array.from(this.querySelectorAll<BbTabPanel>('bb-tab-panel')).filter(
      (p) => p.closest('bb-tabs') === this,
    );
  }

  #isRtl(): boolean {
    return !isServer && getComputedStyle(this).direction === 'rtl';
  }

  #select(tab: BbTab): void {
    if (tab.disabled || tab.value === this.value) return;
    this.value = tab.value;
    emit(this, 'bb-change', { value: tab.value });
  }

  readonly #onClick = (event: Event): void => {
    const tab = (event.target as Element | null)?.closest?.('bb-tab') as BbTab | null;
    if (!tab || tab.closest('bb-tabs') !== this) return;
    if (tab.disabled) {
      event.preventDefault();
      return;
    }
    this.#select(tab);
    tab.focus();
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    const tab = (event.target as Element | null)?.closest?.('bb-tab') as BbTab | null;
    if (!tab || tab.closest('bb-tabs') !== this) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.#select(tab);
      return;
    }
    const roving = new RovingFocus({
      orientation: this.orientation === 'vertical' ? 'vertical' : 'horizontal',
      items: () => this.#tabs().filter((t) => !t.disabled),
      isRtl: () => this.#isRtl(),
    });
    if (roving.handleKeydown(event) && this.activation !== 'manual') {
      const focused = this.#tabs().find((t) => t.matches(':focus'));
      if (focused) this.#select(focused);
    }
  };

  protected override firstUpdated(): void {
    if (isServer) return;
    const list = this.shadowRoot?.querySelector<HTMLElement>('[part~="tablist"]');
    if (!list) return;
    // Fonts, new tabs and container resizes move the tabs; keep the indicator under them.
    // A frame later, because placing may change the padding of the row that is being observed.
    this.#observer = new ResizeObserver(() => requestAnimationFrame(() => this.#place()));
    this.#observer.observe(list);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value')) {
      if (this.value) this.setAttribute('data-value', this.value);
      else this.removeAttribute('data-value');
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('value') || changed.has('orientation') || changed.has('activation'))
      this.#sync();
    // The indicator slides and the panel fades only when the selection changes, not on first render.
    if (changed.has('value') && changed.get('value') !== undefined) void this.trackMotion();
  }

  /** Wire ids and ARIA, set the selection on tabs and panels, re-arm tabindex, move the indicator. */
  #sync(): void {
    const tabs = this.#tabs();
    if (tabs.length === 0) return;
    if (!tabs.some((t) => t.value === this.value && !t.disabled)) {
      // No (valid) selection: fall back to the first enabled tab without announcing a change.
      const first = tabs.find((t) => !t.disabled);
      if (first && first.value !== this.value) {
        this.value = first.value;
        return;
      }
    }
    const panels = this.#panels();
    const index = tabs.findIndex((t) => t.value === this.value);
    this.#setTravel(index);
    this.#previousIndex = index;
    for (const tab of tabs) {
      tab.id ||= uniqueId('bb-tab');
      tab.active = tab.value === this.value;
      tab.tabIndex = tab.active ? 0 : -1;
      const panel = panels.find((p) => p.value === tab.value);
      if (panel) {
        panel.id ||= uniqueId('bb-tab-panel');
        tab.setAttribute('aria-controls', panel.id);
        panel.setAttribute('aria-labelledby', tab.id);
      } else {
        tab.removeAttribute('aria-controls');
      }
    }
    for (const panel of panels) {
      panel.active = panel.value === this.value;
      // The panel is a tab stop only when it holds nothing focusable itself.
      if (panel.active && !hasFocusable(panel)) panel.setAttribute('tabindex', '0');
      else panel.removeAttribute('tabindex');
    }
    this.#place();
  }

  /** Direction of travel for the incoming panel: from the side the new tab lies on. */
  #setTravel(index: number): void {
    if (this.#previousIndex < 0 || index < 0) return;
    const forward = index >= this.#previousIndex;
    if (this.orientation === 'vertical') {
      this.style.setProperty('--_travel', `0 ${forward ? '' : '-'}6px`);
    } else {
      const sign = forward !== this.#isRtl() ? '' : '-';
      this.style.setProperty('--_travel', `${sign}6px 0`);
    }
  }

  /** Scroll the row, and only the row, until the selected tab is in view. */
  #reveal(list: HTMLElement, active: BbTab | undefined): void {
    if (!active || !list.classList.contains('scrolls')) return;
    const box = list.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    const room = 6; // the padding of the row
    const before = item.left - box.left - room;
    const after = item.right - box.right + room;
    if (before < 0) list.scrollLeft += before;
    else if (after > 0) list.scrollLeft += after;
  }

  #place(): void {
    const list = this.shadowRoot?.querySelector<HTMLElement>('[part~="tablist"]');
    if (!list) return;
    const active = this.#tabs().find((t) => t.active);
    if (this.orientation === 'vertical') {
      list.classList.remove('scrolls');
      if (!active) {
        list.style.setProperty('--bb-indicator-h', '0px');
      } else {
        const box = list.getBoundingClientRect();
        const item = active.getBoundingClientRect();
        list.style.setProperty('--bb-indicator-y', `${Math.round(item.top - box.top)}px`);
        list.style.setProperty('--bb-indicator-h', `${Math.round(item.height)}px`);
      }
    } else {
      list.classList.toggle('scrolls', list.scrollWidth > list.clientWidth);
      placeIndicator(list, active);
      this.#reveal(list, active);
    }
    // Slide only after the first placement, so the pill does not travel in from the edge.
    if (active && !this.hasAttribute('data-ready')) {
      requestAnimationFrame(() => this.setAttribute('data-ready', ''));
    }
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`${isServer ? firstPaint(this.value) : nothing}
      <div
        part="tablist"
        role="tablist"
        aria-orientation=${this.orientation}
        data-testid=${testid('tablist')}
      >
        <span part="indicator" data-testid=${testid('indicator')}></span
        ><slot name="tab" @slotchange=${this.#sync}></slot>
      </div>
      <slot @slotchange=${this.#sync}></slot>`;
  }
}
