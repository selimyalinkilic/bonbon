import {
  html,
  isServer,
  nothing,
  svg,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emit, emitChange } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import type { Strings } from '../../internal/i18n.js';
import { uniqueId } from '../../internal/id.js';

import { strings } from './input.strings.js';
import { styles } from './input.styles.js';

const icon = (path: string) =>
  svg`<svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>`;
const SEARCH = 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5';
const CLEAR = 'M6 6l12 12M18 6L6 18';
const EYE = 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z';
const EYE_OFF =
  'M3 3l18 18M10.6 5.1A9.6 9.6 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.2 4M6.5 6.5C3.8 8.3 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1M9.9 9.9a3 3 0 004.2 4.2';
const ALERT = 'M12 8v5M12 17h.01M12 3l10 18H2L12 3z';

/**
 * A text field with label, description, inline error, clear button and password reveal.
 * Etiketi, açıklaması ve hata mesajı olan metin alanı.
 *
 * @tag bb-input
 * @summary Form-associated text input whose validity mirrors the native constraints.
 * @state valid | invalid
 * @testid-part field label control input description error start end clear reveal
 * @motion field lift on focus, error shake, error slide-down, clear pop
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the input (from FormControlMixin)
 * @attr {boolean} required - The input must not be empty (from FormControlMixin)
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
 * @csspart reveal - The password show/hide button
 * @cssprop --bb-input-block-size - Height of the field
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user committed the value
 * @fires {CustomEvent<undefined>} bb-clear - The user pressed the clear button
 */
export class BbInput extends FormControlMixin(HostLabelMixin(BonbonElement)) {
  static override styles = [BonbonElement.styles, styles];
  static override strings: Strings = strings;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties: PropertyDeclarations = {
    type: { type: String, reflect: true },
    value: { type: String },
    label: { type: String, reflect: true },
    description: { type: String, reflect: true },
    error: { type: String, reflect: true },
    placeholder: { type: String },
    readonly: { type: Boolean, reflect: true },
    minlength: { type: Number },
    maxlength: { type: Number },
    pattern: { type: String },
    autocomplete: { type: String },
    inputMode: { type: String, attribute: 'inputmode' },
    size: { type: String, reflect: true },
    clearable: { type: Boolean, reflect: true },
    reveal: { type: Boolean, reflect: true },
    _revealed: { state: true },
    _touched: { state: true },
    _focused: { state: true },
  };

  /** Input type: text, email, password, search, tel, url or number. */
  declare type: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';
  /** Current value. */
  declare value: string;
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
  /** Minimum length in characters (0 = none). */
  declare minlength: number;
  /** Maximum length in characters (0 = none). */
  declare maxlength: number;
  /** Regular expression the value must match entirely. */
  declare pattern: string;
  /** Passed to the native input (`autocomplete`), for example `email` or `current-password`. */
  declare autocomplete: string;
  /** Keyboard of a phone: `numeric`, `decimal`, `tel`, `email`, `url` or `search`. */
  declare inputMode: 'text' | 'numeric' | 'decimal' | 'tel' | 'email' | 'url' | 'search' | 'none';
  /** Field size: sm, md or lg. */
  declare size: 'sm' | 'md' | 'lg';
  /** Show a clear button while the field has a value; a search field always does. */
  declare clearable: boolean;
  /** Show a show/hide button on password fields. */
  declare reveal: boolean;
  declare _revealed: boolean;
  declare _touched: boolean;
  declare _focused: boolean;

  readonly #id = uniqueId('bb-input');
  #defaultValue: string | undefined;
  #probe: HTMLInputElement | undefined;
  #message = '';
  /** What stood in the field at the last `change`, or when it got the focus. */
  #committed = '';
  #edited = false;

  constructor() {
    super();
    this.type = 'text';
    this.value = '';
    this.label = '';
    this.description = '';
    this.error = '';
    this.placeholder = '';
    this.readonly = false;
    this.minlength = 0;
    this.maxlength = 0;
    this.pattern = '';
    this.autocomplete = '';
    this.inputMode = '' as 'text'; // not set
    this.size = 'md';
    this.clearable = false;
    this.reveal = false;
    this._revealed = false;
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

  get #input(): HTMLInputElement | null {
    return this.shadowRoot?.querySelector<HTMLInputElement>('[part~="input"]') ?? null;
  }

