import { BonbonElement } from 'bonbon-ui/internal';
import { css, html, nothing, svg } from 'lit';

import { strings } from '../charts.strings.js';
import { linePath, parseNumber } from '../scale.js';

/**
 * A small chart without axes, for a line of text, a table or a card with a number.
 *
 * @tag bb-sparkline
 * @summary Word-sized line or bars that show the way a number went.
 * @state idle
 * @testid-part base
 * @motion none
 * @since 0.1.0
 * @csspart base - The picture
 * @cssprop --bb-sparkline-height - Height of the picture
 */
export class BbSparkline extends BonbonElement {
  static override styles = [
    BonbonElement.styles,
    css`
      :host {
        display: block;
        block-size: var(--bb-sparkline-height, 2.5rem);
        padding: 5px;
      }
      svg {
        display: block;
        inline-size: 100%;
        block-size: 100%;
        overflow: visible;
      }
      :host(:dir(rtl)) svg {
        scale: -1 1;
      }
      path {
        fill: none;
        stroke: var(--bb-line);
        stroke-width: 2px;
        stroke-linecap: round;
        stroke-linejoin: round;
        vector-effect: non-scaling-stroke;
      }
      /* Dark in both themes: on a dark page the pastel itself is the contrast. */
      :is(.case, .dot) {
        stroke: var(--bb-on-pastel);
      }
      .case {
        stroke-width: 6px;
      }
      .line {
        stroke: var(--bb-accent);
      }
      .area {
        fill: var(--bb-accent);
        stroke: none;
        opacity: 0.4;
      }
      .dot {
        stroke-width: 11px;
      }
      .dot + .dot {
        stroke: var(--bb-accent);
        stroke-width: 7px;
      }
      .bar {
        fill: color-mix(in srgb, var(--bb-accent) 45%, var(--bb-surface));
      }
      .bar.now {
        fill: var(--bb-accent);
      }
      @media (forced-colors: active) {
        .bar.now {
          fill: Highlight;
        }
      }
    `,
  ];
  static override strings = strings;
  static override properties = {
    values: {
      // `3, 5, 2` or JSON.
      converter: (text: string | null) =>
        (text ?? '')
          .split(/[\s,[\]]+/)
          .filter(Boolean)
          .map((one) => parseNumber(one) ?? 0),
    },
    type: { type: String, reflect: true },
    area: { type: Boolean, reflect: true },
    label: { type: String },
  };

  /** The numbers; as an attribute with commas between them. */
  declare values: number[];
  /** `line` or `bars`. */
  declare type: 'line' | 'bars';
  /** Fills the room under the line. */
  declare area: boolean;
  /** What screen readers say; otherwise the first, last, lowest and highest number. */
  declare label: string;

  constructor() {
    super();
    this.values = [];
    this.type = 'line';
    this.area = false;
    this.label = '';
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  #text(): string {
    if (this.label) return this.label;
    const { values } = this;
    if (!values.length) return this.t('empty');
    const number = new Intl.NumberFormat(this.language);
    const said = {
      first: values[0]!,
      last: values.at(-1)!,
      low: Math.min(...values),
      high: Math.max(...values),
    };
    return Object.entries(said).reduce(
      (text, [key, value]) => text.replace(`{${key}}`, number.format(value)),
      this.t('trend'),
    );
  }

  override render() {
    const values = this.values ?? [];
    const bars = this.type === 'bars';
    // Bars stand on zero; a line may use all of the room.
    const low = Math.min(...values, ...(bars ? [0] : []));
    const high = Math.max(...values, ...(bars ? [0] : []));
    const y = (value: number): number =>
      high === low ? 50 : Math.round(100 - ((value - low) / (high - low)) * 100);
    const step = 100 / Math.max(1, values.length - 1);
    const points = values.map((value, i) => ({
      x: values.length === 1 ? 50 : i * step,
      y: y(value),
    }));
    const last = points.at(-1);
    const band = 100 / Math.max(1, values.length);
    const path = linePath(points, false);
    return html`<svg
      part="base"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      role="img"
      aria-label=${this.#text()}
      data-testid=${this.testIdFor('base') ?? nothing}
    >
      ${
        !last
          ? nothing
          : bars
            ? values.map(
                (value, i) =>
                  svg`<path class=${i === values.length - 1 ? 'bar now' : 'bar'} d=${`M${(i + 0.14) * band} ${y(0)}V${y(value)}H${(i + 0.86) * band}V${y(0)}Z`}/>`,
              )
            : svg`${this.area ? svg`<path class="area" d=${`${path}V100H${points[0]!.x}Z`}/>` : nothing}<path class="case" d=${path}/><path class="line" d=${path}/><path class="dot" d=${`M${last.x} ${last.y}h0`}/><path class="dot" d=${`M${last.x} ${last.y}h0`}/>`
      }
    </svg>`;
  }
}
