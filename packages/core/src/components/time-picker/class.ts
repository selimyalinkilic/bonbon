import { html, nothing, svg, type PropertyValues, type TemplateResult } from 'lit';

import { FieldPopover } from '../../internal/field-popover.js';
import { popoverStyles } from '../../internal/field-popover.styles.js';
import {
  asTime,
  formatTime,
  halfNames,
  hasHalves,
  parseTime,
  toTime,
} from '../../internal/time.js';
import { BbInput } from '../input/class.js';

import { strings } from './time-picker.strings.js';
import { styles } from './time-picker.styles.js';

const CLOCK = 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2';

type Column = 'hours' | 'minutes' | 'halves';

/**
 * A time field: type the time the way it is written in the language, or choose it from columns.
 *
 * @tag bb-time-picker
 * @summary Time input with columns for hours and minutes; 12 or 24 hours after the language, sent as HH:MM.
 * @state valid | invalid
 * @testid-part field label control input description error start end clear open popover hours minutes halves
 * @motion columns unfold from the field, field lift on focus, error shake
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the field (from FormControlMixin)
 * @attr {boolean} required - The field must not be empty (from FormControlMixin)
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot description - Helper text (replaces the `description` attribute)
 * @slot error - Rich error content, shown in the error live region (the `error` attribute marks the field invalid)
 * @slot start - Content before the text, such as an icon
 * @slot end - Content after the text, before the buttons
 * @csspart field - The bordered box around the control
 * @csspart label - The label
 * @csspart control - The wrapper of the native input
 * @csspart input - The native input
 * @csspart description - The helper text
 * @csspart error - The live region with the error message
 * @csspart start - The start content
 * @csspart end - The end content
 * @csspart clear - The clear button
 * @csspart open - The button that opens the columns
 * @csspart popover - The box that holds the columns
 * @csspart hours - The column of the hours
 * @csspart minutes - The column of the minutes
 * @csspart halves - The column for AM and PM
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user committed the value
 * @fires {CustomEvent<undefined>} bb-clear - The user pressed the clear button
 * @fires {CustomEvent<undefined>} bb-open - The columns opened
 * @fires {CustomEvent<undefined>} bb-close - The columns closed
 */
export class BbTimePicker extends BbInput {
  static override styles = [...BbInput.styles, popoverStyles, styles];
  static override strings = strings;
  static override properties = {
    min: { type: String },
    max: { type: String },
    step: { type: Number },
    hours: { type: Number },
    _open: { state: true },
    _text: { state: true },
  };

  /** Earliest time, as `09:00`. */
  declare min: string;
  /** Latest time. */
  declare max: string;
  /** Minutes between the entries of the column; any minute can be typed. */
  declare step: number;
  /** 12 or 24; without it that of the language. */
  declare hours: number;
  declare _open: boolean;
  /** What stands in the field while it is no time. */
  declare _text: string | undefined;

  readonly #popover = new FieldPopover(this, 'popover');
  #before = '';

  constructor() {
    super();
    this.min = '';
    this.max = '';
    this.step = 5;
    this.hours = 0;
    this._open = false;
    this._text = undefined;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._open = false;
    this.#popover.disconnect();
  }

