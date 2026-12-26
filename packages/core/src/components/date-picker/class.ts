import { html, nothing, svg, type PropertyValues, type TemplateResult } from 'lit';

import { asDay, asRange, formatDay, parseDay, shortDay } from '../../internal/date.js';
import { emitChange } from '../../internal/events.js';
import { FieldPopover } from '../../internal/field-popover.js';
import { popoverStyles } from '../../internal/field-popover.styles.js';
import type { BbCalendar } from '../calendar/class.js';
import '../calendar/index.js';
import { BbInput } from '../input/class.js';

import { styles } from './date-picker.styles.js';
import { strings } from './date-picker.strings.js';

const CALENDAR =
  'M4 8a2 2 0 012-2h12a2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2zM4 11h16M8 3v4M16 3v4';
const BETWEEN = ' – ';

/**
 * A date field: type the day the way it is written in the language, or choose it from a calendar.
 * Tarih alanı: günü yaz ya da takvimden seç.
 *
 * @tag bb-date-picker
 * @summary Date or date range input with a calendar; typed in the local order, sent as ISO 8601.
 * @state valid | invalid
 * @testid-part field label control input description error start end clear open popover calendar
 * @motion calendar unfolds from the field, months slide, field lift on focus, error shake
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
 * @csspart open - The button that opens the calendar
 * @csspart popover - The box that holds the calendar
 * @csspart calendar - The `bb-calendar`
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user committed the value
 * @fires {CustomEvent<undefined>} bb-clear - The user pressed the clear button
 * @fires {CustomEvent<undefined>} bb-open - The calendar opened
 * @fires {CustomEvent<undefined>} bb-close - The calendar closed
 */
export class BbDatePicker extends BbInput {
  static override styles = [...BbInput.styles, popoverStyles, styles];
  static override strings = strings;
  static override properties = {
    range: { type: Boolean, reflect: true },
    min: { type: String },
    max: { type: String },
    weekStart: { type: Number, attribute: 'week-start' },
    isDisabled: { attribute: false },
    _open: { state: true },
    _text: { state: true },
  };

  /** Two days, first and last: the value is `2026-12-01/2026-12-05`. */
  declare range: boolean;
  /** First day that can be chosen, as `2026-12-26`. */
  declare min: string;
  /** Last day that can be chosen. */
  declare max: string;
  /** First day of the week, 1 = Monday to 7 = Sunday; without it that of the language. */
  declare weekStart: number;
  /** Tells which days cannot be chosen, for example weekends. */
  declare isDisabled: ((day: string) => boolean) | undefined;
  declare _open: boolean;
  /** What stands in the field while it is no date. */
  declare _text: string | undefined;

  readonly #popover = new FieldPopover(this, 'popover');

  constructor() {
    super();
    this.range = false;
    this.min = '';
    this.max = '';
    this.weekStart = 0;
    this.isDisabled = undefined;
    this._open = false;
    this._text = undefined;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._open = false;
    this.#popover.disconnect();
  }

