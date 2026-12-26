import { html, nothing, svg } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { strings } from './stat.strings.js';
import { styles } from './stat.styles.js';

const ARROWS = {
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  flat: 'M5 12h14',
} as const;

/**
 * One number that matters, with its name and how it changed.
 *
 * @tag bb-stat
 * @summary Number with a label, the change since last time and room for an icon and a note.
 * @state idle
 * @testid-part base label value change note
 * @motion none
 * @since 0.1.0
 * @slot - A note under the number
 * @slot value - The number, when it needs markup
 * @slot icon - Icon or picture beside the label
 * @csspart base - The wrapper
 * @csspart label - The name of the number
 * @csspart value - The number
 * @csspart change - The change with its arrow
 * @csspart note - The note
 */
export class BbStat extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String },
    value: { type: String },
    change: { type: String },
    trend: { type: String, reflect: true },
    tone: { type: String, reflect: true },
    size: { type: String, reflect: true },
    framed: { type: Boolean, reflect: true },
  };

  /** What the number counts. */
  declare label: string;
  /** The number as you want it to be read, for example `1,284` or `$3.2k`. */
  declare value: string;
  /** How much it changed, for example `12%`. */
  declare change: string;
  /** Direction of the change: `up`, `down` or `flat`. */
  declare trend: 'up' | 'down' | 'flat';
  /** Whether the change is welcome: `auto` takes up as good; fewer returns are `good` too. */
  declare tone: 'auto' | 'good' | 'bad' | 'neutral';
  /** Size: `sm`, `md` or `lg`. */
  declare size: 'sm' | 'md' | 'lg';
  /** Draws a card around it. */
  declare framed: boolean;

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.change = '';
    this.trend = 'up';
    this.tone = 'auto';
    this.size = 'md';
    this.framed = false;
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const trend = this.trend in ARROWS ? this.trend : 'flat';
    return html`<div part="base" data-testid=${testid('base')}>
      <div class="head">
        <span part="label" data-testid=${testid('label')}>${this.label}</span
        ><slot name="icon"></slot>
      </div>
      <div class="row">
        <span part="value" data-testid=${testid('value')}
          ><slot name="value">${this.value}</slot></span
        >${
          this.change
            ? html`<span part="change" data-testid=${testid('change')}
                ><svg viewBox="0 0 24 24" aria-hidden="true">
                  ${svg`<path d=${ARROWS[trend]}></path>`}</svg
                ><span class="sr">${this.t(trend)} </span>${this.change}</span
              >`
            : nothing
        }
      </div>
      <div part="note" data-testid=${testid('note')}><slot></slot></div>
    </div>`;
  }
}
