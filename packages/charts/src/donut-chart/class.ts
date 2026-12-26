import { html, nothing, svg, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { Chart, type ChartSeries } from '../chart.js';
import { colorOf, patternFill } from '../looks.js';
import { ringPath } from '../scale.js';

export type { ChartSeries };

/**
 * One whole and its parts.
 *
 * @tag bb-donut-chart
 * @summary Donut or pie chart from a table or from data, with the parts and their shares beside it.
 * @state idle
 * @testid-part base legend toggle plot points center table
 * @motion the ring turns in when it comes into view
 * @since 0.1.0
 * @slot - A table with the numbers: names of the parts in the first column, the numbers in the second
 * @csspart base - The whole chart
 * @csspart legend - The list of the parts
 * @csspart toggle - The button that shows the table
 * @csspart plot - The ring
 * @csspart points - The unseen range input that takes the keyboard
 * @csspart center - The number in the ring
 * @csspart table - The numbers as a table
 * @csspart empty - The text of a chart without numbers
 * @cssprop --bb-chart-height - Height and width of the ring
 */
export class BbDonutChart extends Chart {
  static override styles = Chart.styles;
  static override properties = {
    pie: { type: Boolean, reflect: true },
    centerLabel: { type: String, attribute: 'center-label' },
  };

  /** Fills the hole; the total is gone then. */
  declare pie: boolean;
  /** What stands under the total in the ring. */
  declare centerLabel: string;

  constructor() {
    super();
    this.pie = false;
    this.centerLabel = '';
  }

  get #parts() {
    const { labels, series } = this.given;
    // A part cannot be less than nothing.
    const values = labels.map((_, i) => Math.max(0, series[0]?.values[i] ?? 0));
    const total = values.reduce((sum, value) => sum + value, 0);
    let from = 0;
    return labels.map((label, index) => {
      const value = values[index]!;
      const share = total ? value / total : 0;
      const start = from;
      from += share;
      return {
        label,
        index,
        value,
        share,
        from: start,
        to: from,
        paint: colorOf(index, undefined, false),
      };
    });
  }

  #share(share: number): string {
    return new Intl.NumberFormat(this.language, {
      style: 'percent',
      maximumFractionDigits: share > 0 && share < 0.01 ? 1 : 0,
    }).format(share);
  }

  protected override said(at: number): string {
    const part = this.#parts[at];
    return part ? `${part.label}: ${this.format(part.value)}, ${this.#share(part.share)}` : '';
  }

  protected override find(x: number, y: number): number {
    const size = Math.min(this._wide, this._high);
    const [dx, dy] = [(this.rtl ? -1 : 1) * (x - this._wide / 2), y - this._high / 2];
    const away = Math.hypot(dx, dy) / (size / 2);
    if (away > 1 || (!this.pie && away < 0.6)) return -1;
    const share = (Math.atan2(dx, -dy) / (2 * Math.PI) + 1) % 1;
    return this.#parts.findIndex(({ from, to }) => share >= from && share < to);
  }

  protected override legend(): TemplateResult | typeof nothing {
    if (this.noLegend) return nothing;
    return html`<ul part="legend" class="parts" data-testid=${ifDefined(this.testIdFor('legend'))}>
      ${this.#parts.map(
        (part) =>
          html`<li
            class=${this._at >= 0 && this._at !== part.index ? 'dim' : ''}
            @pointerenter=${() => this.look(part.index)}
            @pointerleave=${() => this.look(-1)}
          >
            ${this.swatch(part, false)}<span class="of">${part.label}</span
            ><b>${this.format(part.value)}</b><span class="share">${this.#share(part.share)}</span>
          </li>`,
      )}
    </ul>`;
  }

  protected override draw(): TemplateResult {
    const parts = this.#parts;
    const now = parts[this._at];
    const total = parts.reduce((sum, { value }) => sum + value, 0);
    return html`${this.defs()}<svg
        class="picture ring"
        viewBox="-100 -100 200 200"
        aria-hidden="true"
      >
        ${svg`<g class="turn">${total ? nothing : svg`<path class="none" d=${ringPath(0, 1, 97, this.pie ? 0 : 60)} fill-rule="evenodd"/>`}${parts.map(
          ({ index, from, to, share, paint }) => {
            if (!share) return nothing;
            const path = ringPath(from, to, 97, this.pie ? 0 : 60);
            const over = patternFill(this.uid, index, this.plain);
            const dim = this._at >= 0 && this._at !== index ? 'part dim' : 'part';
            return svg`<g class=${dim}><path class="slice" fill-rule="evenodd" d=${path} fill=${paint}/>${
              over ? svg`<path fill-rule="evenodd" d=${path} fill=${over}/>` : nothing
            }</g>`;
          },
        )}</g>`}
      </svg>
      ${
        this.pie && !now
          ? nothing
          : html`<div
              part="center"
              class=${this.pie ? 'chip' : ''}
              aria-hidden="true"
              data-testid=${ifDefined(this.testIdFor('center'))}
            >
              <b>${this.format(now ? now.value : total, !now && total >= 10_000)}</b
              ><span>${now ? now.label : this.centerLabel || this.t('total')}</span>
            </div>`
      }`;
  }
}