  override focus(options?: FocusOptions): void {
    (this.#input ?? this).focus?.(options);
  }

  override onFormReset(): void {
    this.value = this.#defaultValue ?? '';
    this._touched = false;
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = state;
  }

  /** Mirror the native constraints (required, minlength, maxlength, pattern, type) in the form. */
  #validate(): void {
    let flags: ValidityStateFlags = {};
    let message = '';
    const value = this.value;
    const length = [...value].length;
    if (this.error) {
      flags = { customError: true };
      message = this.error;
    } else if (!isServer) {
      const probe = (this.#probe ??= document.createElement('input'));
      probe.type = this.kind;
      probe.required = this.required;
      if (this.pattern) probe.setAttribute('pattern', this.pattern);
      else probe.removeAttribute('pattern');
      probe.value = value;
      const native = probe.validity;
      const found: ValidityStateFlags = {
        valueMissing: native.valueMissing,
        typeMismatch: native.typeMismatch,
        patternMismatch: native.patternMismatch,
        badInput: native.badInput,
        // tooShort and tooLong only apply to user edits natively, so a preset value is checked here.
        tooShort: this.minlength > 0 && length > 0 && length < this.minlength,
        tooLong: this.maxlength > 0 && length > this.maxlength,
      };
      for (const [key, on] of Object.entries(found)) {
        if (on) (flags as Record<string, boolean>)[key] = true;
      }
      if (flags.valueMissing) message = this.t('required');
      else if (flags.typeMismatch || flags.badInput) message = this.t('type');
      else if (flags.patternMismatch) message = this.t('pattern');
      else if (flags.tooShort) message = this.t('short');
      else if (flags.tooLong) message = this.t('long');
      else if (this.filled) {
        const problem = this.check();
        if (problem) {
          flags = { patternMismatch: true };
          message = problem;
        }
      }
    }
    this.#message = message;
    this.setValidity(flags, message || undefined, this.#input ?? undefined);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.#validate();
    const shown = this.#shownError;
    this.setState(shown ? 'invalid' : 'valid');
    this.setCustomState('invalid', Boolean(shown));
    this.toggleAttribute('data-empty', this.value === '');
    this.toggleAttribute('data-focused', this._focused);
    if (changed.has('value')) this.setFormValue(this.formValue(), this.value);
  }

  /** What the native input shows. Fields with a format of their own change this and `read`. */
  protected get shown(): string {
    return this.value;
  }

  /** The value for what the user typed into the native input. */
  protected read(input: HTMLInputElement, _event: Event): string {
    return input.value;
  }

  /** There is something in the field to check, also when it makes no value. */
  protected get filled(): boolean {
    return this.value !== '';
  }

  /** The message for a value that the native constraints cannot judge. */
  protected check(): string | undefined {
    return undefined;
  }

  /** Placeholder of the native input. */
  protected get hint(): string {
    return this.placeholder;
  }

  /** What the form sends. */
  protected formValue(): string | FormData {
    return this.value;
  }

  /** Type of the native input; fixed in fields that are for one thing. */
  protected get kind(): BbInput['type'] {
    return this.type;
  }

  /** Attributes of the native input that a kind of field brings along. */
  protected get hints(): { autocomplete?: string; inputmode?: string } {
    if (this.kind === 'search') return { inputmode: 'search' };
    return this.kind === 'password' ? { autocomplete: 'current-password' } : {};
  }

  /** Before `input` and `change`: their handlers read the form, and the next render is too late. */
  protected syncForm(): void {
    this.#validate();
    this.setFormValue(this.formValue(), this.value);
  }

  get #shownError(): string {
    return this.error || (this._touched ? this.#message : '');
  }

  #onInput = (event: Event): void => {
    this.#edited = true;
    this.value = this.read(event.target as HTMLInputElement, event);
    this.syncForm();
  };

  #onFocus = (): void => {
    this._focused = true;
    this.#edited = false;
    this.#committed = this.shown;
  };

  #onBlur = (): void => {
    this._focused = false;
    // Safari sends no `change` for a text that a script wrote last, as every field with a format does.
    if (this.#edited && this.shown !== this.#committed) this.onChange();
  };

  protected onChange(): void {
    this._touched = true;
    this.#edited = false;
    // The native `change` event does not cross the shadow boundary.
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.isComposing || event.target !== this.#input) return;
    if (event.key === 'Enter') this.form?.requestSubmit();
    // Only with something to clear: otherwise Escape is for the dialog around the field.
    if (event.key === 'Escape' && this.kind === 'search' && this.value !== '' && !this.readonly) {
      event.preventDefault();
      event.stopPropagation();
      this.#onClear();
    }
  }

