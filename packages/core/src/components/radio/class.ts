import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitChange } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { uniqueId } from '../../internal/id.js';
import { RovingFocus } from '../../internal/roving-focus.js';

import { strings } from './radio.strings.js';
import { styles, groupStyles } from './radio.styles.js';

/**
 * One option of a `bb-radio-group`; the group owns the selection, focus and form value.
 * Tek seçimlik listenin bir seçeneği.
 *
 * @tag bb-radio
 * @summary Radio option with a dot that pops in when selected.
 * @state checked | unchecked
 * @testid-part control dot label
 * @motion press(control), dot pop, dot shrink
 * @since 0.1.0
 * @attr {boolean} disabled - Disables this option
 * @slot - Visible label
 * @csspart control - The round control
 * @csspart dot - The dot that scales in when selected
 * @csspart label - The label wrapper
 */
export class BbRadio extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    value: { type: String },
    disabled: { type: Boolean, reflect: true },
    checked: { type: Boolean, reflect: true },
    groupDisabled: { type: Boolean, attribute: false },
  };

  /** Value of the option; the group submits the value of the checked radio. */
  declare value: string;
  declare disabled: boolean;
  /** Set by the group; read it, change the group's `value` instead. */
  declare checked: boolean;
  /** @internal Mirrors `disabled` of the parent group. */
  declare groupDisabled: boolean;

  constructor() {
    super();
    this.value = '';
    this.disabled = false;
    this.checked = false;
    this.groupDisabled = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Client only: the SSR markup stays free of a role that html-validate wants on a native input.
    if (!isServer && !this.hasAttribute('role')) this.setAttribute('role', 'radio');
  }

  /** @internal True when this radio cannot be selected. */
  get isDisabled(): boolean {
    return this.disabled || this.groupDisabled;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('checked')) {
      this.setState(this.checked ? 'checked' : 'unchecked');
      this.setAttribute('aria-checked', String(this.checked));
    }
    if (changed.has('disabled') || changed.has('groupDisabled')) {
      if (this.isDisabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<span part="control" data-testid=${testid('control')}
        ><span part="dot" data-testid=${testid('dot')}></span></span
      ><span part="label" data-testid=${testid('label')}><slot></slot></span>`;
  }
}

/**
 * A group of radios with one selected value, roving focus and arrow-key selection.
 * Tek seçimlik radyo grubu: oklar odağı taşır ve seçer.
 *
 * @tag bb-radio-group
 * @summary Form-associated radio group (role radiogroup) with roving tabindex.
 * @state none (the selection is reflected as `data-value`)
 * @testid-part label items
 * @motion none (the radios animate)
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables every radio (from FormControlMixin)
 * @attr {boolean} required - A value must be selected for the form to be valid (from FormControlMixin)
 * @slot - The `bb-radio` options
 * @slot label - Visible group label (names the radiogroup)
 * @csspart label - The label wrapper
 * @csspart items - The wrapper around the radios
 * @fires {Event} input - The user selected another radio
 * @fires {Event} change - The user selected another radio (after `input`)
 */
export class BbRadioGroup extends FormControlMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, groupStyles];
  static override strings = strings;
  static override properties = {
    value: { type: String, reflect: true },
    orientation: { type: String, reflect: true },
  };

  /** Value of the checked radio; empty when none is selected. */
  declare value: string;
  /** Layout of the options: `vertical` (default) or `horizontal`. */
  declare orientation: 'vertical' | 'horizontal';
  #defaultValue: string | undefined;
  readonly #roving = new RovingFocus({
    orientation: 'both',
    items: () => this.#radios().filter((r) => !r.isDisabled),
    isRtl: () => !isServer && getComputedStyle(this).direction === 'rtl',
  });

  constructor() {
    super();
    this.value = '';
    this.orientation = 'vertical';
    if (!isServer) {
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKeydown);
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultValue ??= this.value;
  }

  #radios(): BbRadio[] {
    return Array.from(this.querySelectorAll<BbRadio>('bb-radio')).filter(
      (r) => r.closest('bb-radio-group') === this,
    );
  }

  #select(radio: BbRadio): void {
    if (radio.isDisabled || radio.value === this.value) return;
    this.value = radio.value;
    this.#syncForm();
    emitChange(this);
  }

  readonly #onClick = (event: Event): void => {
    const radio = (event.target as Element | null)?.closest?.('bb-radio') as BbRadio | null;
    if (!radio || radio.closest('bb-radio-group') !== this) return;
    if (this.disabled || radio.isDisabled) {
      event.preventDefault();
      return;
    }
    this.#select(radio);
    radio.focus();
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    const radio = (event.target as Element | null)?.closest?.('bb-radio') as BbRadio | null;
    if (!radio) return;
    if (event.key === ' ') {
      event.preventDefault();
      this.#select(radio);
    } else if (this.#roving.handleKeydown(event)) {
      const focused = this.#radios().find((r) => r.matches(':focus'));
      if (focused) this.#select(focused);
    }
  };

  override onFormReset(): void {
    this.value = this.#defaultValue ?? '';
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = state;
  }

  /** Before `input` and `change` too: their handlers read the form, and the next render is too late. */
  #syncForm(): void {
    this.setFormValue(this.value || null, this.value);
    this.setValidity(
      this.required && !this.value ? { valueMissing: true } : {},
      this.t('required'),
      this.shadowRoot?.querySelector<HTMLElement>('[part~="items"]') ?? undefined,
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value')) {
      if (this.value) this.setAttribute('data-value', this.value);
      else this.removeAttribute('data-value');
    }
    if (changed.has('orientation')) this.setAttribute('aria-orientation', this.orientation);
    if (changed.has('disabled')) {
      if (this.disabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
    if (changed.has('required')) {
      if (this.required) this.setAttribute('aria-required', 'true');
      else this.removeAttribute('aria-required');
    }
    if (!this.hasAttribute('role')) this.setAttribute('role', 'radiogroup');
    if (changed.has('value') || changed.has('required')) this.#syncForm();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('value') || changed.has('disabled')) this.#sync();
  }

  /** Push the group state into the radios and re-arm the roving tabindex. */
  #sync(): void {
    const radios = this.#radios();
    for (const radio of radios) {
      radio.groupDisabled = this.disabled;
      radio.checked = radio.value === this.value && this.value !== '';
      radio.setAttribute('tabindex', '-1');
    }
    if (this.disabled) return;
    const enabled = radios.filter((r) => !r.isDisabled);
    const stop = enabled.find((r) => r.checked) ?? enabled[0];
    if (stop) stop.setAttribute('tabindex', '0');
  }

  #onSlotChange(): void {
    // A radio written with `checked` and no group value sets the initial value.
    if (!this.value) {
      const preset = this.#radios().find((r) => r.hasAttribute('checked'));
      if (preset) {
        this.value = preset.value;
        this.#defaultValue = preset.value;
      }
    }
    this.#sync();
  }

  #onLabelSlotChange(event: Event): void {
    const label = (event.target as HTMLSlotElement).assignedElements()[0] as HTMLElement | undefined;
    if (!label) {
      this.removeAttribute('aria-labelledby');
      return;
    }
    label.id ||= uniqueId('bb-radio-label');
    this.setAttribute('aria-labelledby', label.id);
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<span part="label" data-testid=${testid('label')}
        ><slot name="label" @slotchange=${this.#onLabelSlotChange}></slot></span
      ><span part="items" data-testid=${testid('items')}
        ><slot @slotchange=${this.#onSlotChange}></slot
      ></span>`;
  }
}
