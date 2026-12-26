import { BonbonElement, emit, isRtl, uniqueId } from 'bonbon-ui/internal';
import {
  html,
  isServer,
  nothing,
  svg,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { styles } from './chart.styles.js';
import { strings } from './charts.strings.js';
import { colorOf, markerOf, patternFill, patterns } from './looks.js';
import { parseNumber } from './scale.js';

/** One row of numbers with its name. */
export interface ChartSeries {
  /** Its name in the legend. */
  name: string;
  /** A number for each label; `null` leaves a gap. */
  values: (number | null)[];
  /** `lilac`, `butter`, `sky`, `peach`, `mint`, `pink` or any CSS color. */
  color?: string;
}

/** A series as it is drawn. */
export interface Drawn extends ChartSeries {
  index: number;
  paint: string;
}

let ruler: CanvasRenderingContext2D | null | undefined;

/** What the charts have in common: the numbers, the legend, the table and the readout. */
export class Chart extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties: PropertyDeclarations = {
    label: { type: String },
    labels: { type: Array },
    series: { type: Array },
    currency: { type: String },
    unit: { type: String },
    compact: { type: Boolean },
    noLegend: { type: Boolean, attribute: 'no-legend', reflect: true },
    plain: { type: Boolean, reflect: true },
    withTable: { type: Boolean, attribute: 'with-table', reflect: true },
    _read: { state: true },
    _off: { state: true },
    _at: { state: true },
    _wide: { state: true },
    _high: { state: true },
    _table: { state: true },
  };

  /** Name of the chart for screen readers. */
  declare label: string;
  /** What the numbers stand for, for example the months; as an attribute JSON. */
  declare labels: string[];
  /** The numbers, `{ name, values, color }` for each series; as an attribute JSON. */
  declare series: { name: string; values: (number | null)[]; color?: string }[];
  /** Writes the numbers as money: `USD`, `EUR`. */
  declare currency: string;
  /** Writes the numbers with a unit that `Intl.NumberFormat` knows: `percent`, `celsius`, `kilometer`. */
  declare unit: string;
  /** Writes large numbers short: 12K. */
  declare compact: boolean;
  /** Leaves the legend out. */
  declare noLegend: boolean;
  /** Leaves out the patterns that tell the colors apart. */
  declare plain: boolean;
  /** Shows a button that turns the chart into a table. */
  declare withTable: boolean;
  /** What the table in the slot says. */
  declare protected _read: { labels: string[]; series: ChartSeries[] };
  /** Names of the series that are switched off. */
  declare protected _off: readonly string[];
  /** The label that is looked at, or -1. */
  declare protected _at: number;
  declare protected _wide: number;
  declare protected _high: number;
  declare protected _table: boolean;

  protected readonly uid = uniqueId('bb-chart');
  #size: ResizeObserver | undefined;
  #seen: IntersectionObserver | undefined;
  #cells: MutationObserver | undefined;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.label = '';
    this.labels = [];
    this.series = [];
    this.currency = '';
    this.unit = '';
    this.compact = false;
    this.noLegend = false;
    this.plain = false;
    this.withTable = false;
    this._read = { labels: [], series: [] };
    this._off = [];
    this._at = -1;
    this._wide = 0;
    this._high = 0;
    this._table = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer) return;
    this.#cells = new MutationObserver(this.#readTable);
    this.#cells.observe(this, { childList: true, subtree: true, characterData: true });
    this.#readTable();
    if (this.hasUpdated) this.#watch();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#cells?.disconnect();
    this.#size?.disconnect();
    this.#seen?.disconnect();
    clearTimeout(this.#timer);
  }

  protected override firstUpdated(): void {
    this.#watch();
  }

  #watch(): void {
    const plot = this.renderRoot.querySelector('[part~="plot"]');
    if (!plot) return;
    this.#size = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect;
      // Behind another view there is no room; the picture waits as it is.
      if (width && height) [this._wide, this._high] = [Math.round(width), Math.round(height)];
    });
    this.#size.observe(plot);
    // It grows when somebody sees it, not far below the screen.
    this.#seen = new IntersectionObserver((entries) => {
      if (!entries.some((one) => one.isIntersecting)) return;
      this.toggleAttribute('data-seen', true);
      this.#seen?.disconnect();
    });
    this.#seen.observe(plot);
  }

  readonly #readTable = (): void => {
    const table = this.querySelector('table');
    if (!table) return;
    const rows = [...table.rows].map((row) => [...row.cells]);
    const head = table.tHead ? rows.shift() : undefined;
    const body = rows.filter((row) => row.length > 1 && !row[0]!.closest('tfoot'));
    this._read = {
      labels: body.map(([first]) => first!.textContent.trim()),
      series: Array.from({ length: Math.max(0, ...body.map((row) => row.length - 1)) }, (_, i) => {
        const color = head?.[i + 1]?.dataset['color'];
        return {
          name: head?.[i + 1]?.textContent.trim() ?? '',
          values: body.map((row) => {
            const cell = row[i + 1];
            return cell ? parseNumber(cell.dataset['value'] ?? cell.textContent) : null;
          }),
          ...(color ? { color } : {}),
        };
      }),
    };
  };

  protected get given(): { labels: string[]; series: ChartSeries[] } {
    if (this.series?.length) return { labels: this.labels ?? [], series: this.series };
    return this._read;
  }

  /** The series that are switched on. */
  protected get drawn(): Drawn[] {
    const { series } = this.given;
    return series
      .map((one, index) => ({
        ...one,
        index,
        paint: colorOf(index, one.color, series.length === 1),
      }))
      .filter(({ name }) => !this._off.includes(name));
  }

  protected format(value: number | null | undefined, short = false): string {
    if (value === null || value === undefined) return this.t('none');
    const notation = short || this.compact ? { notation: 'compact' as const } : {};
    const digits = { maximumFractionDigits: 2, ...notation };
    const style = this.currency
      ? {
          style: 'currency' as const,
          currency: this.currency,
          minimumFractionDigits: Number.isInteger(value) || short || this.compact ? 0 : 2,
        }
      : this.unit
        ? { style: 'unit' as const, unit: this.unit }
        : {};
    try {
      return new Intl.NumberFormat(this.language, { ...digits, ...style }).format(value);
    } catch {
      // A currency or a unit that does not exist: the number alone is still right.
      return new Intl.NumberFormat('en', digits).format(value);
    }
  }

  /** How wide a text on the axis is. */
  protected measure(text: string): number {
    ruler ??= document.createElement('canvas').getContext('2d');
    if (!ruler) return text.length * 7;
    ruler.font = `600 12px ${getComputedStyle(this).getPropertyValue('--bb-font-sans') || 'sans-serif'}`;
    return ruler.measureText(text).width;
  }

  protected get rtl(): boolean {
    return !isServer && isRtl(this);
  }

  protected look(at: number): void {
    clearTimeout(this.#timer);
    if (at === this._at) return;
    this._at = at;
  }

  /** The label under the pointer. */
  protected find(_x: number, _y: number): number {
    return -1;
  }

  readonly #onPoint = (event: PointerEvent): void => {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const x = event.clientX - box.left;
    this.look(this.find(this.rtl ? box.width - x : x, event.clientY - box.top));
  };

  readonly #onLeave = (event: PointerEvent): void => {
    // A finger that is gone leaves time to read.
    if (event.pointerType === 'touch') this.#timer = setTimeout(() => this.look(-1), 3000);
    else this.look(-1);
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this._at >= 0) {
      event.stopPropagation();
      this.look(-1);
    }
  };

  #toggle(name: string): void {
    const { series } = this.given;
    const off = this._off.includes(name)
      ? this._off.filter((one) => one !== name)
      : [...this._off, name];
    // One has to stay, or there is no chart.
    if (series.every((one) => off.includes(one.name))) return;
    this._off = off;
    emit(this, 'bb-toggle', { name, shown: !off.includes(name) });
  }

  protected override willUpdate(_changed: PropertyValues<this>): void {
    this.setState('idle');
    if (this._at >= this.given.labels.length) this._at = -1;
  }

  protected override updated(_changed: PropertyValues<this>): void {
    if (isServer) return;
    this.renderRoot
      .querySelectorAll<SVGElement>('[data-i]')
      .forEach((one) => one.style.setProperty('--bb-i', one.dataset['i']!));
    this.#place();
  }

  /** Puts the readout above the mark, or beside it when there is no room. */
  #place(): void {
    const tip = this.renderRoot.querySelector<HTMLElement>('[part~="tip"]');
    const spot = this._at < 0 ? undefined : this.spot(this._at);
    if (!tip || !spot) return;
    const { offsetWidth: w, offsetHeight: h } = tip;
    const x = this.rtl ? this._wide - spot.x : spot.x;
    let left = x - w / 2;
    let top = spot.y - h - 16;
    // A bit above the picture is better than on the marks beside it.
    if (top < -40) {
      top = Math.max(0, Math.min(spot.y - h / 2, this._high - h));
      left = x + spot.half + 12;
      if (left + w > this._wide) left = x - spot.half - 12 - w;
    }
    left = Math.max(0, Math.min(left, this._wide - w));
    tip.style.translate = `${Math.round(left)}px ${Math.round(top)}px`;
  }

  /** Where the readout points to, and half the width of the mark. */
  protected spot(_at: number): { x: number; y: number; half: number } | undefined {
    return undefined;
  }

  /** The picture. */
  protected draw(): TemplateResult | typeof nothing {
    return nothing;
  }

  /** The sample of a series in the legend and in the readout. */
  protected swatch(
    { index, paint }: Pick<Drawn, 'index' | 'paint'>,
    line: boolean,
  ): TemplateResult {
    if (line)
      return html`<svg class="swatch" viewBox="-10 -8 20 16" aria-hidden="true">
        ${svg`<path class="case" d="M-10 0h20"/><path class="line" d="M-10 0h20" stroke=${paint}/><path class="mark" d=${markerOf(index)} fill=${paint}/>`}
      </svg>`;
    const over = patternFill(this.uid, index, this.plain);
    return html`<svg class="swatch box" viewBox="0 0 16 16" aria-hidden="true">
      ${svg`<rect class="bar" x="1" y="1" width="14" height="14" rx="4" fill=${paint}/>${over ? svg`<rect x="1" y="1" width="14" height="14" rx="4" fill=${over}/>` : nothing}`}
    </svg>`;
  }

  protected lines(): boolean {
    return false;
  }

  protected legend(): TemplateResult | typeof nothing {
    const { series } = this.given;
    if (this.noLegend || series.length < 2) return nothing;
    return html`<ul part="legend" data-testid=${ifDefined(this.testIdFor('legend'))}>
      ${series.map(
        ({ name, color }, index) =>
          html`<li>
            <button
              type="button"
              aria-pressed=${this._off.includes(name) ? 'false' : 'true'}
              @click=${() => this.#toggle(name)}
            >
              ${this.swatch({ index, paint: colorOf(index, color, false) }, this.lines())}${name}
            </button>
          </li>`,
      )}
    </ul>`;
  }

  /** The numbers at a label, as they are read out. */
  protected said(at: number): string {
    const { labels, series } = this.given;
    const all = this.drawn.map(({ name, values }) =>
      [series.length > 1 ? name : '', this.format(values[at])].filter(Boolean).join(' '),
    );
    return `${labels[at] ?? ''}: ${all.join(', ')}`;
  }

  protected tip(at: number): TemplateResult {
    const { labels, series } = this.given;
    return html`<span class="of">${labels[at]}</span>
      <ul>
        ${this.drawn.map(
          (one) =>
            html`<li>
              ${series.length > 1 ? this.swatch(one, this.lines()) : nothing}<b>${this.format(one.values[at])}</b>${series.length > 1 ? html`<span>${one.name}</span>` : nothing}
            </li>`,
        )}
      </ul>`;
  }

  #numbers(): TemplateResult | typeof nothing {
    const { labels, series } = this.given;
    // The table in the slot says it already.
    if (!this.series?.length) return nothing;
    return html`<table>
      <thead>
        <tr>
          <th scope="col">${this.t('name')}</th>
          ${series.map(({ name }) => html`<th scope="col">${name || this.label}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${labels.map(
          (label, i) =>
            html`<tr>
              <th scope="row">${label}</th>
              ${series.map(({ values }) => html`<td>${this.format(values[i])}</td>`)}
            </tr>`,
        )}
      </tbody>
    </table>`;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const { labels, series } = this.given;
    const name = this.label || this.t('chart');
    const count = labels.length;
    // Until there is a script the table takes the place of the picture.
    const table = this._table || this.served;
    const legend = table ? nothing : this.legend();
    const empty = !this.served && (count === 0 || series.length === 0);
    return html`<div part="base" role="group" aria-label=${name} data-testid=${testid('base')}>
      ${
        this.served || (legend === nothing && !this.withTable)
          ? nothing
          : html`<div class="head">
              ${legend}
              ${
                this.withTable
                  ? html`<button
                      part="toggle"
                      type="button"
                      data-testid=${testid('toggle')}
                      @click=${() => {
                        this._table = !this._table;
                        this._at = -1;
                      }}
                    >
                      ${this.t(this._table ? 'showChart' : 'showTable')}
                    </button>`
                  : nothing
              }
            </div>`
      }
      <div class="view">
        <div
          part="plot"
          ?hidden=${table}
          data-testid=${testid('plot')}
          @pointermove=${this.#onPoint}
          @pointerdown=${this.#onPoint}
          @pointerleave=${this.#onLeave}
        >
          ${empty ? html`<p part="empty">${this.t('empty')}</p>` : nothing}
          ${
            empty || this.served || !this._wide
              ? nothing
              : html`${this.draw()}<input
                    type="range"
                    part="points"
                    min="0"
                    max=${Math.max(0, count - 1)}
                    .value=${String(Math.max(0, this._at))}
                    aria-label=${name}
                    aria-valuetext=${this.said(Math.max(0, this._at))}
                    data-testid=${testid('points')}
                    @focus=${(event: Event) =>
                      this.look(Number((event.target as HTMLInputElement).value))}
                    @input=${(event: Event) =>
                      this.look(Number((event.target as HTMLInputElement).value))}
                    @blur=${() => this.look(-1)}
                    @keydown=${this.#onKeydown}
                  />`
          }
          ${
            this._at < 0 || !this.spot(this._at)
              ? nothing
              : html`<div part="tip" aria-hidden="true" data-testid=${testid('tip')}>
                  ${this.tip(this._at)}
                </div>`
          }
        </div>
        <div part="table" class=${table ? 'shown' : 'sr'} data-testid=${testid('table')}>
          <slot></slot>${this.#numbers()}
        </div>
      </div>
    </div>`;
  }

  protected defs(): TemplateResult {
    return html`<svg class="defs" aria-hidden="true">
      ${svg`<defs>${patterns(this.uid)}</defs>`}
    </svg>`;
  }
}
