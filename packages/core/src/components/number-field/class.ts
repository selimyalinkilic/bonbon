import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { live } from 'lit/directives/live.js';

import { BonbonElement } from '../../internal/base.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { closestLang } from '../../internal/i18n.js';
import { uniqueId } from '../../internal/id.js';
import { formatNumber } from '../../internal/intl.js';
import { decimals, parseNumber, toNumber } from '../../internal/number.js';
import { isReduced } from '../../motion/js/env.js';
import { styles as fieldStyles } from '../input/input.styles.js';

import { strings } from './number-field.strings.js';
import { styles } from './number-field.styles.js';

const ALERT = 'M12 8v5M12 17h.01M12 3l10 18H2L12 3z';
const MINUS = 'M5 12h14';
const PLUS = 'M12 5v14M5 12h14';
/** A held button starts to repeat after the first, then at the second (ms). */
const HOLD = 400;
const REPEAT = 80;
const KEYS: Readonly<Record<string, number>> = {
  ArrowUp: 1,
  ArrowDown: -1,
  PageUp: 10,
  PageDown: -10,
};

const icon = (path: string) =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>`;

/**
 * A field for a number with buttons to step it up and down; the digits roll to the new value.
 * Artır ve azalt düğmeli sayı alanı: rakamlar yeni değere dönerek geçer.
 *
 * @tag bb-number-field
 * @summary Form-associated number input with step buttons, limits and rolling digits.
 * @state valid | invalid
 * @testid-part field label control input decrement increment start end description error
 * @motion digits roll on a step, field lift on focus, error shake, error slide-down
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the field (from FormControlMixin)
 * @attr {boolean} required - The field must not be empty (from FormControlMixin)
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot description - Helper text (replaces the `description` attribute)
 * @slot error - Rich error content, shown in the error live region (the `error` attribute marks the field invalid)
 * @slot start - Content before the number, such as a currency sign
 * @slot end - Content after the number, such as a unit
 * @csspart field - The bordered box around the control
 * @csspart label - The label
 * @csspart control - The wrapper of the native input
 * @csspart input - The native input
 * @csspart decrement - The button that steps down
 * @csspart increment - The button that steps up
 * @csspart start - The start content
 * @csspart end - The end content
 * @csspart description - The helper text
 * @csspart error - The live region with the error message
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user committed the value
 */
export class BbNumberField extends FormControlMixin(HostLabelMixin(BonbonElement)) {
  static override styles = [BonbonElement.styles, fieldStyles, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties = {
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    label: { type: String, reflect: true },
    description: { type: String, reflect: true },
    error: { type: String, reflect: true },
    placeholder: { type: String },
    readonly: { type: Boolean, reflect: true },
    size: { type: String, reflect: true },
    _text: { state: true },
    _roll: { state: true },
    _touched: { state: true },
    _focused: { state: true },
  };

  /** Current value; `null` while the field is empty or holds no number. */
  declare value: number | null;
  /** Lowest value; `null` for no limit. */
  declare min: number | null;
  /** Highest value; `null` for no limit. */
  declare max: number | null;
  /** Distance between two values, counted from `min`; 0 allows any value and steps by 1. */
  declare step: number;
  /** Visible label (use the `label` slot for rich content). */
  declare label: string;
  /** Helper text under the field. */
  declare description: string;
  /** External error message; makes the field invalid (custom error). */
  declare error: string;
  /** Placeholder text. */
  declare placeholder: string;
  /** The value cannot be edited. */
  declare readonly: boolean;
  /** Field size: sm, md or lg. */
  declare size: 'sm' | 'md' | 'lg';
  declare _text: string;
  declare _roll: { from: string; to: string; up: boolean } | undefined;
  declare _touched: boolean;
  declare _focused: boolean;

  readonly #id = uniqueId('bb-number-field');
  #defaultValue: number | null | undefined;
  #message = '';
  #rolls = 0;
  #hold: AbortController | undefined;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #repeated = false;

  constructor() {
    super();
    this.value = null;
    this.min = null;
    this.max = null;
    this.step = 1;
    this.label = '';
    this.description = '';
    this.error = '';
    this.placeholder = '';
    this.readonly = false;
    this.size = 'md';
    this._text = '';
    this._roll = undefined;
    this._touched = false;
    this._focused = false;
    if (!isServer) {
      // A failed form submit fires `invalid`: show our inline message instead of a native bubble.
      this.addEventListener('invalid', (event) => {
        event.preventDefault();
        this._touched = true;
      });
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultValue ??= this.value;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#endHold();
  }

  get #input(): HTMLInputElement | null {
    return this.shadowRoot?.querySelector('input') ?? null;
  }

  override focus(options?: FocusOptions): void {
    (this.#input ?? this).focus?.(options);
  }

  override onFormReset(): void {
    this.value = this.#defaultValue ?? null;
    this._text = this.#format(this.value);
    this._roll = undefined;
    this._touched = false;
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = this.#number(state);
  }

  get #lang(): string {
    return isServer ? 'tr' : closestLang(this);
  }

  #number(value: unknown): number | null {
    const number = toNumber(value, Number.NaN);
    return Number.isNaN(number) ? null : number;
  }

  #format(value: number | null): string {
    return value === null ? '' : formatNumber(value, this.#lang, { maximumFractionDigits: 10 });
  }

  get #range(): { min: number; max: number; step: number } {
    const step = toNumber(this.step, 1);
    return {
      min: this.#number(this.min) ?? -Infinity,
      max: this.#number(this.max) ?? Infinity,
      step: step < 0 ? 1 : step,
    };
  }

  /** The value `by` steps on; from between two steps the first one goes to the nearer end. */
  #next(by: number): number {
    const { min, max, step: given } = this.#range;
    const step = given || 1;
    const base = Number.isFinite(min) && given ? min : 0;
    const clamp = (n: number) => Math.min(max, Math.max(min, n));
    if (this.value === null) return clamp(0);
    const at = (this.value - base) / step;
    const near = Math.round(at);
    const on = given === 0 || Math.abs(at - near) < 1e-9;
    const from = on ? (given ? near : at) : by > 0 ? Math.floor(at) : Math.ceil(at);
    let to = from + by;
    // `max` may lie between two steps: stop at the last one before it.
    if (given && base + to * step > max) to = Math.floor((max - base) / step + 1e-9);
    const digits = Math.max(decimals(base), decimals(step), given ? 0 : decimals(this.value));
    return clamp(Number((base + to * step).toFixed(digits)) + 0);
  }

  #canStep(by: number): boolean {
    if (this.disabled || this.readonly) return false;
    if (this.value === null) return true;
    const next = this.#next(by);
    return by > 0 ? next > this.value : next < this.value;
  }

  #stepBy(by: number): boolean {
    if (!this.#canStep(by)) return false;
    const from = this._text;
    this.value = this.#next(by);
    this._text = this.#format(this.value);
    if (!isReduced(this)) {
      this.#rolls++;
      this._roll = { from, to: this._text, up: by > 0 };
    }
    this.#syncForm();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    return true;
  }

  #commit(): void {
    this._touched = true;
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  #validate(): void {
    const { min, max, step } = this.#range;
    const { value } = this;
    const flags: ValidityStateFlags = {};
    let message = '';
    const say = (key: string, n?: number) =>
      this.t(key).replace('{n}', n === undefined ? '' : this.#format(n));
    if (this.error) {
      flags.customError = true;
      message = this.error;
    } else if (value === null) {
      if (this._text.trim() !== '') {
        flags.badInput = true;
        message = say('number');
      } else if (this.required) {
        flags.valueMissing = true;
        message = say('required');
      }
    } else if (value < min) {
      flags.rangeUnderflow = true;
      message = say('min', min);
    } else if (value > max) {
      flags.rangeOverflow = true;
      message = say('max', max);
    } else if (step > 0) {
      const at = (value - (Number.isFinite(min) ? min : 0)) / step;
      if (Math.abs(at - Math.round(at)) > 1e-9) {
        flags.stepMismatch = true;
        message = say('step', step);
      }
    }
    this.#message = message;
    this.setValidity(flags, message || undefined, this.#input ?? undefined);
  }

  /** Before `input` and `change`: their handlers read the form, and the next render is too late. */
  #syncForm(): void {
    this.#validate();
    const text = this.value === null ? '' : String(this.value);
    this.setFormValue(text, text);
  }

  get #shownError(): string {
    return this.error || (this._touched ? this.#message : '');
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.value = this.#number(this.value);
    // What the user is typing stays as it is while it means the same number.
    if (changed.has('value')) {
      const typed = parseNumber(this._text, this.#lang);
      const same = typed === this.value || (Number.isNaN(typed) && this.value === null);
      if (!same) {
        this._text = this.#format(this.value);
        this._roll = undefined;
      }
    }
    this.#syncForm();
    const shown = this.#shownError;
    this.setState(shown ? 'invalid' : 'valid');
    this.setCustomState('invalid', Boolean(shown));
    this.toggleAttribute('data-empty', this._text === '');
    this.toggleAttribute('data-focused', this._focused);
  }

  readonly #onInput = (event: Event): void => {
    this._text = (event.target as HTMLInputElement).value;
    this._roll = undefined;
    this.value = this.#number(parseNumber(this._text, this.#lang));
    this.#syncForm();
  };

  readonly #onChange = (): void => {
    if (this.value !== null) this._text = this.#format(this.value);
    this.#commit();
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' && !event.isComposing) {
      this.form?.requestSubmit();
      return;
    }
    const by = KEYS[event.key];
    if (by === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (this.#stepBy(by)) this.#commit();
  };

  /** One press is one step, on `click`: a finger that scrolls the page sends none. */
  #onStep(by: number): void {
    if (this.#repeated) this.#repeated = false;
    else if (this.#stepBy(by)) this.#commit();
  }

  #onHold(event: PointerEvent, by: number): void {
    if (event.button !== 0) return;
    this.#endHold();
    this.#repeated = false;
    this.#hold = new AbortController();
    // On the window: at the limit the button is disabled and gets no events anymore.
    const { signal } = this.#hold;
    addEventListener('pointerup', this.#endHold, { signal });
    addEventListener('pointercancel', this.#endHold, { signal });
    const repeat = (): void => {
      this.#repeated = true;
      if (this.#stepBy(by)) this.#timer = setTimeout(repeat, REPEAT);
    };
    this.#timer = setTimeout(repeat, HOLD);
  }

  readonly #endHold = (): void => {
    clearTimeout(this.#timer);
    if (!this.#hold) return;
    this.#hold.abort();
    this.#hold = undefined;
    if (this.#repeated && this.isConnected) this.#commit();
  };

  /** Old and new digits over each other, compared from the right: 99 to 100 adds one in front. */
  #digits() {
    const roll = this._roll;
    if (!roll) return nothing;
    const { from, to, up } = roll;
    const shift = from.length - to.length;
    return keyed(
      this.#rolls,
      html`<span
        class="digits ${up ? 'up' : 'down'}"
        aria-hidden="true"
        @animationend=${(event: AnimationEvent) => {
          if (event.animationName === 'roll-in') this._roll = undefined;
        }}
        >${[...to].map((char, i) => {
          const old = from[i + shift] ?? '';
          return old === char
            ? html`<span>${char}</span>`
            : html`<span class="digit"><span class="old">${old}</span><span>${char}</span></span>`;
        })}</span
      >`,
    );
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const ids = { desc: `${this.#id}-d`, error: `${this.#id}-e` };
    const { min, max } = this.#range;
    const shown = this.#shownError;
    const button = (part: string, by: number, path: string) =>
      html`<button
        part=${part}
        class="step"
        type="button"
        tabindex="-1"
        aria-label=${this.t(by > 0 ? 'increase' : 'decrease')}
        data-testid=${testid(part)}
        ?disabled=${!this.#canStep(by)}
        @mousedown=${(event: Event) => event.preventDefault()}
        @pointerdown=${(event: PointerEvent) => this.#onHold(event, by)}
        @click=${() => this.#onStep(by)}
      >
        ${icon(path)}
      </button>`;
    return html`<div class="root">
      <label part="label" for=${this.#id} data-testid=${testid('label')}
        ><slot name="label">${this.label}</slot></label
      >
      <div part="field" class=${this._roll ? 'rolling' : ''} data-testid=${testid('field')}>
        ${button('decrement', -1, MINUS)}
        <span part="start" data-testid=${testid('start')}><slot name="start"></slot></span>
        <span part="control" data-testid=${testid('control')}
          ><input
            part="input"
            id=${this.#id}
            data-testid=${testid('input')}
            type="text"
            role="spinbutton"
            inputmode=${min < 0 ? 'text' : 'decimal'}
            autocomplete="off"
            .value=${live(this._text)}
            placeholder=${ifDefined(this.placeholder || undefined)}
            ?required=${this.required}
            ?disabled=${this.disabled}
            ?readonly=${this.readonly}
            aria-label=${ifDefined(this.ariaLabel || undefined)}
            aria-valuenow=${ifDefined(this.value ?? undefined)}
            aria-valuemin=${ifDefined(Number.isFinite(min) ? min : undefined)}
            aria-valuemax=${ifDefined(Number.isFinite(max) ? max : undefined)}
            aria-valuetext=${ifDefined(this._text || undefined)}
            aria-invalid=${shown ? 'true' : 'false'}
            aria-describedby="${ids.desc} ${ids.error}"
            aria-errormessage=${ifDefined(shown ? ids.error : undefined)}
            @input=${this.#onInput}
            @change=${this.#onChange}
            @keydown=${this.#onKeydown}
            @focus=${() => (this._focused = true)}
            @blur=${() => (this._focused = false)}
          />${this.#digits()}</span
        >
        <span part="end" data-testid=${testid('end')}><slot name="end"></slot></span>
        ${button('increment', 1, PLUS)}
      </div>
      <div part="description" id=${ids.desc} data-testid=${testid('description')}>
        <slot name="description">${this.description}</slot>
      </div>
      <div class="error-wrap">
        <div part="error" id=${ids.error} aria-live="polite" data-testid=${testid('error')}>
          ${shown ? html`${icon(ALERT)}<span>${shown}</span>` : null}<slot name="error"></slot>
        </div>
      </div>
    </div>`;
  }
}
