import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitChange } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';

import { strings } from './checkbox.strings.js';
import { styles } from './checkbox.styles.js';

/**
 * A checkbox that fills with the accent color and draws its mark on.
 * Birden fazla seçime izin veren onay kutusu: işaretlenince vurgu rengiyle dolar.
 *
 * @tag bb-checkbox
 * @summary Form-associated checkbox with an indeterminate state and an optional description.
 * @state checked | unchecked | indeterminate
 * @testid-part box mark label description
 * @motion press(box), mark draw-on, fill cross-fade
 * @since 0.1.0
 * @model checked (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the checkbox (from FormControlMixin)
 * @attr {boolean} required - The box must be checked for the form to be valid (from FormControlMixin)
 * @slot - Visible label
 * @slot description - Helper text under the label
 * @csspart box - The square box
 * @csspart mark - The check or minus drawn inside the box
 * @csspart label - The label wrapper
 * @csspart description - The description wrapper
 * @cssprop --bb-checkbox-size - Box size
 * @fires {Event} input - The user toggled the checkbox
 * @fires {Event} change - The user toggled the checkbox (after `input`)
 */
export class BbCheckbox extends FormControlMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    checked: { type: Boolean, reflect: true },
    indeterminate: { type: Boolean, reflect: true },
    value: { type: String },
  };

  /** Whether the box is checked. */
  declare checked: boolean;
  /** Mixed state (shown as a minus, `aria-checked="mixed"`); a user toggle clears it. */
  declare indeterminate: boolean;
  /** Value submitted under `name` while checked. */
  declare value: string;
  #defaults: { checked: boolean; indeterminate: boolean } | undefined;

  constructor() {
    super();
    this.checked = false;
    this.indeterminate = false;
    this.value = 'on';
    if (!isServer) {
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKeydown);
      this.addEventListener('keyup', this.#onKeyup);
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaults ??= { checked: this.checked, indeterminate: this.indeterminate };
    // Client only: the SSR markup stays free of a role that html-validate wants on a native input.
    if (!isServer && !this.hasAttribute('role')) this.setAttribute('role', 'checkbox');
  }

  readonly #onClick = (event: Event): void => {
    if (this.disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    this.#toggle();
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (!this.disabled && event.key === ' ') event.preventDefault(); // Space acts on keyup
  };

  readonly #onKeyup = (event: KeyboardEvent): void => {
    if (!this.disabled && event.key === ' ') {
      event.preventDefault();
      this.#toggle();
    }
  };

  #toggle(): void {
    this.indeterminate = false;
    this.checked = !this.checked;
    this.#syncForm();
    emitChange(this);
  }

  override onFormReset(): void {
    this.checked = this.#defaults?.checked ?? false;
    this.indeterminate = this.#defaults?.indeterminate ?? false;
  }

  override onFormStateRestore(state: unknown): void {
    if (state === 'checked' || state === 'unchecked') this.checked = state === 'checked';
  }

  /** Before `input` and `change` too: their handlers read the form, and the next render is too late. */
  #syncForm(): void {
    // A mixed box has no definite value, so it submits nothing until the user settles it.
    const submits = this.checked && !this.indeterminate;
    this.setFormValue(submits ? this.value : null, this.checked ? 'checked' : 'unchecked');
    this.setValidity(
      this.required && !this.checked ? { valueMissing: true } : {},
      this.t('required'),
      this.shadowRoot?.querySelector<HTMLElement>('[part~="box"]') ?? undefined,
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    const state = this.indeterminate ? 'indeterminate' : this.checked ? 'checked' : 'unchecked';
    if (changed.has('checked') || changed.has('indeterminate')) {
      this.setState(state);
      this.setAttribute('aria-checked', this.indeterminate ? 'mixed' : String(this.checked));
      this.setCustomState('checked', this.checked);
      this.setCustomState('indeterminate', this.indeterminate);
    }
    if (changed.has('disabled')) {
      if (this.disabled) {
        this.removeAttribute('tabindex');
        this.setAttribute('aria-disabled', 'true');
      } else {
        this.setAttribute('tabindex', '0');
        this.removeAttribute('aria-disabled');
      }
    }
    if (
      changed.has('checked') ||
      changed.has('indeterminate') ||
      changed.has('value') ||
      changed.has('required')
    )
      this.#syncForm();
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<span part="box" data-testid=${testid('box')}
        ><svg
          part="mark"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          stroke-width="3.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          data-testid=${testid('mark')}
        >
          <path class="check" d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"></path>
          <path class="minus" d="M6 12h12" pathLength="1"></path>
        </svg></span
      ><span class="text"
        ><span part="label" data-testid=${testid('label')}><slot></slot></span
        ><span part="description" data-testid=${testid('description')}
          ><slot name="description"></slot></span
      ></span>`;
  }
}
