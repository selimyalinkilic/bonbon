import { html, nothing, svg, type TemplateResult } from 'lit';

import { AxesChart } from '../axes.js';
import { Chart, type ChartSeries, type Drawn } from '../chart.js';
import { patternFill } from '../looks.js';

export type { ChartSeries };

interface Bar {
  one: Drawn;
  value: number;
  from: number;
  to: number;
  /** Position across the direction of the bar, and its thickness. */
  side: number;
  thick: number;
}

/**
 * Bars that compare numbers, side by side or on top of each other.
 *
 * @tag bb-bar-chart
 * @summary Bar chart from a table or from data, standing or lying, grouped or stacked.
 * @state idle
 * @testid-part base legend toggle plot points tip table
 * @motion the bars grow one after the other when they come into view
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
export class BbBarChart extends AxesChart {
  static override styles = Chart.styles;
  static override properties = {
    stacked: { type: Boolean, reflect: true },
    horizontal: { type: Boolean, reflect: true },
  };

  /** Puts the series on top of each other. */
  declare stacked: boolean;
  /** Lets the bars lie, for long labels. */
  declare horizontal: boolean;

  constructor() {
    super();
    this.stacked = false;
    this.horizontal = false;
  }

  protected override lying(): boolean {
    return this.horizontal;
  }

  /** Sum of the values above and below zero at a label. */
  #sums(at: number): [number, number] {
    let [below, above] = [0, 0];
    for (const { values } of this.drawn) {
      const value = values[at] ?? 0;
      if (value < 0) below += value;
      else above += value;
    }
    return [below, above];
  }

  protected override range(): [number, number] {
    const [low, high] = super.range();
    if (!this.stacked) return [low, high];
    const sums = this.given.labels.map((_, i) => this.#sums(i));
    return [
      Math.min(0, this.target ?? 0, ...sums.map(([a]) => a)),
      Math.max(0, this.target ?? 0, ...sums.map(([, b]) => b)),
    ];
  }

  protected override ends(): string[] {
    if (!this.stacked) return super.ends();
    return this.given.labels.map((_, i) => this.format(this.#sums(i)[1]));
  }

  #bars(at: number): Bar[] {
    const { band, mid, to } = this.frame!;
    const { drawn } = this;
    const across = this.stacked ? 1 : drawn.length;
    const gap = across > 1 ? Math.round(Math.min(4, band / 20)) : 0;
    // Whole pixels: the rims are sharp, and those of a stack lie exactly on each other.
    const thick = Math.max(
      1,
      Math.round(Math.min(44, (band * 0.76 - gap * (across - 1)) / across)),
    );
    const first = Math.round(mid(at) - (thick * across + gap * (across - 1)) / 2);
    let [below, above] = [0, 0];
    return drawn.flatMap((one, i) => {
      const value = one.values[at];
      if (value === null || value === undefined) return [];
      let from = 0;
      if (this.stacked) {
        from = value < 0 ? below : above;
        if (value < 0) below += value;
        else above += value;
      }
      return {
        one,
        value,
        from: to(from),
        to: to(from + value),
        side: first + (this.stacked ? 0 : i * (thick + gap)),
        thick,
      };
    });
  }

  protected override spot(at: number) {
    if (!this.frame) return undefined;
    const { mid, band, start, to } = this.frame;
    const bars = this.#bars(at);
    if (this.horizontal) {
      const far = Math.max(to(0), ...bars.map((bar) => Math.max(bar.from, bar.to)));
      return { x: (start + far) / 2, y: mid(at) - band / 2 + 6, half: (far - start) / 2 };
    }
    return {
      x: mid(at),
      y: Math.min(to(0), ...bars.map((bar) => Math.min(bar.from, bar.to))),
      half: band / 2,
    };
  }

  #bar({ one, value, from, to, side, thick }: Bar, end: boolean) {
    const { horizontal } = this;
    // The foot goes through the line of zero, where it is cut, or below the next one of the stack:
    // so only the end of a bar is round.
    const foot = 14;
    const away = Math.sign(to - from) || (horizontal ? 1 : -1);
    const [a, b] = [from - away * foot, to];
    const [low, long] = [Math.min(a, b), Math.abs(b - a)];
    if (value === 0) return nothing;
    const box = horizontal
      ? { x: this.rtl ? this._wide - low - long : low, y: side, w: long, h: thick }
      : { x: this.x(side) - (this.rtl ? thick : 0), y: low, w: thick, h: long };
    const kind = `bar${end ? ' end' : ''}${thick < 8 ? ' thin' : ''}`;
    const over = patternFill(this.uid, one.index, this.plain);
    const rect = (paint: string, of: string) =>
      svg`<rect class=${of} x=${box.x} y=${box.y} width=${box.w} height=${box.h} fill=${paint}/>`;
    return svg`${rect(one.paint, kind)}${over ? rect(over, `${kind} over`) : nothing}`;
  }

  #values(at: number, bars: Bar[]) {
    const { frame, horizontal } = this;
    const text = (value: number, end: number, mid: number, below: boolean) =>
      horizontal
        ? svg`<text class="value" x=${this.x(end + 6)} y=${mid + 4}>${this.format(value)}</text>`
        : svg`<text class="value mid" x=${this.x(mid)} y=${below ? end + 16 : end - 7}>${this.format(value)}</text>`;
    if (this.stacked) {
      const [, sum] = this.#sums(at);
      return text(sum, frame!.to(sum), frame!.mid(at), false);
    }
    // Numbers that run into each other say nothing; the readout has them.
    const wide = Math.max(0, ...bars.map(({ value }) => this.measure(this.format(value))));
    if (!horizontal && wide > (bars.length > 1 ? bars[0]!.thick + 4 : frame!.band)) return nothing;
    if (horizontal && bars.some(({ thick }) => thick < 12)) return nothing;
    return bars.map((bar) =>
      text(
        bar.value,
        horizontal ? Math.max(bar.to, bar.from) : bar.to,
        bar.side + bar.thick / 2,
        bar.value < 0,
      ),
    );
  }

  protected override draw(): TemplateResult {
    const frame = (this.frame = this.layout());
    const { labels } = this.given;
    const { _wide: wide, _high: high, horizontal } = this;
    const zero = frame.to(0);
    // Above and below zero, each cut at the line.
    const side = (sign: 1 | -1) => {
      // The part from the top to the line, or the one from the left; right to left it is turned.
      const first = (sign > 0 !== horizontal) !== (horizontal && this.rtl);
      const line = horizontal ? this.x(zero) : zero;
      const [from, size] = first ? [0, line] : [line, (horizontal ? wide : high) - line];
      const cut = horizontal
        ? { x: from, y: 0, w: size, h: high }
        : { x: 0, y: from, w: wide, h: size };
      const id = `${this.uid}-${sign > 0 ? 'up' : 'down'}`;
      return svg`<clipPath id=${id}><rect x=${cut.x} y=${cut.y} width=${cut.w} height=${cut.h}/></clipPath><g clip-path=${`url(#${id})`}>${labels.map(
        (_, i) => {
          const bars = this.#bars(i).filter(({ value }) => (sign > 0 ? value > 0 : value < 0));
          if (!bars.length) return nothing;
          const dim = this._at >= 0 && this._at !== i ? ' dim' : '';
          // The last one of a stack lies below, so that its round end does not show in the next.
          const order = this.stacked ? [...bars].reverse() : bars;
          return svg`<g class=${`column${sign > 0 ? '' : ' down'}${dim}`} data-i=${i}>${order.map(
            (bar, k) => this.#bar(bar, !this.stacked || k === 0),
          )}</g>`;
        },
      )}</g>`;
    };
    return html`${this.defs()}<svg
        class="picture"
        viewBox=${`0 0 ${wide} ${high}`}
        aria-hidden="true"
      >
        ${this.axes(frame)}${side(1)}${frame.marks[0]! < 0 ? side(-1) : nothing}${this.over(frame)}${this.goal(frame)}${
          this.showValues
            ? svg`<g class="values">${labels.map((_, i) => this.#values(i, this.#bars(i)))}</g>`
            : nothing
        }
      </svg>`;
  }
}
