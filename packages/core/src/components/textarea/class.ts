import { html, isServer, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { uniqueId } from '../../internal/id.js';
import { styles as fieldStyles } from '../input/input.styles.js';

import { strings } from './textarea.strings.js';
import { styles } from './textarea.styles.js';

const ALERT = 'M12 8v5M12 17h.01M12 3l10 18H2L12 3z';

/**
 * A text field for several lines that grows with its text.
 * Yazdıkça uzayan, çok satırlı metin alanı.
 *
 * @tag bb-textarea
 * @summary Form-associated multi-line text field with auto-grow, a character counter and inline errors.
 * @state valid | invalid
 * @testid-part field label input description counter error
 * @motion field lift on focus, error shake, error slide-down
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the field (from FormControlMixin)
 * @attr {boolean} required - The field must not be empty (from FormControlMixin)
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot description - Helper text (replaces the `description` attribute)
 * @slot error - Rich error content, shown in the error live region (the `error` attribute marks the field invalid)
 * @csspart field - The bordered box around the text
 * @csspart label - The label
 * @csspart input - The native textarea
 * @csspart description - The helper text
 * @csspart counter - The number of characters
 * @csspart error - The live region with the error message
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user committed the value
 */
export class BbTextarea extends FormControlMixin(HostLabelMixin(BonbonElement)) {
  static override styles = [BonbonElement.styles, fieldStyles, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties = {
    value: { type: String },
    label: { type: String, reflect: true },
    description: { type: String, reflect: true },
    error: { type: String, reflect: true },
    placeholder: { type: String },
    inputMode: { type: String, attribute: 'inputmode' },
    readonly: { type: Boolean, reflect: true },
    minlength: { type: Number },
    maxlength: { type: Number },
    autocomplete: { type: String },
    size: { type: String, reflect: true },
    rows: { type: Number },
    maxRows: { type: Number, attribute: 'max-rows' },
    resize: { type: String, reflect: true },
    counter: { type: Boolean, reflect: true },
    _touched: { state: true },
    _focused: { state: true },
  };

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
  /** Keyboard of a phone: `text`, `email`, `url` or `search`. */
  declare inputMode: 'text' | 'numeric' | 'decimal' | 'tel' | 'email' | 'url' | 'search' | 'none';
  /** The value cannot be edited. */
  declare readonly: boolean;
  /** Minimum length in characters (0 = none). */
  declare minlength: number;
  /** Maximum length in characters (0 = none). */
  declare maxlength: number;
  /** Passed to the native textarea (`autocomplete`), for example `street-address`. */
  declare autocomplete: string;
  /** Field size: sm, md or lg. */
  declare size: 'sm' | 'md' | 'lg';
  /** Lines shown while there is little text. */
  declare rows: number;
  /** Lines after which it scrolls instead of growing (0 = no limit). */
  declare maxRows: number;
  /** `auto` grows with the text, `vertical` has a handle to drag, `none` keeps `rows` lines. */
  declare resize: 'auto' | 'vertical' | 'none';
  /** Show the number of characters, next to `maxlength` when there is one. */
  declare counter: boolean;
  declare _touched: boolean;
  declare _focused: boolean;

  readonly #id = uniqueId('bb-textarea');
  #defaultValue: string | undefined;
  #message = '';
  #observer: ResizeObserver | undefined;
  #width = 0;

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.description = '';
    this.error = '';
    this.placeholder = '';
    this.inputMode = '' as 'text'; // not set
    this.readonly = false;
    this.minlength = 0;
    this.maxlength = 0;
    this.autocomplete = '';
    this.size = 'md';
    this.rows = 3;
    this.maxRows = 0;
    this.resize = 'auto';
    this.counter = false;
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
    if (this.hasUpdated) this.#observeWidth();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.#observer = undefined;
  }

  get #input(): HTMLTextAreaElement | null {
    return this.shadowRoot?.querySelector('textarea') ?? null;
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

  #validate(): void {
    const { length } = this.value;
    const flags: ValidityStateFlags = {};
    let message = '';
    if (this.error) {
      flags.customError = true;
      message = this.error;
    } else if (this.required && length === 0) {
      flags.valueMissing = true;
      message = this.t('required');
    } else if (this.minlength > 0 && length > 0 && length < this.minlength) {
      flags.tooShort = true;
      message = this.t('short');
    } else if (this.maxlength > 0 && length > this.maxlength) {
      flags.tooLong = true;
      message = this.t('long');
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
    if (changed.has('value')) this.setFormValue(this.value, this.value);
  }

  protected override firstUpdated(): void {
    this.#observeWidth();
  }

  protected override updated(changed: PropertyValues<this>): void {
    // Not a `style` attribute in the template: a strict Content Security Policy blocks those.
    const { style } = this.#input ?? {};
    style?.setProperty('--_rows', String(Math.max(1, this.rows)));
    style?.setProperty('--_max', String(this.maxRows > 0 ? this.maxRows : 9999));
    if (changed.has('value') || changed.has('resize') || changed.has('size')) this.#grow();
  }

  /** Browsers without `field-sizing` need the height set from the text. */
  #grow(): void {
    const input = this.#input;
    if (isServer || !input || CSS.supports('field-sizing', 'content')) return;
    input.style.blockSize = '';
    if (this.resize !== 'auto') return;
    // The stylesheet keeps it between `rows` and `max-rows`.
    input.style.blockSize = `${input.scrollHeight}px`;
  }

  /** The same text needs more lines in a narrower field. */
  #observeWidth(): void {
    if (isServer || CSS.supports('field-sizing', 'content') || this.#observer) return;
    this.#observer = new ResizeObserver(() => {
      if (this.offsetWidth === this.#width) return;
      this.#width = this.offsetWidth;
      this.#grow();
    });
    this.#observer.observe(this);
  }

  get #shownError(): string {
    return this.error || (this._touched ? this.#message : '');
  }

  readonly #onInput = (event: Event): void => {
    this.value = (event.target as HTMLTextAreaElement).value;
    // Before the handlers of the page: they read the form, and the next render is too late.
    this.#validate();
    this.setFormValue(this.value, this.value);
  };

  readonly #onChange = (): void => {
    this._touched = true;
    // The native `change` event does not cross the shadow boundary.
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const ids = { desc: `${this.#id}-d`, count: `${this.#id}-c`, error: `${this.#id}-e` };
    const shown = this.#shownError;
    return html`<div class="root">
      <label part="label" for=${this.#id} data-testid=${testid('label')}
        ><slot name="label">${this.label}</slot></label
      >
      <div part="field" data-testid=${testid('field')}>
        <textarea
          part="input"
          id=${this.#id}
          data-testid=${testid('input')}
          .value=${this.value}
          rows=${Math.max(1, this.rows)}
          placeholder=${ifDefined(this.placeholder || undefined)}
          inputmode=${ifDefined(this.inputMode || undefined)}
          autocomplete=${ifDefined(this.autocomplete || undefined)}
          minlength=${ifDefined(this.minlength > 0 ? this.minlength : undefined)}
          maxlength=${ifDefined(this.maxlength > 0 ? this.maxlength : undefined)}
          ?required=${this.required}
          ?disabled=${this.disabled}
          ?readonly=${this.readonly}
          aria-label=${ifDefined(this.ariaLabel || undefined)}
          aria-invalid=${shown ? 'true' : 'false'}
          aria-describedby="${ids.desc} ${this.counter ? `${ids.count} ` : ''}${ids.error}"
          aria-errormessage=${ifDefined(shown ? ids.error : undefined)}
          @input=${this.#onInput}
          @change=${this.#onChange}
          @focus=${() => (this._focused = true)}
          @blur=${() => (this._focused = false)}
        ></textarea>
      </div>
      <div class="foot">
        <div class="notes">
          <div part="description" id=${ids.desc} data-testid=${testid('description')}>
            <slot name="description">${this.description}</slot>
          </div>
          <div class="error-wrap">
            <div part="error" id=${ids.error} aria-live="polite" data-testid=${testid('error')}>
              ${
                shown
                  ? html`<svg viewBox="0 0 24 24" aria-hidden="true">
                        ${svg`<path d=${ALERT}></path>`}</svg
                      ><span>${shown}</span>`
                  : null
              }<slot name="error"></slot>
            </div>
          </div>
        </div>
        ${
          this.counter
            ? html`<div part="counter" id=${ids.count} data-testid=${testid('counter')}>
                ${this.value.length}${this.maxlength > 0 ? ` / ${this.maxlength}` : ''}
                <span class="unit">${this.t('count')}</span>
              </div>`
            : null
        }
      </div>
    </div>`;
  }
}