  get #days(): string[] {
    const days = this.range ? asRange(this.value) : [asDay(this.value)];
    return days.every(Boolean) ? days : [];
  }

  protected override get kind(): BbInput['type'] {
    return 'text';
  }

  protected override get hints() {
    // The digits of a phone have no point and no dash for a range.
    return { autocomplete: 'off', ...(this.range ? {} : { inputmode: 'numeric' }) };
  }

  /** `gg.aa.yyyy`: how to write a day here. */
  get #format(): string {
    const one = shortDay('2033-11-22', this.language)
      .replace('22', this.t('day'))
      .replace('11', this.t('month'))
      .replace('2033', this.t('year'));
    return this.range ? one + BETWEEN + one : one;
  }

  protected override get shown(): string {
    return this._text ?? this.#days.map((day) => shortDay(day, this.language)).join(BETWEEN);
  }

  protected override get filled(): boolean {
    return Boolean(this._text) || this.value !== '';
  }

  #parse(text: string): string {
    const { language } = this;
    if (!this.range) return parseDay(text, language);
    // Between two days stands a dash with spaces, or any word; in one day there is no space.
    const days = text
      .trim()
      .split(/\s+[^\d\s]*\s*|\s*–\s*/)
      .filter(Boolean)
      .map((part) => parseDay(part, language));
    return days.length === 2 && days.every(Boolean) ? asRange(days.join('/')).join('/') : '';
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value') && this.value) this._text = undefined;
    super.willUpdate(changed);
  }

  override onFormReset(): void {
    super.onFormReset();
    this._text = undefined;
  }

  protected override read(input: HTMLInputElement, event: Event): string {
    let text = input.value;
    const { inputType, data } = event as InputEvent;
    if (!this.range && inputType === 'insertText' && input.selectionEnd === text.length) {
      // The keyboard of digits has no point: write it as soon as a part is full.
      const mask = shortDay('2033-11-22', this.language).replace(/\d/g, '0');
      const shape = text.replace(/\d/g, '0');
      const sign = /^\D+/.exec(mask.slice(text.length))?.[0];
      if (sign && /\d$/.test(text) && mask.startsWith(shape)) text += sign;
      // Somebody who types it as well does not get two.
      else if (
        data &&
        /^\D$/.test(data) &&
        /\D{2}$/.test(text) &&
        mask.startsWith(shape.slice(0, -1))
      )
        text = text.slice(0, -1);
      if (text !== input.value) input.value = text;
    }
    const complete = /\d{4}\D*$|^\d{4}\D/.test(text.trim());
    const value = complete ? this.#parse(text) : '';
    this._text = text;
    return value;
  }

  protected override onChange(): void {
    const text = this._text?.trim();
    if (text) {
      const value = this.#parse(text);
      this.value = value;
      this._text = value ? undefined : text;
      this.syncForm();
    } else this._text = undefined;
    super.onChange();
  }

  protected override check(): string | undefined {
    const days = this.#days;
    if (days.length === 0) return this.t('wrong');
    const say = (key: string, day: string) =>
      this.t(key).replace('{day}', formatDay(day, this.language, { dateStyle: 'long' }));
    const min = asDay(this.min);
    const max = asDay(this.max);
    if (min && days[0]! < min) return say('early', min);
    if (max && days.at(-1)! > max) return say('late', max);
    return days.some((day) => this.isDisabled?.(day)) ? this.t('off') : undefined;
  }

  #part(name: string): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`);
  }

  protected override firstUpdated(): void {
    this.#popover.setup();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const turned = this.#popover.update(this._open, () =>
      this.#part('calendar')
        ?.shadowRoot?.querySelector<HTMLElement>('[part~="grid"] [tabindex="0"]')
        ?.focus({ preventScroll: true }),
    );
    if (turned) void this.trackMotion();
  }

  #show(): void {
    if (!this.disabled && !this.readonly) this._open = true;
  }

  #hide(back: boolean): void {
    if (back) this.#part('open')?.focus();
    this._open = false;
  }

  protected override onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' && (event.altKey || event.target === this.#part('open'))) {
      event.preventDefault();
      this.#show();
      return;
    }
    // Enter sends the form: the text has to be a value by then.
    if (event.key === 'Enter' && event.target === this.#part('input') && this._text) {
      this.value = this.#parse(this._text);
      this.syncForm();
    }
    super.onKeydown(event);
  }

  readonly #onPick = (event: Event): void => {
    event.stopPropagation();
    if (event.type !== 'change') return;
    this.value = (event.target as BbCalendar).value;
    this._text = undefined;
    this.syncForm();
    emitChange(this);
    this.#hide(true);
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
      <svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${CALENDAR}></path>`}</svg>
    </button>`;
  }

  protected override get hint(): string {
    return this.placeholder || this.#format;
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
          ? html`<bb-calendar
              part="calendar"
              plain
              lang=${this.language}
              data-testid=${this.testid('calendar')}
              .value=${this.#days.join('/')}
              .min=${this.min}
              .max=${this.max}
              .weekStart=${this.weekStart}
              .isDisabled=${this.isDisabled}
              ?range=${this.range}
              @input=${this.#onPick}
              @change=${this.#onPick}
            ></bb-calendar>`
          : nothing
      }
    </div>`;
  }
}
