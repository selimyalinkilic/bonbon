import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { isRtl, normalizeArrow } from '../../internal/dir.js';
import { emit, emitChange } from '../../internal/events.js';
import { fold } from '../../internal/intl.js';

import { strings } from './tree.strings.js';
import { itemStyles, styles } from './tree.styles.js';

/**
 * One entry of a `bb-tree`; put more of them inside for its children.
 * Ağacın bir dalı ya da yaprağı.
 *
 * @tag bb-tree-item
 * @summary Entry of a tree with a label, an icon and nested entries that fold.
 * @state selected | unselected
 * @testid-part row children
 * @motion the arrow turns and the children unfold
 * @since 0.1.0
 * @slot - Nested `bb-tree-item` elements
 * @slot icon - An icon before the label
 * @slot end - Something after the label, such as a badge
 * @csspart row - The line with the arrow and the label
 * @csspart children - The box around the nested entries
 */
export class BbTreeItem extends BonbonElement {
  static override styles = [BonbonElement.styles, itemStyles];
  static override strings = strings;
  static override properties = {
    label: { type: String, reflect: true },
    value: { type: String, reflect: true },
    expanded: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    _selected: { state: true },
    _level: { state: true },
    _stop: { state: true },
    _parent: { state: true },
  };

  /** Text of the entry. */
  declare label: string;
  /** What the tree reports when it is chosen; the label without it. */
  declare value: string;
  /** Shows the nested entries. */
  declare expanded: boolean;
  /** Cannot be chosen. */
  declare disabled: boolean;
  /** Set by the tree. */
  declare _selected: boolean;
  declare _level: number;
  /** The one tab stop of the tree. */
  declare _stop: boolean;
  declare _parent: boolean;

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.expanded = false;
    this.disabled = false;
    this._selected = false;
    this._level = 1;
    this._stop = false;
    this._parent = false;
  }

  /** Nested entries. */
  get items(): BbTreeItem[] {
    return [...this.querySelectorAll<BbTreeItem>(':scope > bb-tree-item')];
  }

  protected override willUpdate(): void {
    this.setState(this._selected && !this.served ? 'selected' : 'unselected');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.#sync();
  }

  readonly #sync = (): void => {
    this._parent = this.items.length > 0;
    this.toggleAttribute('data-parent', this._parent);
  };

  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('[part~="row"]')?.focus(options);
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    // The tree tells its entries where they are in the browser only.
    const known = !this.served;
    const aria = (value: string | false) => ifDefined(known && value ? value : undefined);
    return html`<div
        part="row"
        role=${aria('treeitem')}
        tabindex=${this._stop ? '0' : '-1'}
        aria-level=${aria(String(this._level))}
        aria-selected=${aria(String(this._selected))}
        aria-expanded=${aria(this._parent && String(this.expanded))}
        aria-disabled=${aria(this.disabled && 'true')}
        data-testid=${testid('row')}
      >
        <svg class="arrow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5l7 7-7 7"></path>
        </svg>
        <slot name="icon"></slot><span class="label">${this.label}</span><slot name="end"></slot>
      </div>
      <div part="children" role=${aria(this._parent && 'group')} data-testid=${testid('children')}>
        <div class="inner"><slot @slotchange=${this.#sync}></slot></div>
      </div>`;
  }
}

/**
 * Nested entries that fold, such as folders with files.
 * Açılıp kapanan iç içe dallar: klasörler ve dosyalar gibi.
 *
 * @tag bb-tree
 * @summary Tree view with one chosen entry, full keyboard use and typing to find.
 * @state idle
 * @testid-part base
 * @motion that of bb-tree-item
 * @since 0.1.0
 * @model value (input, change)
 * @slot - The `bb-tree-item` elements
 * @csspart base - The box around the entries
 * @fires {Event} input - The user chose an entry
 * @fires {Event} change - The user chose an entry
 * @fires {CustomEvent<{ value: string; open: boolean }>} bb-toggle - The user opened or closed an entry
 */
