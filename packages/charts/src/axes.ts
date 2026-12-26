import { nothing, svg, type PropertyDeclarations, type SVGTemplateResult } from 'lit';

import { Chart } from './chart.js';
import { ticks } from './scale.js';

/** Where things are, in pixels from the start and from the top. */
export interface Frame {
  start: number;
  end: number;
  top: number;
  bottom: number;
  /** Room of one label. */
  band: number;
  marks: number[];
  /** Position of a value on its axis. */
  to: (value: number) => number;
  /** The middle of a label. */
  mid: (index: number) => number;
}

/** What bars and lines share: two axes, the grid and a line to reach. */
export class AxesChart extends Chart {
  static override properties: PropertyDeclarations = {
    max: { type: Number },
    target: { type: Number },
    targetLabel: { type: String, attribute: 'target-label' },
    showValues: { type: Boolean, attribute: 'show-values', reflect: true },
    noGrid: { type: Boolean, attribute: 'no-grid', reflect: true },
  };

  /** Where the axis ends; otherwise at a round number above the largest value. */
  declare max: number | undefined;
  /** Draws a dashed line at this value. */
  declare target: number | undefined;
  /** What stands at that line. */
  declare targetLabel: string;
  /** Writes the values at the marks. */
  declare showValues: boolean;
  /** Leaves the lines of the grid and the numbers of the axis out. */
  declare noGrid: boolean;

  protected frame: Frame | undefined;

  constructor() {
    super();
    this.max = undefined;
    this.target = undefined;
    this.targetLabel = '';
    this.showValues = false;
    this.noGrid = false;
  }

  /** Smallest and largest value to be shown. */
  protected range(): [number, number] {
    const all = this.drawn.flatMap(({ values }) => values.filter((v) => v !== null));
    if (this.target !== undefined) all.push(this.target);
    return [Math.min(0, ...all), Math.max(0, ...all)];
  }

  /** The labels stand beside the bars. */
  protected lying(): boolean {
    return false;
  }

  protected layout(): Frame {
    const { labels } = this.given;
    const lying = this.lying();
    const [low, high] = this.range();
    const room = lying ? this._wide / 90 : this._high / 55;
    const marks = ticks(low, this.max ?? high, Math.max(2, Math.min(6, Math.floor(room))));
    const [from, to] = [marks[0]!, marks.at(-1)!];
    const text = (list: string[]): number => Math.max(0, ...list.map((one) => this.measure(one)));
    const sides = lying ? labels : this.noGrid ? [] : marks.map((v) => this.tick(v));
    const start = sides.length
      ? Math.ceil(Math.min(text(sides), this._wide * (lying ? 0.4 : 0.3))) + 10
      : 2;
    // The last number of a lying axis is centered on the end; values stand behind the bars.
    const end =
      this._wide - (lying ? Math.max(18, this.showValues ? text(this.ends()) + 10 : 0) : 4);
    const top = lying ? (this.target === undefined ? 4 : 20) : this.showValues ? 24 : 12;
    // Numbers under bars below zero need a line of their own above the labels.
    const under = !lying && this.showValues && low < 0 ? 18 : 0;
    const bottom = this._high - under - (lying && this.noGrid ? 4 : 26);
    const [a, b] = lying ? [start, end] : [bottom, top];
    const band = (lying ? bottom - top : end - start) / Math.max(1, labels.length);
    return {
      start,
      end,
      top,
      bottom,
      band,
      marks,
      to: (value) => a + ((Math.max(from, Math.min(to, value)) - from) / (to - from)) * (b - a),
      mid: (index) => (lying ? top : start) + band * (index + 0.5),
    };
  }

  /** The texts behind lying bars. */
  protected ends(): string[] {
    return this.drawn.flatMap(({ values }) => values.map((v) => this.format(v)));
  }

  protected tick(value: number): string {
    return this.format(value, Math.max(...this.range().map(Math.abs)) >= 10_000);
  }

  /** From the start of the text to a place on the screen. */
  protected x(value: number): number {
    return Math.round((this.rtl ? this._wide - value : value) * 100) / 100;
  }

  protected override find(x: number, y: number): number {
    const { frame } = this;
    if (!frame) return -1;
    const from = this.lying() ? y - frame.top : x - frame.start;
    const at = Math.floor(from / frame.band);
    return at < 0 || at >= this.given.labels.length ? -1 : at;
  }

  /** The grid, the numbers and the labels, below the marks. */
  protected axes(frame: Frame): SVGTemplateResult {
    const { start, end, top, bottom, band, marks, to, mid } = frame;
    const { labels } = this.given;
    const lying = this.lying();
    const x = (value: number): number => this.x(value);
    const widest = Math.max(0, ...labels.map((one) => this.measure(one)));
    const step = lying ? 1 : Math.max(1, Math.ceil((widest + 12) / band));
    const grid = this.noGrid
      ? nothing
      : marks.map((value) =>
          lying
            ? svg`<path class="grid" d=${`M${x(to(value))} ${top}V${bottom}`}/><text class="tick mid" x=${x(to(value))} y=${bottom + 18}>${this.tick(value)}</text>`
            : svg`<path class="grid" d=${`M${x(start)} ${to(value)}H${x(end)}`}/><text class="tick last" x=${x(start - 8)} y=${to(value) + 4}>${this.tick(value)}</text>`,
        );
    return svg`${grid}${labels.map((label, i) => {
      if (i % step) return nothing;
      if (!lying)
        return svg`<text class=${this._at === i ? 'tick mid at' : 'tick mid'} x=${x(mid(i))} y=${this._high - 8}>${label}</text>`;
      return svg`<text class=${this._at === i ? 'tick last at' : 'tick last'} x=${x(start - 10)} y=${mid(i) + 4}>${this.short(label, start - 10)}</text>`;
    })}`;
  }

  /** A label that is too long for its place ends in dots; the table has all of it. */
  protected short(text: string, room: number): string {
    if (this.measure(text) <= room + 1) return text;
    let cut = text;
    while (cut && this.measure(`${cut}…`) > room) cut = cut.slice(0, -1);
    return `${cut.trimEnd()}…`;
  }

  #line(at: number): string {
    const { start, end, top, bottom } = this.frame!;
    return this.lying()
      ? `M${this.x(at)} ${top}V${bottom}`
      : `M${this.x(start)} ${at}H${this.x(end)}`;
  }

  /** The line of zero and that of the target. */
  protected over({ to }: Frame): SVGTemplateResult {
    const { target } = this;
    return svg`<path class="zero" d=${this.#line(to(0))}/>${
      target === undefined ? nothing : svg`<path class="target" d=${this.#line(to(target))}/>`
    }`;
  }

  /** The name of the target, above everything, at the end where the marks are farther away. */
  protected goal({ start, end, top, to }: Frame): SVGTemplateResult | typeof nothing {
    const { target } = this;
    if (target === undefined) return nothing;
    const text = `${this.targetLabel || this.t('target')} ${this.format(target)}`;
    const half = this.measure(text) / 2;
    if (this.lying()) {
      const x = this.x(Math.max(half, Math.min(to(target), this._wide - half)));
      return svg`<text class="tick mid goal" x=${x} y=${top - 8}>${text}</text>`;
    }
    const away = (at: number): number =>
      Math.min(...this.drawn.map(({ values }) => Math.abs((values.at(at) ?? Infinity) - target)));
    const x = away(0) > away(-1) ? start + half + 4 : end - half;
    return svg`<text class="tick mid goal" x=${this.x(x)} y=${to(target) - 7}>${text}</text>`;
  }
}
