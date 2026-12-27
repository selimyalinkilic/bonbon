import { html, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { HostLabelMixin } from '../../internal/host-label.js';

import { drawCorners, drawModules, holeFor } from './draw.js';
import { encode, type Level } from './encode.js';
import { strings } from './qr-code.strings.js';
import { styles } from './qr-code.styles.js';

/** Light modules around the code, which a camera needs to find it. */
const QUIET = 4;

const LEVELS: Readonly<Record<string, Level>> = {
  low: 'L',
  medium: 'M',
  quartile: 'Q',
  high: 'H',
};

/**
 * A QR code, drawn in the page.
 *
 * @tag bb-qr-code
 * @summary QR code for a link or a text as a sharp drawing, with square or round modules and room for a logo.
 * @state idle | invalid
 * @testid-part base code
 * @motion none
 * @since 0.1.0
 * @slot - A logo for the middle; the code then corrects more errors
 * @csspart base - The light square
 * @csspart code - The drawing
 * @csspart logo - The place of the logo
 * @cssprop --bb-qr-code-size - Side of the code
 * @cssprop --bb-qr-code-color - Color of the modules, darker than the background
 * @cssprop --bb-qr-code-background - Color behind them
 */
export class BbQrCode extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    value: { type: String },
    label: { type: String },
    level: { type: String, reflect: true },
    look: { type: String, reflect: true },
    framed: { type: Boolean, reflect: true },
    _logo: { state: true },
  };

  /** The link or text in the code, up to about 2300 letters. */
  declare value: string;
  /** Accessible name; what the code holds when empty. */
  declare label: string;
  /** How much may be dirty or covered: `low` 7%, `medium` 15%, `quartile` 25%, `high` 30%. */
  declare level: 'low' | 'medium' | 'quartile' | 'high';
  /** Shape of the modules: `square` or `round`. */
  declare look: 'square' | 'round';
  /** Draws the border and the hard shadow of a card. */
  declare framed: boolean;
  declare _logo: boolean;

  #grid: boolean[][] | undefined;

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.level = 'medium';
    this.look = 'square';
    this.framed = false;
    this._logo = false;
  }

  readonly #onSlot = (): void => {
    this._logo = this.children.length > 0;
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    // Over server markup the slot is filled before anyone hears of it.
    if (!this.served) this._logo = this.children.length > 0;
    if (changed.has('value') || changed.has('level') || changed.has('_logo')) {
      const level: Level = this._logo ? 'H' : (LEVELS[this.level] ?? 'M');
      this.#grid = encode(this.value, level);
    }
    this.setState(this.#grid ? 'idle' : 'invalid');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const grid = this.#grid;
    if (!grid)
      return html`<div part="base" data-testid=${testid('base')}>
        <p class="long">${this.t('long')}</p>
      </div>`;
    const width = grid.length;
    const round = this.look === 'round';
    const side = width + QUIET * 2;
    const name = this.label || this.ariaLabel || this.t('label').replace('{value}', this.value);
    return html`<div part="base" data-testid=${testid('base')}>
      <svg
        part="code"
        role="img"
        aria-label=${name}
        viewBox="${-QUIET} ${-QUIET} ${side} ${side}"
        shape-rendering=${round ? 'auto' : 'crispEdges'}
        data-testid=${testid('code')}
      >
        ${svg`<rect class="light" x=${-QUIET} y=${-QUIET} width=${side} height=${side}></rect>
          <path class="dark" fill-rule="evenodd" d=${drawCorners(width, round)}></path>
          <path class="dark" d=${drawModules(grid, round, this._logo ? holeFor(width) : 0)}></path>`}
      </svg>
      <div part="logo"><slot @slotchange=${this.#onSlot}></slot></div>
    </div>`;
  }
}
