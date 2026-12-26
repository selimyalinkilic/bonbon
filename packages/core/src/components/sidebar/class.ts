import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emit, emitLifecycle } from '../../internal/events.js';
import '../drawer/index.js';

import { strings } from './sidebar.strings.js';
import { groupStyles, itemStyles, styles } from './sidebar.styles.js';

/** Below this width the sidebar is a drawer. */
const NARROW = '(max-width: 47.99rem)';

/**
 * One entry of a `bb-sidebar`: a link, or a button without `href`.
 *
 * @tag bb-sidebar-item
 * @summary Link or button of a sidebar with an icon, a label and room for a badge.
 * @state idle
 * @testid-part base label
 * @motion background fade, the current one lies on a hard shadow
 * @since 0.1.0
 * @slot - The label
 * @slot icon - Icon before the label; it stays when the sidebar is folded
 * @slot end - Content after the label, such as a badge
 * @csspart base - The native link or button
 * @csspart label - The label
 */
export class BbSidebarItem extends BonbonElement {
  static override styles = [BonbonElement.styles, itemStyles];
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override properties = {
    href: { type: String, reflect: true },
    current: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    _name: { state: true },
  };

  /** Address; without one the entry is a button. */
  declare href: string;
  /** This is the page that is open. */
  declare current: boolean;
  declare disabled: boolean;
  /** Tooltip of the folded sidebar. */
  declare _name: string;

  constructor() {
    super();
    this.href = '';
    this.current = false;
    this.disabled = false;
    this._name = '';
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  /** The sidebar tells whether only the icon is there. */
  fold(folded: boolean): void {
    this.toggleAttribute('data-folded', folded);
    const text = [...this.childNodes]
      .filter((node) => !(node instanceof Element && node.slot) && node.nodeType !== 8)
      .map((node) => node.textContent ?? '');
    this._name = folded ? text.join(' ').replace(/\s+/g, ' ').trim() : '';
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const inner = html`<slot name="icon"></slot
      ><span part="label" data-testid=${testid('label')}><slot></slot></span
      ><slot name="end"></slot>`;
    const current = ifDefined(this.current ? 'page' : undefined);
    const title = ifDefined(this._name || undefined);
    if (this.href && !this.disabled)
      return html`<a
        part="base"
        href=${this.href}
        title=${title}
        aria-current=${current}
        data-testid=${testid('base')}
        >${inner}</a
      >`;
    return html`<button
      part="base"
      type="button"
      title=${title}
      ?disabled=${this.disabled}
      aria-current=${current}
      data-testid=${testid('base')}
    >
      ${inner}
    </button>`;
  }
}

/**
 * Entries of a `bb-sidebar` under a small heading.
 *
 * @tag bb-sidebar-group
 * @summary Heading with the entries that belong to it.
 * @state idle
 * @testid-part label
 * @motion none
 * @since 0.1.0
 * @slot - The `bb-sidebar-item` elements
 * @csspart label - The heading; a line when the sidebar is folded
 */
export class BbSidebarGroup extends BonbonElement {
  static override styles = [BonbonElement.styles, groupStyles];
  static override properties = { label: { type: String } };

  /** The heading. */
  declare label: string;

