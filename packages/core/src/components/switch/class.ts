import { html, isServer, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitChange } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';

import { strings } from './switch.strings.js';
import { styles } from './switch.styles.js';

/**
 * An on/off switch with a springy thumb that takes effect immediately.
 * Anında etki eden açma-kapama anahtarı: yaylanan bir tutamaçla yerine oturur.
 *
 * @tag bb-switch
 * @summary Form-associated on/off switch with a thumb that stretches while held.
 * @state on | off
 * @testid-part track thumb label
 * @motion press(track), thumb spring, icon draw
 * @since 0.1.0
 * @model checked (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the switch (from FormControlMixin)
 * @attr {boolean} required - The switch must be on for the form to be valid (from FormControlMixin)
 * @slot - Visible label (describes the on state, for example "Bildirimler")
 * @csspart track - The pill-shaped track that carries the hard shadow
 * @csspart thumb - The round thumb that slides along the track
 * @csspart label - The label wrapper
 * @cssprop --bb-switch-width - Track width
 * @cssprop --bb-switch-height - Track height
 * @fires {Event} input - The user toggled the switch
 * @fires {Event} change - The user toggled the switch (after `input`)
 */
export class BbSwitch extends FormControlMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    checked: { type: Boolean, reflect: true },
    value: { type: String },
  };

  /** Whether the switch is on. */
  declare checked: boolean;
  /** Value submitted under `name` while the switch is on. */
  declare value: string;
  #defaultChecked: boolean | undefined;

  constructor() {
    super();
    this.checked = false;
    this.value = 'on';
    if (!isServer) {
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKeydown);
      this.addEventListener('keyup', this.#onKeyup);
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultChecked ??= this.checked;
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
    if (this.disabled) return;
    if (event.key === ' ') event.preventDefault(); // no page scroll; Space acts on keyup
    else if (event.key === 'Enter') {
      event.preventDefault();
      this.#toggle();
    }
  };

  readonly #onKeyup = (event: KeyboardEvent): void => {
    if (!this.disabled && event.key === ' ') {
      event.preventDefault();
      this.#toggle();
    }
  };

  #toggle(): void {
    this.checked = !this.checked;
    this.#syncForm();
    emitChange(this);
  }

  override onFormReset(): void {
    this.checked = this.#defaultChecked ?? false;
  }

  override onFormStateRestore(state: unknown): void {
    if (state === 'on' || state === 'off') this.checked = state === 'on';
  }

  /** Before `input` and `change` too: their handlers read the form, and the next render is too late. */
  #syncForm(): void {
    this.setFormValue(this.checked ? this.value : null, this.checked ? 'on' : 'off');
    this.setValidity(
      this.required && !this.checked ? { valueMissing: true } : {},
      this.t('required'),
      this.shadowRoot?.querySelector<HTMLElement>('[part~="track"]') ?? undefined,
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('checked')) {
      this.setState(this.checked ? 'on' : 'off');
      this.setAttribute('aria-checked', String(this.checked));
      this.setCustomState('checked', this.checked);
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
    if (!this.hasAttribute('role')) this.setAttribute('role', 'switch');
    if (changed.has('checked') || changed.has('value') || changed.has('required')) this.#syncForm();
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    // Thumb icons: a check when on, a cross when off; each draws on (stroke-dashoffset 1 to 0).
    const icon = (name: string, d: string) =>
      svg`<svg class="icon icon-${name}" viewBox="0 0 24 24" aria-hidden="true" fill="none"
        stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"
        ><path d=${d} pathLength="1"></path></svg>`;
    return html`<span part="track" data-testid=${testid('track')}
        ><span part="thumb" data-testid=${testid('thumb')}
          >${icon('on', 'M5 12.5l4.5 4.5L19 7.5')}${icon('off', 'M6 6l12 12M18 6L6 18')}</span
        ></span
      ><span part="label" data-testid=${testid('label')}><slot></slot></span>`;
  }
}
