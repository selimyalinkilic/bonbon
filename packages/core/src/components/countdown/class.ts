import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emit } from '../../internal/events.js';
import { formatNumber } from '../../internal/intl.js';
import { toNumber } from '../../internal/number.js';

import { strings } from './countdown.strings.js';
import { styles } from './countdown.styles.js';
import { nameOf, parseUnits, split } from './split.js';

/**
 * Counts down to a moment.
 *
 * @tag bb-countdown
 * @summary Days, hours, minutes and seconds until a date, or for a number of seconds, in the language of the page.
 * @state idle | active | complete
 * @testid-part base
 * @motion a digit that changes drops in
 * @since 0.1.0
 * @slot - What is shown instead when the time is up
 * @csspart base - The row of units
 * @csspart unit - A number with its name
 * @csspart number - The box of the number
 * @csspart name - The name of the unit
 * @cssprop --bb-countdown-size - Font size of the numbers
 * @fires {CustomEvent<undefined>} bb-complete - The time is up
 */
export class BbCountdown extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    until: { type: String },
    seconds: { type: Number },
    units: { type: String },
    label: { type: String },
    size: { type: String, reflect: true },
    _left: { state: true },
  };

  /** The moment, as a date a script can read, best with a time zone: `2027-06-01T09:00:00Z`. */
  declare until: string;
  /** Without `until`: how long it runs, from when it is on the page or this changes. */
  declare seconds: number;
  /** Which units to show, for example `hours minutes`; the largest takes what is above it. */
  declare units: string;
  /** Accessible name, said before the time. */
  declare label: string;
  /** Size: `sm`, `md` or `lg`. */
  declare size: 'sm' | 'md' | 'lg';
  /** Seconds left; undefined before it is known. */
  declare _left: number | undefined;

  #end = Number.NaN;
  #timer: ReturnType<typeof setTimeout> | undefined;
  /** The digits as they were, and how often each has changed. */
  #digits = new Map<string, { digit: string; turns: number }>();

  constructor() {
    super();
    this.until = '';
    this.seconds = 0;
    this.units = '';
    this.label = '';
    this.size = 'md';
    this._left = undefined;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.#tick();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.#timer);
  }

  /** Begin again with `seconds`. */
  restart(): void {
    this.#aim();
  }

  #aim(): void {
    const seconds = toNumber(this.seconds, 0);
    if (this.until) this.#end = new Date(this.until).getTime();
    else this.#end = seconds > 0 ? Date.now() + seconds * 1000 : Number.NaN;
    this.#tick();
  }

  #tick(): void {
    clearTimeout(this.#timer);
    if (Number.isNaN(this.#end)) {
      this._left = undefined;
      return;
    }
    const rest = this.#end - Date.now();
    const ran = (this._left ?? 0) > 0;
    this._left = Math.max(0, rest / 1000);
    // Only an end that somebody saw coming: a page opened later just shows it.
    if (rest <= 0) {
      if (ran) emit(this, 'bb-complete');
      return;
    }
    // Always just after the next full second, so that no number is left out.
    this.#timer = setTimeout(() => this.#tick(), (rest % 1000) + 5);
  }

  protected override willUpdate(): void {
    this.setState(
      this._left === undefined || this.served ? 'idle' : this._left > 0 ? 'active' : 'complete',
    );
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('until') || changed.has('seconds')) this.#aim();
  }

  /** Whether the page gave something to show at the end. */
  get #hasEnd(): boolean {
    return this.children.length > 0 || !!this.textContent?.trim();
  }

  #digit(key: string, digit: string) {
    const last = this.#digits.get(key);
    const turns = !last ? 0 : last.digit === digit ? last.turns : last.turns + 1;
    this.#digits.set(key, { digit, turns });
    return html`<span class=${turns === 0 ? '' : turns % 2 ? 'odd' : 'even'}>${digit}</span>`;
  }

  override render() {
    const left = this.served ? undefined : this._left;
    const units = parseUnits(this.units);
    const counts = split(left ?? 0, units);
    const lang = this.language;
    const over = left === 0;
    const said = units
      .map((unit, i) => `${formatNumber(counts[i]!, lang)} ${nameOf(counts[i]!, unit, lang)}`)
      .join(' ');
    return html`<div
        part="base"
        role="timer"
        aria-label="${this.label || this.t('label')}${left === undefined ? '' : `: ${said}`}"
        ?hidden=${over && this.#hasEnd}
        data-testid=${ifDefined(this.testIdFor('base'))}
      >
        ${units.map((unit, i) => {
          const text =
            left === undefined
              ? '––'
              : formatNumber(counts[i]!, lang, { minimumIntegerDigits: 2, useGrouping: false });
          const digits = [...text];
          return html`<div part="unit" aria-hidden="true">
            <div part="number">
              ${digits.map((digit, at) => this.#digit(`${unit}${digits.length - at}`, digit))}
            </div>
            <div part="name">${nameOf(counts[i]!, unit, lang)}</div>
          </div>`;
        })}
      </div>
      <div ?hidden=${!over}><slot></slot></div>
      <span class="sr" role="status">${over ? this.t('over') : nothing}</span>`;
  }
}