  constructor() {
    super();
    this.label = '';
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  override render() {
    return html`<div role="group" aria-labelledby="label">
      <div part="label" id="label" data-testid=${ifDefined(this.testIdFor('label'))}>
        <span>${this.label}</span>
      </div>
      <slot @slotchange=${() => this.closest('bb-sidebar')?.requestUpdate()}></slot>
    </div>`;
  }
}

/**
 * The main navigation of an app beside its pages. It folds to its icons, and on a phone it is a
 * drawer.
 *
 * @tag bb-sidebar
 * @summary App navigation that folds to a rail of icons and becomes a drawer on small screens.
 * @state open | closed
 * @testid-part nav header content footer toggle
 * @motion labels fade when it unfolds, the arrow turns; the drawer slides in from its edge
 * @since 0.1.0
 * @slot - `bb-sidebar-group` and `bb-sidebar-item` elements
 * @slot header - Above the entries, such as a logo
 * @slot footer - Below the entries, such as the account
 * @csspart nav - The navigation landmark
 * @csspart header - The top
 * @csspart content - The entries; they scroll
 * @csspart footer - The bottom
 * @csspart toggle - The button that folds the sidebar
 * @cssprop --bb-sidebar-size - Width of the open sidebar
 * @fires {CustomEvent<undefined>} bb-open - The drawer opened
 * @fires {CustomEvent<undefined>} bb-close - The drawer closed
 * @fires {CustomEvent<{ collapsed: boolean }>} bb-collapse - The user folded or unfolded the sidebar
 */
export class BbSidebar extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String },
    collapsible: { type: Boolean, reflect: true },
    collapsed: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    _narrow: { state: true },
  };

  /** Name of the navigation. */
  declare label: string;
  /** Shows the button that folds it. */
  declare collapsible: boolean;
  /** Only the icons are there. */
  declare collapsed: boolean;
  /** The drawer of a small screen is open. */
  declare open: boolean;
  declare _narrow: boolean;

  #query: MediaQueryList | undefined;

  constructor() {
    super();
    this.label = '';
    this.collapsible = false;
    this.collapsed = false;
    this.open = false;
    this._narrow = false;
    if (isServer) return;
    this.addEventListener('click', this.#onClick);
    this.addEventListener('command', this.#onCommand as EventListener);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer) return;
    this.#query = window.matchMedia(NARROW);
    this.#query.addEventListener('change', this.#onWidth);
    this.#onWidth();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#query?.removeEventListener('change', this.#onWidth);
  }

  /** Open the drawer of a small screen. */
  show(): void {
    this.open = true;
  }

  /** Close the drawer. */
  close(): void {
    this.open = false;
  }

  /** `<button commandfor="id" command="--show">` works without script. */
  readonly #onCommand = (event: Event & { command?: string }): void => {
    if (event.command === '--show') this.show();
    else if (event.command === '--close') this.close();
  };

  readonly #onWidth = (): void => {
    this._narrow = this.#query?.matches ?? false;
    if (!this._narrow) this.open = false;
  };

  /** Whoever chose a page wants to see it. */
  readonly #onClick = (event: Event): void => {
    const item = (event.target as Element | null)?.closest?.('bb-sidebar-item');
    if (this._narrow && item && !(item as BbSidebarItem).disabled) this.open = false;
  };

  get #drawer(): boolean {
    return this._narrow && !this.served;
  }

  readonly #sync = (): void => {
    if (isServer) return;
    const folded = this.collapsed && !this._narrow;
    for (const item of this.querySelectorAll<BbSidebarItem>('bb-sidebar-item'))
      if (customElements.get('bb-sidebar-item')) item.fold(folded);
    for (const group of this.querySelectorAll('bb-sidebar-group'))
      group.toggleAttribute('data-folded', folded);
  };

  protected override willUpdate(): void {
    this.setState((this.#drawer ? this.open : !this.collapsed) ? 'open' : 'closed');
    if (!isServer) this.toggleAttribute('data-narrow', this.#drawer);
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.#sync();
    if (changed.has('open') && (this.open || changed.get('open')))
      emitLifecycle(this, this.open ? 'bb-open' : 'bb-close');
  }

  readonly #toggle = (): void => {
    this.collapsed = !this.collapsed;
    emit(this, 'bb-collapse', { collapsed: this.collapsed });
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const drawer = this.#drawer;
    const name = this.label || this.t('label');
    const nav = html`<nav part="nav" aria-label=${name} data-testid=${testid('nav')}>
      <div part="header" data-testid=${testid('header')}><slot name="header"></slot></div>
      <div part="content" data-testid=${testid('content')}>
        <slot @slotchange=${this.#sync}></slot>
      </div>
      <div part="footer" data-testid=${testid('footer')}><slot name="footer"></slot></div>
      ${
        this.collapsible && !drawer
          ? html`<button
              part="toggle"
              type="button"
              aria-expanded=${this.collapsed ? 'false' : 'true'}
              aria-label=${this.t('toggle')}
              data-testid=${testid('toggle')}
              @click=${this.#toggle}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                ${svg`<path d="M14 7l-5 5 5 5"></path>`}
              </svg>
            </button>`
          : nothing
      }
    </nav>`;
    if (!drawer) return nav;
    return html`<bb-drawer
      placement="start"
      size="sm"
      label=${name}
      .open=${this.open}
      @bb-close=${() => (this.open = false)}
      >${nav}</bb-drawer
    >`;
  }
}
