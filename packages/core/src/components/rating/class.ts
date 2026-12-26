import { html, isServer, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitChange } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { formatNumber } from '../../internal/intl.js';
import { toNumber } from '../../internal/number.js';

import { strings } from './rating.strings.js';
import { styles } from './rating.styles.js';

const STAR = 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z';

/**
 * Stars to give or to show a rating.
 * Yıldızla puan verme ya da gösterme.
 *
 * @tag bb-rating
 * @summary Star rating as a form control, or read-only with halves for an average.
 * @state idle | invalid
 * @testid-part label stars error
 * @motion the stars pop up one after the other and grow under the pointer
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the stars (from FormControlMixin)
 * @attr {boolean} required - A star has to be chosen (from FormControlMixin)
 * @csspart label - The label
 * @csspart stars - The row of stars
 * @csspart error - The live region with the error message
 * @cssprop --bb-rating-size - Size of a star
 * @fires {Event} input - The user chose a star
 * @fires {Event} change - The user chose a star
 */
export class BbRating extends FormControlMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override properties = {
    value: { type: Number },
    max: { type: Number, reflect: true },
    label: { type: String, reflect: true },
    readonly: { type: Boolean, reflect: true },
    size: { type: String, reflect: true },
    _touched: { state: true },
  };

  /** Number of stars, 0 for none; read-only it may have a fraction. */
  declare value: number;
  /** Number of stars there are. */
  declare max: number;
  /** Visible label. */
  declare label: string;
  /** Only shows the value. */
  declare readonly: boolean;
  /** Size: `sm`, `md` or `lg`. */
  declare size: 'sm' | 'md' | 'lg';
  declare _touched: boolean;

  #default: number | undefined;

  constructor() {
    super();
    this.value = 0;
    this.max = 5;
    this.label = '';
    this.readonly = false;
    this.size = 'md';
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
    this.#default ??= this.value;
  }

  /** The chosen star, as a radio group does natively. */
  override focus(options?: FocusOptions): void {
    const { renderRoot: root } = this;
    (root.querySelector<HTMLElement>('input:checked') ?? root.querySelector('input'))?.focus(
      options,
    );
  }

  override onFormReset(): void {
    this.value = this.#default ?? 0;
    this._touched = false;
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = Number(state);
  }

  get #count(): number {
    return Math.min(10, Math.max(1, Math.floor(toNumber(this.max, 5))));
  }

  get #value(): number {
    return Math.min(this.#count, Math.max(0, toNumber(this.value, 0)));
  }

  #sync(): void {
    const value = this.#value;
    const missing = this.required && value === 0 && !this.readonly;
    this.setFormValue(value > 0 ? String(value) : null, String(value));
    this.setValidity(
      missing ? { valueMissing: true } : {},
      missing ? this.t('required') : undefined,
      this.renderRoot?.querySelector('input') ?? undefined,
    );
    const invalid = missing && this._touched;
    this.setState(invalid ? 'invalid' : 'idle');
    this.setCustomState('invalid', invalid);
  }

  protected override willUpdate(): void {
    this.#sync();
  }

  protected override updated(changed: PropertyValues<this>): void {
    // The message of the browser needs a star to stand at, which the first render brings.
    if (changed.has('required')) this.#sync();
    // After a click the attribute no longer moves the tick.
    for (const input of this.renderRoot.querySelectorAll('input'))
      input.checked = input.defaultChecked;
  }

  #choose(value: number): void {
    this.value = value;
    this._touched = true;
    this.#sync();
    emitChange(this);
  }

  override render() {
    const count = this.#count;
    const value = this.#value;
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const number = (n: number) => formatNumber(n, this.language, { maximumFractionDigits: 1 });
    const star = (fill: string) =>
      html`<svg viewBox="0 0 24 24" aria-hidden="true">
        ${svg`<path class="empty" d=${STAR}></path><path class=${fill} d=${STAR}></path>`}
      </svg>`;
    const name = this.label || this.t('label');
    const label = html`<span part="label" aria-hidden="true" data-testid=${testid('label')}
      >${this.label}</span
    >`;
    if (this.readonly) {
      const said = this.t('value').replace('{n}', number(value)).replace('{total}', number(count));
      return html`${label}<span
          part="stars"
          data-off
          role="img"
          aria-label="${name}: ${said}"
          data-testid=${testid('stars')}
          >${Array.from({ length: count }, (_, i) => {
            const rest = value - i;
            const half = rest >= 0.25 && rest < 0.75;
            return html`<span class="star ${half ? 'half' : ''}" ?data-on=${rest >= 0.25}
              >${star('full')}</span
            >`;
          })}</span
        >`;
    }
    const chosen = Math.round(value);
    const invalid = this.required && value === 0 && this._touched;
    return html`${label}
      <div
        part="stars"
        role="radiogroup"
        aria-label=${name}
        aria-required=${ifDefined(this.required ? 'true' : undefined)}
        aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
        aria-describedby="error"
        ?data-off=${this.disabled}
        data-testid=${testid('stars')}
      >
        ${Array.from({ length: count }, (_, i) => i + 1).map(
          (n) =>
            html`<label class="star" ?data-on=${n <= chosen}
              ><input
                type="radio"
                name="star"
                value=${n}
                aria-label=${this.t('star').replace('{n}', number(n))}
                ?disabled=${this.disabled}
                ?checked=${n === chosen}
                @input=${(event: Event) => event.stopPropagation()}
                @change=${() => this.#choose(n)}
              />${star('full')}</label
            >`,
        )}
      </div>
      <div part="error" id="error" aria-live="polite" data-testid=${testid('error')}>
        ${invalid ? this.t('required') : ''}
      </div>`;
  }
}
