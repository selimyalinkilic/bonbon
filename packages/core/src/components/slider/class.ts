import { html, isServer, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';

import { BonbonElement } from '../../internal/base.js';
import { isRtl, logicalStep } from '../../internal/dir.js';
import { emitChange } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { closestLang } from '../../internal/i18n.js';
import { uniqueId } from '../../internal/id.js';
import { formatNumber } from '../../internal/intl.js';

import { strings } from './slider.strings.js';
import { styles } from './slider.styles.js';

/** Frameworks may set a property to a string, as a native input allows. */
const toNumber = (value: unknown, fallback: number): number => {
  if (value === null || value === undefined || value === '') return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

/** Digits after the point: 2 for 0.25, 7 for 1e-7. */
const decimals = (value: number): number => {
  const [, digits = '', exponent = '0'] = /(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(String(value)) ?? [];
  return Math.min(100, Math.max(0, digits.length - Number(exponent)));
};

/**
 * A slider that picks a number from a range, with a thumb that springs to its place.
 * Bir aralıktan sayı seçtiren sürgü: tutamaç yaylanarak yerine oturur.
 *
 * @tag bb-slider
 * @summary Form-associated slider for a number in a range, with a springy thumb.
 * @state idle
 * @testid-part label value field input track fill thumb description
 * @motion thumb and fill spring, lift(thumb), press(thumb)
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the slider (from FormControlMixin)
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot description - Helper text (replaces the `description` attribute)
 * @csspart label - The label
 * @csspart value - The current value as text, with `show-value`
 * @csspart field - The box around the track and the thumb
 * @csspart input - The native range input (transparent, on top of the drawing)
 * @csspart track - The line the thumb moves on
 * @csspart fill - The part of the track up to the thumb
 * @csspart thumb - The round thumb
 * @csspart description - The helper text
 * @cssprop --bb-slider-track-size - Thickness of the track
 * @cssprop --bb-slider-thumb-size - Diameter of the thumb
 * @fires {Event} input - The user moved the thumb
 * @fires {Event} change - The user let the thumb go, or changed the value with a key
 */
export class BbSlider extends FormControlMixin(HostLabelMixin(BonbonElement)) {
  static override styles = [BonbonElement.styles, styles];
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
    showValue: { type: Boolean, attribute: 'show-value', reflect: true },
    unit: { type: String },
    size: { type: String, reflect: true },
    formatValue: { attribute: false },
  };

  /** Current value, 0 at first; kept between `min` and `max` and on a step. */
  declare value: number;
  /** Lowest value. */
  declare min: number;
  /** Highest value. */
  declare max: number;
  /** Distance between two values, counted from `min`; 0 allows any value. */
  declare step: number;
  /** Visible label (use the `label` slot for rich content). */
  declare label: string;
  /** Helper text under the slider. */
  declare description: string;
  /** Show the current value next to the label. */
  declare showValue: boolean;
  /** Unit of the value as `Intl.NumberFormat` knows it, for example `percent`, `kilometer` or `minute`. */
  declare unit: string;
  /** Slider size: sm, md or lg. */
  declare size: 'sm' | 'md' | 'lg';
  /** Writes the value as text, for what `unit` cannot do (prices, names of steps). */
  declare formatValue: ((value: number) => string) | undefined;

  readonly #id = uniqueId('bb-slider');
  #defaultValue: number | undefined;
  #ratio = 0;
  #flat = false;
  #drag: AbortController | undefined;

  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.step = 1;
    this.label = '';
    this.description = '';
    this.showValue = false;
    this.unit = '';
    this.size = 'md';
    this.formatValue = undefined;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultValue ??= this.value;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#endDrag();
  }

  override focus(options?: FocusOptions): void {
    (this.shadowRoot?.querySelector('input') ?? this).focus?.(options);
  }

  override onFormReset(): void {
    this.value = this.#defaultValue ?? 0;
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = toNumber(state, this.value);
  }

  get #range(): { min: number; max: number; step: number } {
    const min = toNumber(this.min, 0);
    const max = Math.max(min, toNumber(this.max, 100));
    const step = toNumber(this.step, 1);
    return { min, max, step: step < 0 ? 1 : step };
  }

  /** The nearest value the native input accepts, so both always agree. */
  #fit(value: number): number {
    const { min, max, step } = this.#range;
    const inside = Math.min(max, Math.max(min, toNumber(value, min)));
    if (step === 0) return inside;
    // The small addition takes back what a division like 0.3 / 0.1 loses.
    const last = Math.floor((max - min) / step + 1e-9);
    const steps = Math.min(last, Math.round((inside - min) / step + 1e-9));
    // Rounding takes back what the sum loses; adding 0 turns -0 into 0.
    return Number((min + steps * step).toFixed(Math.max(decimals(min), decimals(step)))) + 0;
  }

  #syncForm(): void {
    this.setFormValue(String(this.value), String(this.value));
  }

  /** Where the thumb is, 0 to 1. The spring goes up to 12% too far: not where that leaves the track. */
  #place(): void {
    const { min, max } = this.#range;
    const to = max > min ? (this.value - min) / (max - min) : 0;
    if (to === this.#ratio) return;
    const peak = to + (to - this.#ratio) * 0.12;
    this.#flat = peak < 0 || peak > 1;
    this.#ratio = to;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.setState('idle'); // the vocabulary has no value for a number
    this.value = this.#fit(this.value);
    this.#place();
    if (changed.has('value') || !this.hasUpdated) this.#syncForm();
  }

  protected override firstUpdated(): void {
    // Two frames: the first one paints the thumb in its place, and only then may it move.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => this.toggleAttribute('data-ready', true)),
    );
  }

  protected override updated(changed: PropertyValues<this>): void {
    // Not a `style` attribute in the template: a strict Content Security Policy blocks those.
    this.shadowRoot
      ?.querySelector<HTMLElement>('[part~="field"]')
      ?.style.setProperty('--_at', String(this.#ratio));
    if (changed.has('disabled') && this.disabled) this.#endDrag();
  }

  get #text(): string {
    if (this.formatValue) return this.formatValue(this.value);
    const lang = isServer ? 'tr' : closestLang(this);
    const digits = { maximumFractionDigits: 10 };
    if (this.unit) {
      try {
        return formatNumber(this.value, lang, { ...digits, style: 'unit', unit: this.unit });
      } catch {
        // Not a unit Intl knows: the number alone is still right.
      }
    }
    return formatNumber(this.value, lang, digits);
  }

  readonly #onInput = (event: Event): void => {
    this.value = Number((event.target as HTMLInputElement).value);
    // Before the handlers of the page: they read the form, and the next render is too late.
    this.#syncForm();
  };

  readonly #onChange = (): void => {
    // The native `change` event does not cross the shadow boundary.
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };

  /** WebKit draws the range from right to left but keeps the left and right keys as they were. */
  readonly #onKeydown = (event: KeyboardEvent): void => {
    const { step } = this.#range;
    const by = logicalStep(event.key, true);
    if (by === 0 || step === 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!isRtl(this)) return;
    event.preventDefault();
    const next = this.#fit(this.value + by * step);
    if (next === this.value) return;
    this.value = next;
    this.#syncForm();
    emitChange(this);
  };

  /** A click springs to its place; while dragging the thumb has to stay under the finger. */
  readonly #onPointerdown = (event: PointerEvent): void => {
    if (event.button !== 0 || this.disabled) return;
    this.#endDrag();
    this.#drag = new AbortController();
    // On the window: the finger may leave the slider and be lifted anywhere.
    const { signal } = this.#drag;
    const start = this.value;
    addEventListener('pointermove', () => this.toggleAttribute('data-dragging', true), { signal });
    addEventListener('pointerup', this.#endDrag, { signal });
    addEventListener('pointercancel', () => this.#undo(start), { signal });
  };

  /** The finger was scrolling the page: the browser has already moved the thumb under it. */
  #undo(start: number): void {
    this.#endDrag();
    if (this.value === start) return;
    this.value = start;
    this.#syncForm();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  readonly #endDrag = (): void => {
    this.#drag?.abort();
    this.#drag = undefined;
    this.removeAttribute('data-dragging');
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const { min, max, step } = this.#range;
    const text = this.#text;
    const coarse = step > 0 && (max - min) / step <= 20;
    const spoken = this.unit || this.formatValue ? text : undefined;
    return html`<div class="head">
        <label part="label" for=${this.#id} data-testid=${testid('label')}
          ><slot name="label">${this.label}</slot></label
        >${
          this.showValue
            ? html`<span
                part="value"
                aria-hidden="true"
                aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}
                data-testid=${testid('value')}
                >${text}</span
              >`
            : nothing
        }
      </div>
      <div
        part="field"
        class=${`${this.#flat ? 'flat' : ''} ${coarse ? 'coarse' : ''}`}
        data-testid=${testid('field')}
      >
        <input
          part="input"
          type="range"
          id=${this.#id}
          data-testid=${testid('input')}
          min=${min}
          max=${max}
          step=${step || 'any'}
          .value=${live(String(this.value))}
          ?disabled=${this.disabled}
          aria-label=${ifDefined(this.ariaLabel || undefined)}
          aria-valuetext=${ifDefined(spoken)}
          aria-describedby="${this.#id}-d"
          @input=${this.#onInput}
          @change=${this.#onChange}
          @keydown=${this.#onKeydown}
          @pointerdown=${this.#onPointerdown}
        />
        <span part="track" data-testid=${testid('track')}
          ><span part="fill" class="moves" data-testid=${testid('fill')}></span
        ></span>
        <span class="rail moves"><span part="thumb" data-testid=${testid('thumb')}></span></span>
      </div>
      <div part="description" id="${this.#id}-d" data-testid=${testid('description')}>
        <slot name="description">${this.description}</slot>
      </div>`;
  }
}
