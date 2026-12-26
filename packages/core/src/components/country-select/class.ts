import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';

import { BonbonElement } from '../../internal/base.js';
import { flag, sortedCountries } from '../../internal/countries.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import '../combobox/index.js';
import '../select/index.js';

import { strings } from './country-select.strings.js';
import { styles } from './country-select.styles.js';

/**
 * A list of the countries of the world with their flags; type to find one.
 * Bayraklarıyla dünya ülkeleri; yazarak bulunur.
 *
 * @tag bb-country-select
 * @summary Form-associated country picker: a searchable list with flags, named in the language of the page.
 * @state valid | invalid
 * @testid-part combobox
 * @motion that of bb-combobox
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the field (from FormControlMixin)
 * @attr {boolean} required - A country must be chosen (from FormControlMixin)
 * @csspart combobox - The `bb-combobox` inside
 * @fires {Event} input - The user chose another country or removed the choice
 * @fires {Event} change - The user chose another country or removed the choice
 */
export class BbCountrySelect extends FormControlMixin(HostLabelMixin(BonbonElement)) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override properties = {
    value: { type: String },
    label: { type: String },
    description: { type: String },
    error: { type: String },
    placeholder: { type: String },
    size: { type: String, reflect: true },
    clearable: { type: Boolean, reflect: true },
    countries: { type: String },
    _all: { state: true },
    _touched: { state: true },
  };

  /** Code of the chosen country (ISO 3166-1 alpha-2), for example `TR`; empty for none. */
  declare value: string;
  /** Visible label. */
  declare label: string;
  /** Helper text under the field. */
  declare description: string;
  /** External error message; makes the field invalid (custom error). */
  declare error: string;
  /** Placeholder text. */
  declare placeholder: string;
  /** Field size: sm, md or lg. */
  declare size: 'sm' | 'md' | 'lg';
  /** Show a clear button while a country is chosen. */
  declare clearable: boolean;
  /** Only these countries, in this order, for example `TR DE NL`; all of them by name without it. */
  declare countries: string;
  declare _all: boolean;
  declare _touched: boolean;

  #defaultValue: string | undefined;

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.description = '';
    this.error = '';
    this.placeholder = '';
    this.size = 'md';
    this.clearable = false;
    this.countries = '';
    this._all = false;
    this._touched = false;
    if (!isServer) {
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

  override onFormReset(): void {
    this.value = this.#defaultValue ?? '';
    this._touched = false;
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = state;
  }

  #syncForm(): void {
    this.setFormValue(this.value, this.value);
    const anchor = this.renderRoot?.querySelector<HTMLElement>('bb-combobox') ?? undefined;
    if (this.error) this.setValidity({ customError: true }, this.error, anchor);
    else if (this.required && !this.value)
      this.setValidity({ valueMissing: true }, this.t('required'), anchor);
    else this.setValidity({});
  }

  get #shownError(): string {
    return this.error || (this._touched && this.required && !this.value ? this.t('required') : '');
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value')) this.value = this.value.toUpperCase();
    this.setState(this.#shownError ? 'invalid' : 'valid');
    this.#syncForm();
  }

  // The events of the combobox cross into the page by themselves; the value has to be there first.
  readonly #onChoice = (event: Event): void => {
    this.value = (event.currentTarget as HTMLElement & { value: string }).value;
    this.#syncForm();
  };

  readonly #onChange = (): void => {
    this._touched = true;
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' && !event.defaultPrevented) this.form?.requestSubmit();
  };

  /** Before the first use only the chosen one is there: the others cost time on every page. */
  readonly #fill = (): void => {
    this._all = true;
  };

  override render() {
    const list = sortedCountries(this.countries, this.language).filter(
      ({ code }) => this._all || code === this.value,
    );
    return html`<bb-combobox
      part="combobox"
      data-testid=${ifDefined(this.testIdFor('combobox'))}
      label=${ifDefined(this.label || undefined)}
      aria-label=${ifDefined(this.ariaLabel || undefined)}
      description=${ifDefined(this.description || undefined)}
      error=${ifDefined(this.#shownError || undefined)}
      placeholder=${ifDefined(this.placeholder || undefined)}
      size=${this.size}
      ?clearable=${this.clearable}
      ?disabled=${this.disabled}
      .value=${this.value}
      @input=${this.#onChoice}
      @change=${this.#onChange}
      @focusin=${this.#fill}
      @keydown=${this.#onKeydown}
      >${repeat(
        list,
        ({ code }) => code,
        ({ code, name }) =>
          html`<bb-option value=${code}
            ><span slot="start" aria-hidden="true">${flag(code)}</span>${name}</bb-option
          >`,
      )}</bb-combobox
    >`;
  }
}
