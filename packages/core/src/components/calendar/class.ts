import { html, isServer, nothing, svg, type PropertyValues, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';

import { BonbonElement } from '../../internal/base.js';
import {
  addDays,
  addMonths,
  asDay,
  asRange,
  formatDay,
  iso,
  today,
  weekday,
  weekStart,
} from '../../internal/date.js';
import { isRtl } from '../../internal/dir.js';
import { emitChange } from '../../internal/events.js';

import { styles } from './calendar.styles.js';
import { strings } from './calendar.strings.js';

const icon = (path: string) =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>`;
const YEARS = 12;

/**
 * A month to choose a day or a range of days from.
 * Gün ya da gün aralığı seçilen takvim.
 *
 * @tag bb-calendar
 * @summary Month grid for one day or a range, with quick month and year choice, limits and full keyboard use.
 * @state idle | active
 * @testid-part base header title previous next grid
 * @motion the month slides in from the side it comes from, the chosen day lifts
 * @since 0.1.0
 * @model value (input, change)
 * @csspart base - The card
 * @csspart header - The row with the month and the arrows
 * @csspart title - The button with the month and the year
 * @csspart previous - The button to the month before
 * @csspart next - The button to the next month
 * @csspart grid - The days, months or years
 * @csspart day - One day
 * @cssprop --bb-calendar-cell - Width of a day
 * @fires {Event} input - The user chose a day
 * @fires {Event} change - The user chose a day; in a range, both days
 */
export class BbCalendar extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override properties = {
    value: { type: String },
    range: { type: Boolean, reflect: true },
    min: { type: String },
    max: { type: String },
    weekStart: { type: Number, attribute: 'week-start' },
    label: { type: String },
    plain: { type: Boolean, reflect: true },
    isDisabled: { attribute: false },
    _day: { state: true },
    _view: { state: true },
    _from: { state: true },
    _hover: { state: true },
  };

  /** Chosen day as `2026-12-26`; with `range` two of them, `2026-12-01/2026-12-05`. */
  declare value: string;
  /** Choose a first and a last day. */
  declare range: boolean;
  /** First day that can be chosen. */
  declare min: string;
  /** Last day that can be chosen. */
  declare max: string;
  /** First day of the week, 1 = Monday to 7 = Sunday; without it that of the language. */
  declare weekStart: number;
  /** Accessible name. */
  declare label: string;
  /** Without a card of its own, for use inside another box. */
  declare plain: boolean;
  /** Tells which days cannot be chosen, for example weekends. */
  declare isDisabled: ((day: string) => boolean) | undefined;
  /** The day the keyboard is on; its month is the one shown. */
  declare _day: string;
  declare _view: 'days' | 'months' | 'years';
  /** First day of a range that has no end yet. */
  declare _from: string;
  declare _hover: string;

  /** The grid takes the focus along after a key. */
  #refocus = false;
  #slide: 'next' | 'previous' | 'pop' | '' = '';

  constructor() {
    super();
    this.value = '';
    this.range = false;
    this.min = '';
    this.max = '';
    this.weekStart = 0;
    this.label = '';
    this.plain = false;
    this.isDisabled = undefined;
    this._day = '';
    this._view = 'days';
    this._from = '';
    this._hover = '';
  }

  get #chosen(): [string, string] {
    if (!this.range) return [asDay(this.value), ''];
    if (!this._from) return asRange(this.value);
    const other = this._hover;
    return other && other < this._from ? [other, this._from] : [this._from, other];
  }

  #within(day: string): string {
    const min = asDay(this.min);
    const max = asDay(this.max);
    if (min && day < min) return min;
    return max && day > max ? max : day;
  }

  #off(day: string): boolean {
    return this.#within(day) !== day || Boolean(this.isDisabled?.(day));
  }

  /** The server does not know what day it is where the visitor lives. */
  get #blind(): boolean {
    return isServer || this.served;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value') || !this._day) {
      this._from = '';
      const [first] = this.range ? asRange(this.value) : [asDay(this.value)];
      // A day of the month that is shown already does not turn the page.
      if (first) this._day = first;
      else if (!this._day && !this.#blind) this._day = this.#within(today());
    }
    this.setState(this._from ? 'active' : 'idle');
  }

  protected override updated(): void {
    this.#slide = '';
    if (!this.#refocus) return;
    this.#refocus = false;
    this.renderRoot.querySelector<HTMLElement>('[part~="grid"] [tabindex="0"]')?.focus();
  }

  #show(day: string, slide?: 'next' | 'previous' | 'pop'): void {
    const to = this.#within(day);
    const same = to.slice(0, 7) === this._day.slice(0, 7);
    this.#slide = slide ?? (same ? '' : to > this._day ? 'next' : 'previous');
    this._day = to;
    this._hover = this._from ? to : '';
  }

  #choose(day: string): void {
    if (this.#off(day)) return;
    this._day = day;
    if (this.range && !this._from) {
      this._from = day;
      this._hover = day;
      return;
    }
    const other = this._from;
    this._from = '';
    this._hover = '';
    this.value = !this.range ? day : day < other ? `${day}/${other}` : `${other}/${day}`;
    emitChange(this);
  }

  /** Months the arrows turn: one page of the view. */
  get #page(): number {
    return { days: 1, months: 12, years: 12 * YEARS }[this._view];
  }

  #canTurn(by: number): boolean {
    const to = addMonths(this._day, by * this.#page);
    return this.#within(to).slice(0, 7) !== this._day.slice(0, 7);
  }

  #turn(by: number): void {
    if (this.#canTurn(by))
      this.#show(addMonths(this._day, by * this.#page), by > 0 ? 'next' : 'previous');
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const day = this._day;
    const { key, shiftKey } = event;
    if (key === 'Escape' && (this._view !== 'days' || this._from)) {
      this._view = 'days';
      this._from = '';
      this._hover = '';
      this.#slide = 'pop';
      this.#refocus = true;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const forward = isRtl(this) ? -1 : 1;
    const step = this._view === 'days' ? 1 : 0;
    const months = this._view === 'years' ? 12 : 1;
    const arrows: Record<string, number> = {
      ArrowRight: forward,
      ArrowLeft: -forward,
      ArrowDown: step ? 7 : 3,
      ArrowUp: step ? -7 : -3,
    };
    const by = arrows[key];
    let to: string | undefined;
    if (by !== undefined) to = step ? addDays(day, by) : addMonths(day, by * months);
    else if (key === 'PageDown' || key === 'PageUp') {
      const page = step && shiftKey ? 12 : this.#page;
      to = addMonths(day, key === 'PageDown' ? page : -page);
    } else if (step && (key === 'Home' || key === 'End')) {
      const first = addDays(day, -((weekday(day) - this.#firstDay + 7) % 7));
      to = key === 'Home' ? first : addDays(first, 6);
    }
    if (to === undefined) return;
    event.preventDefault();
    this.#show(to);
    this.#refocus = true;
  };

  get #firstDay(): number {
    const own = Math.floor(Number(this.weekStart));
    return own >= 1 && own <= 7 ? own : weekStart(this.language);
  }

  #weeks(): string[][] {
    const first = `${this._day.slice(0, 7)}-01`;
    const start = addDays(first, -((weekday(first) - this.#firstDay + 7) % 7));
    // Always six weeks: the card keeps its height while the months pass.
    return Array.from({ length: 6 }, (_, week) =>
      Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)),
    );
  }

  #renderDay(day: string, now: string): TemplateResult {
    const [first, last] = this.#chosen;
    const chosen = day === first || day === last;
    const between = Boolean(first && last && first !== last && day >= first && day <= last);
    const current = day === now;
    const said = [
      formatDay(day, this.language, { dateStyle: 'full' }),
      current && this.t('today'),
      this.range && day === first && this.t('start'),
      this.range && day === last && first !== last && this.t('end'),
    ];
    const cell = [
      'cell',
      between && 'between',
      between && day === first && 'first',
      between && day === last && 'last',
    ];
    return html`<div
      class=${cell.filter(Boolean).join(' ')}
      role="gridcell"
      aria-selected=${chosen || between ? 'true' : 'false'}
    >
      <button
        part="day"
        class="${chosen ? 'chosen' : ''} ${day.slice(0, 7) === this._day.slice(0, 7) ? '' : 'outside'}"
        type="button"
        tabindex=${day === this._day ? '0' : '-1'}
        aria-label=${said.filter(Boolean).join(', ')}
        aria-current=${ifDefined(current ? 'date' : undefined)}
        aria-disabled=${ifDefined(this.#off(day) ? 'true' : undefined)}
        data-day=${day}
        @click=${() => {
          this.#choose(day);
          // Whoever listens to the change may have moved the focus on.
          this.#refocus = this.matches(':focus-within');
        }}
        @pointerenter=${() => {
          if (this._from) this._hover = day;
        }}
      >
        ${Number(day.slice(8))}
      </button>
    </div>`;
  }

  #renderDays(): TemplateResult {
    const { language } = this;
    // 2024-01-01 was a Monday.
    const names = Array.from({ length: 7 }, (_, i) =>
      addDays('2024-01-01', this.#firstDay - 1 + i),
    );
    const now = this.#blind ? '' : today();
    return html`<div
      part="grid"
      class="grid-${this.#slide}"
      role="grid"
      aria-label=${this.#title}
      aria-multiselectable=${ifDefined(this.range ? 'true' : undefined)}
      data-testid=${ifDefined(this.testIdFor('grid'))}
      @keydown=${this.#onKeydown}
    >
      <div role="row">
        ${names.map(
          (day) =>
            html`<span
              class="head"
              role="columnheader"
              aria-label=${formatDay(day, language, { weekday: 'long' })}
              >${formatDay(day, language, { weekday: 'short' }).slice(0, 3)}</span
            >`,
        )}
      </div>
      ${
        this._day
          ? this.#weeks().map(
              (week) => html`<div role="row">${week.map((day) => this.#renderDay(day, now))}</div>`,
            )
          : nothing
      }
    </div>`;
  }

  #renderPicks(): TemplateResult {
    const year = Number(this._day.slice(0, 4));
    const month = Number(this._day.slice(5, 7));
    const years = this._view === 'years';
    const first = year - (year % YEARS);
    const entries = Array.from({ length: 12 }, (_, i) => {
      const day = years ? iso(first + i, month, 1) : iso(year, i + 1, 1);
      const length = years ? 4 : 7;
      return {
        day,
        text: years ? String(first + i) : formatDay(day, this.language, { month: 'short' }),
        name: years ? undefined : formatDay(day, this.language, { month: 'long', year: 'numeric' }),
        current: day.slice(0, length) === this._day.slice(0, length),
        // Nothing of it can be reached.
        off: this.#within(day).slice(0, length) !== day.slice(0, length),
      };
    });
    return html`<div
      part="grid"
      class="picks grid-${this.#slide}"
      role="group"
      aria-label=${this.t(years ? 'years' : 'months')}
      data-testid=${ifDefined(this.testIdFor('grid'))}
      @keydown=${this.#onKeydown}
    >
      ${entries.map(
        ({ day, text, name, current, off }) =>
          html`<button
            class="pick"
            type="button"
            tabindex=${current ? '0' : '-1'}
            aria-label=${ifDefined(name)}
            aria-pressed=${current ? 'true' : 'false'}
            aria-disabled=${ifDefined(off ? 'true' : undefined)}
            @click=${() => {
              if (off) return;
              const months = years
                ? (Number(day.slice(0, 4)) - year) * 12
                : Number(day.slice(5, 7)) - month;
              this.#show(addMonths(this._day, months), 'pop');
              this._view = years ? 'months' : 'days';
              this.#refocus = true;
            }}
          >
            ${text}
          </button>`,
      )}
    </div>`;
  }

  get #title(): string {
    if (!this._day) return this.t('label');
    const year = Number(this._day.slice(0, 4));
    if (this._view === 'months') return String(year);
    const first = year - (year % YEARS);
    if (this._view === 'years') return `${first} – ${first + YEARS - 1}`;
    return formatDay(this._day, this.language, { month: 'long', year: 'numeric' });
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const { _view: view } = this;
    const [before, after] = (
      {
        days: ['previous', 'next'],
        months: ['previousYear', 'nextYear'],
        years: ['earlier', 'later'],
      } as const
    )[view];
    const arrow = (part: 'previous' | 'next', name: string, by: number, path: string) =>
      html`<button
        part=${part}
        class="step"
        type="button"
        aria-label=${name}
        aria-disabled=${ifDefined(this._day && this.#canTurn(by) ? undefined : 'true')}
        data-testid=${testid(part)}
        @click=${() => this.#turn(by)}
      >
        ${icon(path)}
      </button>`;
    return html`<div
      part="base"
      role="group"
      aria-label=${this.label || this.t('label')}
      data-testid=${testid('base')}
      @pointerleave=${() => (this._hover = this._from)}
    >
      <div part="header" data-testid=${testid('header')}>
        <button
          part="title"
          type="button"
          aria-expanded=${view === 'days' ? 'false' : 'true'}
          data-testid=${testid('title')}
          @click=${() => {
            this.#slide = 'pop';
            this._view = view === 'days' ? 'months' : view === 'months' ? 'years' : 'days';
          }}
        >
          <span>${this.#title}</span>${icon('M6 9l6 6 6-6')}
        </button>
        <span class="sr" role="status">${this.#title}</span>
        ${arrow('previous', this.t(before), -1, 'M15 5l-7 7 7 7')}
        ${arrow('next', this.t(after), 1, 'M9 5l7 7-7 7')}
      </div>
      <div class="view">
        ${keyed(
          // A new node for every page, so that its animation runs again.
          view === 'years' ? this.#title : `${view}${this._day.slice(0, view === 'days' ? 7 : 4)}`,
          view === 'days' ? this.#renderDays() : this.#renderPicks(),
        )}
      </div>
    </div>`;
  }
}