  get #halves(): boolean {
    return this.hours ? this.hours === 12 : hasHalves(this.language);
  }

  #say(time: string): string {
    return formatTime(time, this.language, this.#halves);
  }

  protected override get kind(): BbInput['type'] {
    return 'text';
  }

  protected override get hints() {
    return { autocomplete: 'off', ...(this.#halves ? {} : { inputmode: 'numeric' }) };
  }

  protected override get hint(): string {
    return this.placeholder || this.#say('09:30');
  }

  protected override get shown(): string {
    const time = asTime(this.value);
    return this._text ?? (time && this.#say(time));
  }

  protected override get filled(): boolean {
    return Boolean(this._text) || this.value !== '';
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value') && this.value && !changed.has('_text')) this._text = undefined;
    super.willUpdate(changed);
  }

  override onFormReset(): void {
    super.onFormReset();
    this._text = undefined;
  }

  protected override read(input: HTMLInputElement): string {
    this._text = input.value;
    // A whole time only: while `1` stands there, it may still become `12`.
    return /\d[^\d]+\d{2}|\d{4}/.test(input.value) ? parseTime(input.value, this.language) : '';
  }

  #settle(): void {
    const text = this._text?.trim();
    if (text === undefined) return;
    const value = text && parseTime(text, this.language);
    this.value = value;
    this._text = value || !text ? undefined : text;
    this.syncForm();
  }

  protected override onChange(): void {
    this.#settle();
    super.onChange();
  }

  protected override check(): string | undefined {
    const time = asTime(this.value);
    if (!time) return this.t('wrong');
    const min = asTime(this.min);
    const max = asTime(this.max);
    if (min && time < min) return this.t('early').replace('{time}', this.#say(min));
    if (max && time > max) return this.t('late').replace('{time}', this.#say(max));
    return undefined;
  }

  #part(name: string): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`);
  }

  protected override firstUpdated(): void {
    this.#popover.setup();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const turned = this.#popover.update(this._open, () => {
      this.#reveal('center');
      this.#part('hours')?.focus({ preventScroll: true });
    });
    if (turned) void this.trackMotion();
    else if (this._open) this.#reveal('nearest');
  }

  /** Scrolls the columns, and only them, to what is chosen. */
  #reveal(where: 'center' | 'nearest'): void {
    for (const entry of this.renderRoot.querySelectorAll<HTMLElement>('[data-near]')) {
      const box = entry.parentElement!;
      const top = entry.offsetTop - box.offsetTop - box.clientTop;
      const end = top + entry.offsetHeight;
      if (where === 'center') box.scrollTop = top - (box.clientHeight - entry.offsetHeight) / 2;
      else if (top < box.scrollTop) box.scrollTop = top;
      else if (end > box.scrollTop + box.clientHeight) box.scrollTop = end - box.clientHeight;
    }
  }

  #show(): void {
    if (this.disabled || this.readonly) return;
    this.#settle();
    this.#before = this.value;
    this._open = true;
  }

  #hide(back: boolean): void {
    if (back) this.#part('open')?.focus();
    this._open = false;
    if (this.value === this.#before) return;
    this.#before = this.value;
    this.onChange();
  }

  protected override onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' && (event.altKey || event.target === this.#part('open'))) {
      event.preventDefault();
      this.#show();
      return;
    }
    // Enter sends the form: the text has to be a value by then.
    if (event.key === 'Enter' && event.target === this.#part('input')) this.#settle();
    super.onKeydown(event);
  }

  get #now(): [number, number] {
    const [hour = 9, minute = 0] = (asTime(this.value) || asTime(this.min) || '09:00')
      .split(':')
      .map(Number);
    return [hour, minute];
  }

  /** The entries of a column with the time each of them stands for. */
  #entries(
    column: Column,
  ): { text: string; time: string; near: boolean; on: boolean; off: boolean }[] {
    const [hour, minute] = this.#now;
    const chosen = asTime(this.value) !== '';
    const halves = this.#halves;
    const min = asTime(this.min) || '00:00';
    const max = asTime(this.max) || '23:59';
    const entry = (text: string, time: string, on: boolean, from = time, to = time) => ({
      text,
      time,
      near: on,
      on: chosen && on,
      off: to < min || from > max,
    });
    if (column === 'halves')
      return halfNames(this.language).map((name, late) =>
        entry(
          name,
          toTime((hour % 12) + late * 12, minute),
          hour >= 12 === Boolean(late),
          late ? '12:00' : '00:00',
          late ? '23:59' : '11:59',
        ),
      );
    if (column === 'hours') {
      const first = halves && hour >= 12 ? 12 : 0;
      return Array.from({ length: halves ? 12 : 24 }, (_, i) => {
        const h = first + i;
        return entry(
          halves ? String(i || 12) : String(h).padStart(2, '0'),
          toTime(h, minute),
          h === hour,
          toTime(h, 0),
          toTime(h, 59),
        );
      });
    }
    const step = Math.min(60, Math.max(1, Math.round(this.step) || 1));
    const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
    // A minute that was typed is there too.
    if (chosen && !minutes.includes(minute)) minutes.push(minute);
    return minutes
      .sort((a, b) => a - b)
      .map((m) => entry(String(m).padStart(2, '0'), toTime(hour, m), m === minute));
  }

  #pick(time: string): void {
    const min = asTime(this.min);
    const max = asTime(this.max);
    // Another hour may take the minute out of the limits.
    const value = min && time < min ? min : max && time > max ? max : time;
    if (value === this.value) return;
    this.value = value;
    this._text = undefined;
    this.syncForm();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  readonly #onColumnKey = (event: KeyboardEvent): void => {
    const column = (event.currentTarget as HTMLElement).getAttribute('part') as Column;
    const { key } = event;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault();
      const columns = [...this.renderRoot.querySelectorAll<HTMLElement>('[role="listbox"]')];
      const next = columns.findIndex((el) => el === event.currentTarget);
      columns[next + (key === 'ArrowRight' ? 1 : -1)]?.focus();
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (!this.value) this.#pick(toTime(...this.#now));
      this.#hide(true);
      return;
    }
    const entries = this.#entries(column).filter((entry) => !entry.off);
    const now = entries.findIndex((entry) => entry.on);
    const near = Math.max(
      0,
      entries.findIndex((entry) => entry.near),
    );
    const to = {
      ArrowDown: now < 0 ? near : (now + 1) % entries.length,
      ArrowUp: now < 0 ? near : (now - 1 + entries.length) % entries.length,
      Home: 0,
      End: entries.length - 1,
    }[key];
    if (to === undefined || !entries[to]) return;
    event.preventDefault();
    this.#pick(entries[to].time);
  };

  #closing = false;

  protected override renderButtons(): TemplateResult {
    return html`<button
      part="open"
      type="button"
      aria-haspopup="dialog"
      aria-expanded=${this._open ? 'true' : 'false'}
      aria-label=${this.t('open')}
      ?disabled=${this.disabled || this.readonly}
      data-testid=${this.testid('open')}
      @pointerdown=${() => (this.#closing = this._open)}
      @click=${() => {
        // The popover closed on the press already; the click must not open it again.
        if (!this.#closing) this.#show();
        this.#closing = false;
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${CLOCK}></path>`}</svg>
    </button>`;
  }

  #column(name: Column): TemplateResult {
    const entries = this.#entries(name);
    const on = entries.findIndex((entry) => entry.on);
    return html`<div
      part=${name}
      role="listbox"
      tabindex="0"
      aria-label=${this.t(name)}
      aria-activedescendant=${on < 0 ? nothing : `${name}-${on}`}
      data-testid=${this.testid(name)}
      @keydown=${this.#onColumnKey}
      @click=${(event: Event) => {
        const entry = (event.target as Element).closest<HTMLElement>('[role="option"]');
        const picked = entry && entries[Number(entry.dataset['i'])];
        if (picked && !picked.off) this.#pick(picked.time);
      }}
    >
      ${entries.map(
        (entry, i) =>
          html`<div
            class="entry"
            role="option"
            id=${`${name}-${i}`}
            data-i=${i}
            ?data-near=${entry.near}
            aria-selected=${entry.on ? 'true' : 'false'}
            aria-disabled=${entry.off ? 'true' : 'false'}
          >
            ${entry.text}
          </div>`,
      )}
    </div>`;
  }

  protected override renderBelow(): TemplateResult {
    return html`<div
      part="popover"
      popover="auto"
      role="dialog"
      aria-label=${this.t('dialog')}
      data-testid=${this.testid('popover')}
      @toggle=${(event: ToggleEvent) => {
        // A click beside it closes the popover natively.
        if (event.newState === 'closed' && this._open) this.#hide(false);
      }}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        this.#hide(true);
      }}
    >
      ${
        this._open
          ? html`<div class="columns">
              ${this.#column('hours')}${this.#column('minutes')}${
                this.#halves ? this.#column('halves') : nothing
              }
            </div>`
          : nothing
      }
    </div>`;
  }
}