export class BbTree extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    value: { type: String },
    label: { type: String },
  };

  /** Value of the chosen entry. */
  declare value: string;
  /** Accessible name. */
  declare label: string;

  #typed = '';
  #typedAt = 0;

  constructor() {
    super();
    this.value = '';
    this.label = '';
    if (isServer) return;
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusin', (event) => {
      const item = event.target;
      if (item instanceof BbTreeItem) this.#stop(item);
    });
  }

  get #all(): BbTreeItem[] {
    return [...this.querySelectorAll<BbTreeItem>('bb-tree-item')];
  }

  /** The entries that are not folded away, from top to bottom. */
  get #visible(): BbTreeItem[] {
    return this.#all.filter((item) => {
      let parent = item.parentElement;
      while (parent && parent !== this) {
        if (parent instanceof BbTreeItem && !parent.expanded) return false;
        parent = parent.parentElement;
      }
      return true;
    });
  }

  /** Make `item` the only tab stop. */
  #stop(item: BbTreeItem | undefined): void {
    for (const other of this.#all) other._stop = other === item;
  }

  readonly #sync = (): void => {
    const items = this.#all;
    let chosen: BbTreeItem | undefined;
    for (const item of items) {
      item._selected = this.value !== '' && valueOf(item) === this.value;
      if (item._selected) chosen = item;
      const parent = item.parentElement;
      // The list goes from the outside in, so the parent has its level already.
      item._level = parent instanceof BbTreeItem ? parent._level + 1 : 1;
    }
    const visible = this.#visible;
    const current = items.find((item) => item._stop && visible.includes(item));
    const focused = this.contains(document.activeElement);
    this.#stop(
      (focused ? current : undefined) ??
        (chosen && visible.includes(chosen) ? chosen : (current ?? visible[0])),
    );
  };

  protected override willUpdate(): void {
    this.setState('idle');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.setAttribute('role', 'tree');
    if (this.label) this.setAttribute('aria-label', this.label);
    this.#sync();
  }

  #toggle(item: BbTreeItem, open: boolean): void {
    if (item.items.length === 0 || item.expanded === open) return;
    item.expanded = open;
    emit(this, 'bb-toggle', { value: valueOf(item), open });
    this.#sync();
  }

  #choose(item: BbTreeItem): void {
    if (item.disabled || this.value === valueOf(item)) return;
    this.value = valueOf(item);
    this.#sync();
    emitChange(this);
  }

  readonly #onClick = (event: MouseEvent): void => {
    const item = (event.target as Element).closest('bb-tree-item');
    if (!item || !this.contains(item)) return;
    // Controls in the `end` slot do their own thing.
    if ((event.target as Element).closest('a, button, bb-button, input')) return;
    this.#toggle(item, !item.expanded);
    this.#choose(item);
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    const item = event.target;
    if (!(item instanceof BbTreeItem) || event.ctrlKey || event.metaKey || event.altKey) return;
    const visible = this.#visible;
    const at = visible.indexOf(item);
    const key = normalizeArrow(event.key, isRtl(this));
    let to: BbTreeItem | null | undefined;
    if (key === 'ArrowDown') to = visible[at + 1];
    else if (key === 'ArrowUp') to = visible[at - 1];
    else if (key === 'Home') to = visible[0];
    else if (key === 'End') to = visible.at(-1);
    else if (key === 'ArrowRight') {
      if (item.expanded) to = item.items[0];
      else this.#toggle(item, true);
    } else if (key === 'ArrowLeft') {
      if (item.expanded && item.items.length > 0) this.#toggle(item, false);
      else to = item.parentElement?.closest('bb-tree-item');
    } else if (key === 'Enter' || key === ' ') this.#choose(item);
    else if (key.length === 1) to = this.#find(key, visible, at);
    else return;
    event.preventDefault();
    to?.focus();
  };

  #find(key: string, visible: BbTreeItem[], at: number): BbTreeItem | undefined {
    const now = Date.now();
    this.#typed = now - this.#typedAt > 600 ? key : this.#typed + key;
    this.#typedAt = now;
    // The same letter again goes on to the next one.
    const same = new Set(this.#typed).size === 1;
    const text = fold(same ? key : this.#typed, this.language);
    const from = this.#typed.length === 1 || same ? at + 1 : at;
    return [...visible.slice(from), ...visible.slice(0, from)].find((item) =>
      fold(item.label, this.language).startsWith(text),
    );
  }

  override render() {
    return html`<div part="base" data-testid=${ifDefined(this.testIdFor('base'))}>
      <slot @slotchange=${this.#sync}></slot>
    </div>`;
  }
}

const valueOf = (item: BbTreeItem): string => item.value || item.label;
