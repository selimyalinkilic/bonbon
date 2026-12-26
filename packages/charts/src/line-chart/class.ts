import { html, nothing, svg, type TemplateResult } from 'lit';

import { AxesChart } from '../axes.js';
import { Chart, type ChartSeries, type Drawn } from '../chart.js';
import { markerOf } from '../looks.js';
import { linePath, type Point } from '../scale.js';

export type { ChartSeries };

/**
 * Lines that show how numbers change.
 *
 * @tag bb-line-chart
 * @summary Line chart from a table or from data, straight or smooth, with or without an area.
 * @state idle
 * @testid-part base legend toggle plot points tip table
 * @motion the lines draw themselves when they come into view
 * @since 0.1.0
 * @slot - A table with the numbers: labels in the first column, names of the series in the header
 * @csspart base - The whole chart
 * @csspart legend - The list of the series
 * @csspart toggle - The button that shows the table
 * @csspart plot - The picture
 * @csspart points - The unseen range input that takes the keyboard
 * @csspart tip - The readout beside the mark
 * @csspart table - The numbers as a table
 * @csspart empty - The text of a chart without numbers
 * @cssprop --bb-chart-height - Height of the picture
 * @fires {CustomEvent<{ name: string; shown: boolean }>} bb-toggle - The user switched a series on or off
 */
export class BbLineChart extends AxesChart {
  static override styles = Chart.styles;
  static override properties = {
    smooth: { type: Boolean, reflect: true },
    area: { type: Boolean, reflect: true },
    min: { type: Number },
  };

  /** Rounds the line between the points. */
  declare smooth: boolean;
  /** Fills the room under the line. */
  declare area: boolean;
  /** Where the axis begins; otherwise at zero. */
  declare min: number | undefined;

  constructor() {
    super();
    this.smooth = false;
    this.area = false;
    this.min = undefined;
  }

  protected override lines(): boolean {
    return true;
  }

  protected override range(): [number, number] {
    const [low, high] = super.range();
    return [this.min ?? low, high];
  }

  #point(one: Drawn, at: number): Point | undefined {
    const value = one.values[at];
    if (value === null || value === undefined) return undefined;
    return { x: this.x(this.frame!.mid(at)), y: this.frame!.to(value) };
  }

  protected override spot(at: number) {
    if (!this.frame) return undefined;
    const all = this.drawn.map((one) => this.#point(one, at)?.y ?? Infinity);
    const y = Math.min(...all);
    return { x: this.frame.mid(at), y: Number.isFinite(y) ? y : this.frame.top, half: 8 };
  }

  /** The points without the gaps between them. */
  #runs(one: Drawn): Point[][] {
    const runs: Point[][] = [[]];
    this.given.labels.forEach((_, i) => {
      const point = this.#point(one, i);
      if (point) runs.at(-1)!.push(point);
      else if (runs.at(-1)!.length) runs.push([]);
    });
    return runs.filter((run) => run.length);
  }

  #line(one: Drawn) {
    const frame = this.frame!;
    const runs = this.#runs(one);
    const path = runs.map((run) => linePath(run, this.smooth)).join('');
    const foot = frame.to(Math.max(0, frame.marks[0]!));
    const last = this.given.labels.length - 1;
    const every = frame.band >= 22;
    const area = this.area
      ? svg`<path class="area" fill=${one.paint} d=${runs
          .map((run) => `${linePath(run, this.smooth)}V${foot}H${run[0]!.x}Z`)
          .join('')}/>`
      : nothing;
    return svg`${area}<path class="case" pathLength="1" d=${path}/><path class="line" pathLength="1" stroke=${one.paint} d=${path}/>${this.given.labels.map(
      (_, i) => {
        const point = this.#point(one, i);
        if (!point || !(every || i === last || i === this._at)) return nothing;
        // The group has the place: `scale` on the point itself would move it as well.
        return svg`<g transform=${`translate(${point.x} ${point.y})`}><path class=${i === this._at ? 'mark at' : 'mark'} data-i=${i} fill=${one.paint} d=${markerOf(one.index)}/></g>`;
      },
    )}`;
  }

  #values() {
    const { labels } = this.given;
    const { drawn } = this;
    // One line has room for all its numbers, several of them only for the last.
    const which = drawn.length === 1 ? labels.map((_, i) => i) : [labels.length - 1];
    const wide = Math.max(
      0,
      ...drawn.flatMap(({ values }) => values.map((v) => this.measure(this.format(v)))),
    );
    const step = drawn.length === 1 ? Math.ceil((wide + 10) / this.frame!.band) : 1;
    const taken: number[] = [];
    return which.map((i) => {
      if ((labels.length - 1 - i) % step) return nothing;
      return drawn.map((one) => {
        const point = this.#point(one, i);
        if (!point || (drawn.length > 1 && taken.some((y) => Math.abs(y - point.y) < 16)))
          return nothing;
        taken.push(point.y);
        // The last one ends at the edge and does not run over it.
        const half = this.measure(this.format(one.values[i])) / 2;
        const x = Math.max(half + 1, Math.min(point.x, this._wide - half - 1));
        return svg`<text class="value mid" x=${x} y=${point.y - 12}>${this.format(one.values[i])}</text>`;
      });
    });
  }

  protected override draw(): TemplateResult {
    const frame = (this.frame = this.layout());
    const at = this._at;
    return html`<svg
      class="picture"
      viewBox=${`0 0 ${this._wide} ${this._high}`}
      aria-hidden="true"
    >
      ${this.axes(frame)}${this.over(frame)}${
        at < 0
          ? nothing
          : svg`<path class="cross" d=${`M${this.x(frame.mid(at))} ${frame.top}V${frame.bottom}`}/>`
      }${this.drawn.map((one) => this.#line(one))}${this.goal(frame)}${
        this.showValues ? svg`<g class="values">${this.#values()}</g>` : nothing
      }
    </svg>`;
  }
}
