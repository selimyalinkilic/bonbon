import { html, nothing, svg, type TemplateResult } from 'lit';

import { BbInput } from '../input/class.js';

import { strings } from './password-input.strings.js';
import { styles } from './password-input.styles.js';
import { readRules, strength } from './strength.js';

/**
 * A password field with a show button, a strength meter and rules that tick off while you type.
 * Göster düğmesi, güç göstergesi ve yazdıkça işaretlenen kuralları olan parola alanı.
 *
 * @tag bb-password-input
 * @summary Password input with show and hide, strength meter, rule checklist and a Caps Lock hint.
 * @state valid | invalid
 * @testid-part field label control input description error start end clear reveal caps strength rules
 * @motion strength bars fill, ticks draw on, Caps Lock hint pops in, field lift on focus, error shake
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
 * @csspart reveal - The show/hide button
 * @csspart caps - The hint that Caps Lock is on
 * @csspart strength - The strength meter
 * @csspart rules - The list of rules
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user committed the value
 * @fires {CustomEvent<undefined>} bb-clear - The user pressed the clear button
 */
export class BbPasswordInput extends BbInput {
  static override styles = [...BbInput.styles, styles];
  static override strings = strings;
  static override properties = {
    meter: { type: Boolean, reflect: true },
    rules: { type: String },
    _caps: { state: true },
  };

  /** Shows how strong the password is; for a new one, not for signing in. */
  declare meter: boolean;
  /** What a new password needs, for example `8 upper number`: the shortest length, `upper`, `lower`, `number`, `symbol`. */
  declare rules: string;
  declare _caps: boolean;

  constructor() {
    super();
    this.reveal = true;
    this.meter = false;
    this.rules = '';
    this._caps = false;
  }

  protected override get kind(): BbInput['type'] {
    return 'password';
  }

  protected override get hints() {
    // A new password makes the browser offer to create one.
    return { autocomplete: this.meter || this.rules ? 'new-password' : 'current-password' };
  }

  protected override check(): string | undefined {
    return readRules(this.rules, this.value).every((rule) => rule.met)
      ? undefined
      : this.t('rules');
  }

  readonly #readCaps = (event: KeyboardEvent): void => {
    this._caps = event.getModifierState?.('CapsLock') ?? false;
  };

  protected override renderInput(): TemplateResult {
    return html`<span
      class="caps-watch"
      @keydown=${this.#readCaps}
      @keyup=${this.#readCaps}
      @focusout=${() => (this._caps = false)}
      >${super.renderInput()}</span
    >`;
  }

  protected override renderEnd(): TemplateResult {
    return html`<span role="status"
        >${
          this._caps
            ? html`<span part="caps" data-testid=${this.testid('caps')}>${this.t('caps')}</span>`
            : nothing
        }</span
      >${super.renderEnd()}`;
  }

  protected override renderBelow() {
    const level = strength(this.value);
    const rules = readRules(this.rules, this.value);
    const meter = html`<div
      part="strength"
      data-level=${level}
      data-testid=${this.testid('strength')}
    >
      ${[1, 2, 3, 4].map((n) => html`<span class="bar" ?data-on=${n <= level}></span>`)}
      <span class="level" role="status"
        ><span class="sr">${level ? `${this.t('strength')}: ` : ''}</span
        >${level ? this.t(`level${level}`) : ''}</span
      >
    </div>`;
    const list = html`<ul part="rules" data-testid=${this.testid('rules')}>
      ${rules.map(
        ({ key, n, met }) =>
          html`<li ?data-met=${met}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              ${svg`<path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"></path>`}
            </svg>
            <span
              >${this.t(key).replace('{n}', String(n))}<span class="sr"
                >, ${this.t(met ? 'met' : 'open')}</span
              ></span
            >
          </li>`,
      )}
    </ul>`;
    return html`${this.meter ? meter : nothing}${rules.length > 0 ? list : nothing}`;
  }
}