  #onClear = (): void => {
    this.value = '';
    this.syncForm();
    emitChange(this);
    emit(this, 'bb-clear');
    this.#input?.focus();
  };

  #onFieldClick = (event: Event): void => {
    if (event.target === event.currentTarget) this.#input?.focus();
  };

  protected get ids(): { input: string; description: string; error: string } {
    const id = this.#id;
    return { input: id, description: `${id}-description`, error: `${id}-error` };
  }

  protected testid(part: string) {
    return ifDefined(this.testIdFor(part));
  }

  protected renderInput(): TemplateResult {
    const { ids, hints } = this;
    const shown = this.#shownError;
    const { kind } = this;
    const search = kind === 'search';
    // As text a search field has no clear button of the browser beside ours.
    const type = search || (kind === 'password' && this._revealed) ? 'text' : kind;
    return html`<input
      part="input"
      id=${ids.input}
      data-testid=${this.testid('input')}
      type=${type}
      role=${ifDefined(search ? 'searchbox' : undefined)}
      enterkeyhint=${ifDefined(search ? 'search' : undefined)}
      .value=${this.shown}
      placeholder=${ifDefined(this.hint || undefined)}
      autocomplete=${ifDefined(this.autocomplete || hints.autocomplete)}
      inputmode=${ifDefined(this.inputMode || hints.inputmode)}
      minlength=${ifDefined(this.minlength > 0 ? this.minlength : undefined)}
      maxlength=${ifDefined(this.maxlength > 0 ? this.maxlength : undefined)}
      pattern=${ifDefined(this.pattern || undefined)}
      ?required=${this.required}
      ?disabled=${this.disabled}
      ?readonly=${this.readonly}
      aria-label=${ifDefined(this.ariaLabel || undefined)}
      aria-invalid=${shown ? 'true' : 'false'}
      aria-describedby="${ids.description} ${ids.error}"
      aria-errormessage=${ifDefined(shown ? ids.error : undefined)}
      @input=${this.#onInput}
      @change=${() => this.onChange()}
      @focus=${this.#onFocus}
      @blur=${this.#onBlur}
    />`;
  }

  /** Between the edge of the field and the text. */
  protected renderStart(): TemplateResult {
    return html`<span part="start" data-testid=${this.testid('start')}
      ><slot name="start">${this.kind === 'search' ? icon(SEARCH) : nothing}</slot></span
    >`;
  }

  /** Between the text and the buttons. */
  protected renderEnd(): TemplateResult {
    return html`<span part="end" data-testid=${this.testid('end')}><slot name="end"></slot></span>`;
  }

  /** The last buttons of the field. */
  protected renderButtons(): TemplateResult | typeof nothing {
    return nothing;
  }

  protected renderField(): TemplateResult {
    const showReveal = this.kind === 'password' && this.reveal && !this.disabled;
    const showClear =
      (this.clearable || this.kind === 'search') &&
      this.value !== '' &&
      !this.disabled &&
      !this.readonly;
    return html`<div
      part="field"
      data-testid=${this.testid('field')}
      @click=${this.#onFieldClick}
      @keydown=${(event: KeyboardEvent) => this.onKeydown(event)}
    >
      ${this.renderStart()}
      <span part="control" data-testid=${this.testid('control')}>${this.renderInput()}</span>
      ${this.renderEnd()}
      ${
        showClear
          ? html`<button
              part="clear"
              type="button"
              aria-label=${this.t('clear')}
              data-testid=${this.testid('clear')}
              @click=${this.#onClear}
            >
              ${icon(CLEAR)}
            </button>`
          : null
      }
      ${
        showReveal
          ? html`<button
              part="reveal"
              type="button"
              aria-label=${this.t(this._revealed ? 'hide' : 'show')}
              data-testid=${this.testid('reveal')}
              @click=${() => (this._revealed = !this._revealed)}
            >
              ${icon(this._revealed ? EYE_OFF : EYE)}
            </button>`
          : null
      }
      ${this.renderButtons()}
    </div>`;
  }

  /** Between the helper text and the error. */
  protected renderBelow(): TemplateResult | typeof nothing {
    return nothing;
  }

  override render() {
    const { ids } = this;
    const shown = this.#shownError;
    return html`<div class="root">
      <label part="label" for=${ids.input} data-testid=${this.testid('label')}
        ><slot name="label">${this.label}</slot></label
      >
      ${this.renderField()}
      <div part="description" id=${ids.description} data-testid=${this.testid('description')}>
        <slot name="description">${this.description}</slot>
      </div>
      ${this.renderBelow()}
      <div class="error-wrap">
        <div part="error" id=${ids.error} aria-live="polite" data-testid=${this.testid('error')}>
          ${shown ? html`${icon(ALERT)}<span>${shown}</span>` : null}<slot name="error"></slot>
        </div>
      </div>
    </div>`;
  }
}
