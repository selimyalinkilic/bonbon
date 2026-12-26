import { html, isServer, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';

import { BonbonElement } from '../../internal/base.js';
import { emit, emitChange } from '../../internal/events.js';
import { formatNumber } from '../../internal/intl.js';

import { strings } from './table.strings.js';
import { styles } from './table.styles.js';
import type { TableColumn, TableRow } from './types.js';

export type { TableColumn, TableRow };

/**
 * Rows and columns with a header that stays, sorting and selection.
 * Başlığı yerinde kalan, sıralanan ve satırları seçilen tablo.
 *
 * @tag bb-table
 * @summary Data table with a sticky header, sortable columns and row selection.
 * @state idle
 * @testid-part base table
 * @motion the arrow of the sorted column turns, the tick pops
 * @since 0.1.0
 * @csspart base - The box, which scrolls when the table does not fit
 * @csspart table - The native table
 * @cssprop --bb-table-height - Largest height; the rows scroll under the header
 * @fires {CustomEvent<{ key: string; direction: 'ascending' | 'descending' | '' }>} bb-sort - The user sorts; preventDefault() leaves the rows alone, for sorting on a server
 * @fires {Event} input - The user changed the selection
 * @fires {Event} change - The user changed the selection
 */
export class BbTable extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    columns: { type: Array },
    rows: { type: Array },
    label: { type: String },
    rowKey: { type: String, attribute: 'row-key' },
    selectable: { type: Boolean, reflect: true },
    selected: { type: Array },
    sortKey: { type: String, attribute: 'sort-key', reflect: true },
    sortDirection: { type: String, attribute: 'sort-direction', reflect: true },
    dense: { type: Boolean, reflect: true },
    empty: { type: String },
    _scrolls: { state: true },
  };

  /** The columns; as an attribute JSON. */
  declare columns: TableColumn[];
  /** The rows; as an attribute JSON. */
  declare rows: TableRow[];
  /** Name of the table, shown above it. */
  declare label: string;
  /** Column whose value tells the rows apart, for the selection. */
  declare rowKey: string;
  /** A checkbox in front of every row. */
  declare selectable: boolean;
  /** Values of `row-key` of the chosen rows. */
  declare selected: string[];
  /** Column the rows are sorted by. */
  declare sortKey: string;
  /** `ascending` or `descending`. */
  declare sortDirection: 'ascending' | 'descending';
  /** Less space in the rows. */
  declare dense: boolean;
  /** Text for a table without rows. */
  declare empty: string;
  declare _scrolls: boolean;

  /** The rows come sorted from the page. */
  #outside = false;
  #observer: ResizeObserver | undefined;

  constructor() {
    super();
    this.columns = [];
    this.rows = [];
    this.label = '';
    this.rowKey = 'id';
    this.selectable = false;
    this.selected = [];
    this.sortKey = '';
    this.sortDirection = 'ascending';
    this.dense = false;
    this.empty = '';
    this._scrolls = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer) return;
    this.#observer = new ResizeObserver(this.#measure);
    this.#observer.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    // After a click the attribute no longer moves the tick, and `indeterminate` has none.
    for (const box of this.renderRoot.querySelectorAll('input')) {
      box.checked = box.defaultChecked;
      box.indeterminate = box.hasAttribute('data-some');
    }
    this.#measure();
  }

  /** A box that scrolls needs a tab stop, one that does not must have none. */
  readonly #measure = (): void => {
    const box = this.renderRoot.querySelector('[part~="base"]');
    if (!box) return;
    this._scrolls =
      box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1;
  };

  get #sorted(): readonly TableRow[] {
    const rows = this.rows ?? [];
    const { sortKey: key } = this;
    if (!key || this.#outside) return rows;
    const collator = new Intl.Collator(this.language, { numeric: true, sensitivity: 'base' });
    const way = this.sortDirection === 'descending' ? -1 : 1;
    return [...rows].sort((a, b) => {
      const [x, y] = [a[key], b[key]];
      const [none, nothingThere] = [x === null || x === undefined, y === null || y === undefined];
      // Rows without a value stay at the end, whichever way it goes.
      if (none || nothingThere) return Number(none) - Number(nothingThere);
      if (typeof x === 'number' && typeof y === 'number') return (x - y) * way;
      if (x instanceof Date && y instanceof Date) return (x.getTime() - y.getTime()) * way;
      return collator.compare(String(x), String(y)) * way;
    });
  }

  #id(row: TableRow): string {
    return String(row[this.rowKey] ?? this.rows.indexOf(row));
  }

  #sort(key: string): void {
    const same = this.sortKey === key;
    const direction = !same ? 'ascending' : this.sortDirection === 'ascending' ? 'descending' : '';
    this.#outside = !emit(this, 'bb-sort', { key, direction }, { cancelable: true });
    this.sortKey = direction ? key : '';
    this.sortDirection = direction || 'ascending';
  }

  #select(ids: string[], on: boolean): void {
    const rest = this.selected.filter((id) => !ids.includes(id));
    this.selected = on ? [...rest, ...ids] : rest;
    emitChange(this);
  }

  #align(column: TableColumn): string {
    if (column.align) return column.align;
    const first = this.rows.find(
      (row) => row[column.key] !== null && row[column.key] !== undefined,
    );
    return typeof first?.[column.key] === 'number' ? 'end' : 'start';
  }

  #cell(column: TableColumn, row: TableRow): unknown {
    const value = row[column.key];
    if (column.render) return column.render(value, row);
    if (typeof value === 'number') return formatNumber(value, this.language);
    if (value instanceof Date) return value.toLocaleDateString(this.language);
    return value === null || value === undefined ? '' : String(value);
  }

  #header(column: TableColumn) {
    const sorted = this.sortKey === column.key;
    return html`<th
      scope="col"
      class=${this.#align(column)}
      aria-sort=${ifDefined(column.sortable ? (sorted ? this.sortDirection : 'none') : undefined)}
    >
      ${
        column.sortable
          ? html`<button class="sort" type="button" @click=${() => this.#sort(column.key)}>
              ${column.label}<svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 20V4M5 11l7-7 7 7"></path>
              </svg>
            </button>`
          : column.label
      }
    </th>`;
  }

  #check(label: string, checked: boolean, some: boolean, change: (on: boolean) => void) {
    return html`<input
      type="checkbox"
      aria-label=${label}
      ?checked=${checked}
      ?data-some=${some}
      @input=${(event: Event) => event.stopPropagation()}
      @change=${(event: Event) => {
        event.stopPropagation();
        change((event.target as HTMLInputElement).checked);
      }}
    />`;
  }

  override render() {
    const columns = this.columns ?? [];
    const rows = this.#sorted;
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const ids = rows.map((row) => this.#id(row));
    const chosen = ids.filter((id) => this.selected.includes(id)).length;
    const all = chosen > 0 && chosen === ids.length;
    const said = columns.find((column) => column.key === this.sortKey);
    const name = this.label || this.t('label');
    return html`<div
        part="base"
        role=${ifDefined(this._scrolls ? 'region' : undefined)}
        aria-label=${ifDefined(this._scrolls ? name : undefined)}
        tabindex=${ifDefined(this._scrolls ? '0' : undefined)}
        data-testid=${testid('base')}
      >
        <table part="table" aria-label=${name} data-testid=${testid('table')}>
          ${
            this.label
              ? html`<caption>
                  ${this.label}
                </caption>`
              : nothing
          }
          <thead>
            <tr>
              ${
                this.selectable
                  ? html`<th class="check" scope="col">
                      ${this.#check(this.t('all'), all, chosen > 0 && !all, (on) => this.#select(ids, on))}
                    </th>`
                  : nothing
              }
              ${columns.map((column) => this.#header(column))}
            </tr>
          </thead>
          <tbody>
            ${repeat(
              rows,
              (row) => this.#id(row),
              (row) => {
                const id = this.#id(row);
                const on = this.selected.includes(id);
                const title = String(row[columns[0]?.key ?? ''] ?? id);
                return html`<tr ?data-selected=${this.selectable && on}>
                  ${
                    this.selectable
                      ? html`<td class="check">
                          ${this.#check(this.t('row').replace('{name}', title), on, false, (now) =>
                            this.#select([id], now),
                          )}
                        </td>`
                      : nothing
                  }
                  ${columns.map(
                    (column) =>
                      html`<td class=${this.#align(column)}>${this.#cell(column, row)}</td>`,
                  )}
                </tr>`;
              },
            )}
            ${
              rows.length === 0
                ? html`<tr>
                    <td
                      class="empty"
                      colspan=${Math.max(1, columns.length + (this.selectable ? 1 : 0))}
                    >
                      ${this.empty || this.t('empty')}
                    </td>
                  </tr>`
                : nothing
            }
          </tbody>
        </table>
      </div>
      <span class="sr" role="status"
        >${
          said
            ? this.t('sorted')
                .replace('{name}', said.label)
                .replace('{direction}', this.t(this.sortDirection))
            : ''
        }</span
      >`;
  }
}
