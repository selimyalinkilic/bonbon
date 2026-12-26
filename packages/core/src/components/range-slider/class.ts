import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';

import { BonbonElement } from '../../internal/base.js';
import { isRtl, logicalStep } from '../../internal/dir.js';
import { emitChange } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { formatMeasure } from '../../internal/intl.js';
import { fitStep, toNumber } from '../../internal/number.js';
import { stillOnResize } from '../../internal/still-on-resize.js';

import { strings } from './range-slider.strings.js';
import { styles } from './range-slider.styles.js';

type Pair = [low: number, high: number];

/**
 * A slider with two thumbs that picks a range of numbers, such as a lowest and a highest price.
 *
 * @tag bb-range-slider
 * @summary Form-associated slider with two thumbs for a lowest and a highest number.
 * @state idle
 * @testid-part base label value field low high track fill thumb-low thumb-high description
 * @motion thumbs and fill spring, lift(thumb), press(thumb)
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the slider (from FormControlMixin)
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot description - Helper text (replaces the `description` attribute)
 * @csspart base - The group of both thumbs
 * @csspart label - The label
 * @csspart value - Both values as text, with `show-value`
 * @csspart field - The box around the track and the thumbs
 * @csspart low - The native range input of the lowest number (transparent)
 * @csspart high - The native range input of the highest number (transparent)
 * @csspart track - The line the thumbs move on
 * @csspart fill - The part of the track between the thumbs
 * @csspart thumb - Both round thumbs
 * @csspart thumb-low - The thumb of the lowest number
 * @csspart thumb-high - The thumb of the highest number
 * @csspart description - The helper text
 * @cssprop --bb-range-slider-track-size - Thickness of the track
 * @cssprop --bb-range-slider-thumb-size - Diameter of the thumbs
 * @fires {Event} input - The user moved a thumb
 * @fires {Event} change - The user let a thumb go, or changed a value with a key
 */
export class BbRangeSlider extends FormControlMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override properties = {
    value: { type: String },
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

  /** Both numbers with a slash, such as `20/80`; the whole range at first. */
  declare value: string;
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
  /** Show both values next to the label. */
  declare showValue: boolean;
  /** Unit of the values as `Intl.NumberFormat` knows it, for example `kilometer` or `minute`. */
  declare unit: string;
  /** Slider size: sm, md or lg. */
  declare size: 'sm' | 'md' | 'lg';
  /** Writes a value as text, for what `unit` cannot do (prices, names of steps). */
  declare formatValue: ((value: number) => string) | undefined;

  #defaultValue: string | undefined;
  #drag: AbortController | undefined;
  /** A pointer is on the slider, or has just left it. */
  #touched = false;

  constructor() {
    super();
    stillOnResize(this);
    this.value = '';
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

  override onFormReset(): void {
    this.value = this.#defaultValue ?? '';
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = state;
  }

  get #range(): { min: number; max: number; step: number } {
    const min = toNumber(this.min, 0);
    const max = Math.max(min, toNumber(this.max, 100));
    const step = toNumber(this.step, 1);
    return { min, max, step: step < 0 ? 1 : step };
  }

  /** Both numbers on a step, the lower one first. */
  get #pair(): Pair {
    const { min, max, step } = this.#range;
    const [low = '', high = ''] = String(this.value ?? '').split('/');
    const a = fitStep(toNumber(low.trim(), min), min, max, step);
    const b = fitStep(toNumber(high.trim(), max), min, max, step);
    return a <= b ? [a, b] : [b, a];
  }

  /** The other thumb is a wall. */
  #set(which: 0 | 1, to: number): boolean {
    const { min, max, step } = this.#range;
    const pair = this.#pair;
    const fit = fitStep(to, min, max, step);
    pair[which] = which === 0 ? Math.min(fit, pair[1]) : Math.max(fit, pair[0]);
    const next = pair.join('/');
    if (next === this.value) return false;
    this.value = next;
    // Before the handlers of the page: they read the form, and the next render is too late.
    this.setFormValue(next, next);
    return true;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.setState('idle'); // the vocabulary has no value for a number
    this.value = this.#pair.join('/');
    if (changed.has('value') || !this.hasUpdated) this.setFormValue(this.value, this.value);
  }

  protected override firstUpdated(): void {
    // Two frames: the first one paints the thumbs in their place, and only then may they move.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => this.toggleAttribute('data-ready', true)),
    );
  }

  protected override updated(changed: PropertyValues<this>): void {
    const { min, max } = this.#range;
    const [low, high] = this.#pair.map((v) => (max > min ? (v - min) / (max - min) : 0));
    // Not a `style` attribute in the template: a strict Content Security Policy blocks those.
    const field = this.#field;
    field?.style.setProperty('--_low', String(low));
    field?.style.setProperty('--_high', String(high));
    if (changed.has('disabled') && this.disabled) this.#endDrag();
  }

  get #field(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="field"]');
  }

  #input(which: 0 | 1): HTMLInputElement | null {
    return this.renderRoot.querySelector<HTMLInputElement>(which ? '#high' : '#low');
  }

  #text(value: number): string {
    return this.formatValue?.(value) ?? formatMeasure(value, this.language, this.unit);
  }

  #say(event: Event): void {
    this.dispatchEvent(event);
  }

  /** The keyboard and assistive technology move the native inputs. */
  readonly #onInput = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    if (this.#touched) {
      // A finger also moves the small native input under it; the box has done that already.
      event.stopPropagation();
      this.requestUpdate();
      return;
    }
    this.#set(input.id === 'high' ? 1 : 0, Number(input.value));
  };

  readonly #onChange = (): void => {
    if (this.#touched) return;
    // The native `change` event does not cross the shadow boundary.
    this.#say(new Event('change', { bubbles: true, composed: true }));
  };

  /** WebKit draws the range from right to left but keeps the left and right keys as they were. */
  readonly #onKeydown = (event: KeyboardEvent): void => {
    const { step } = this.#range;
    const by = logicalStep(event.key, true);
    if (by === 0 || step === 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!isRtl(this)) return;
    event.preventDefault();
    const which = (event.target as HTMLElement).id === 'high' ? 1 : 0;
    if (this.#set(which, this.#pair[which] + by * step)) emitChange(this);
  };

  /** The value under the pointer. */
  #at(x: number): number {
    const { min, max } = this.#range;
    const field = this.#field;
    const thumb = this.renderRoot.querySelector<HTMLElement>('[part~="thumb"]');
    if (!field || !thumb) return min;
    const box = field.getBoundingClientRect();
    const size = thumb.offsetWidth;
    const from = isRtl(this) ? box.right - x : x - box.left;
    const ratio = (from - size / 2) / Math.max(1, box.width - size);
    return min + Math.min(1, Math.max(0, ratio)) * (max - min);
  }

  /**
   * Two native inputs on top of each other would hide one from the pointer, so the box takes it and
   * moves the thumb that is nearer.
   */
  readonly #onPointerdown = (event: PointerEvent): void => {
    if (event.button !== 0 || this.disabled) return;
    this.#endDrag();
    const start = this.value;
    const [low, high] = this.#pair;
    const at = this.#at(event.clientX);
    // Both in one place: the one that can go where the pointer is.
    const second =
      low === high ? at > high || (at === high && low === this.#range.min) : high - at < at - low;
    const thumb = second ? 1 : 0;
    const move = (x: number): void => {
      if (this.#set(thumb, this.#at(x)))
        this.#say(new Event('input', { bubbles: true, composed: true }));
    };
    this.#drag = new AbortController();
    this.#touched = true;
    const { signal } = this.#drag;
    // On the window: the finger may leave the slider and be lifted anywhere.
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerId !== event.pointerId) return;
        this.toggleAttribute('data-dragging', true);
        move(e.clientX);
      },
      { signal },
    );
    addEventListener(
      'pointerup',
      (e) => {
        if (e.pointerId !== event.pointerId) return;
        this.#endDrag();
        if (this.value !== start) this.#say(new Event('change', { bubbles: true, composed: true }));
      },
      { signal },
    );
    addEventListener(
      'pointercancel',
      () => {
        // The finger was scrolling the page.
        this.#endDrag();
        if (this.value === start) return;
        this.value = start;
        this.setFormValue(start, start);
        this.#say(new Event('input', { bubbles: true, composed: true }));
      },
      { signal },
    );
    this.toggleAttribute('data-pressed', true);
    this.setAttribute('data-thumb', thumb ? 'high' : 'low');
    move(event.clientX);
    // Not the text around it: a drag would select that.
    event.preventDefault();
    this.#input(thumb)?.focus({ preventScroll: true });
  };

  readonly #endDrag = (): void => {
    if (this.#drag) setTimeout(() => (this.#touched = Boolean(this.#drag)));
    this.#drag?.abort();
    this.#drag = undefined;
    this.removeAttribute('data-dragging');
    this.removeAttribute('data-pressed');
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const { min, max, step } = this.#range;
    const pair = this.#pair;
    const spoken = Boolean(this.unit || this.formatValue);
    const input = (which: 0 | 1) => {
      const id = which ? 'high' : 'low';
      return html`<input
        part=${id}
        type="range"
        id=${id}
        data-testid=${testid(id)}
        min=${which ? pair[0] : min}
        max=${which ? max : pair[1]}
        step=${step || 'any'}
        .value=${live(String(pair[which]))}
        ?disabled=${this.disabled}
        aria-label=${this.t(id)}
        aria-valuetext=${ifDefined(spoken ? this.#text(pair[which]) : undefined)}
        @input=${this.#onInput}
        @change=${this.#onChange}
        @keydown=${this.#onKeydown}
      />`;
    };
    return html`<div
      part="base"
      role="group"
      aria-labelledby="label"
      aria-describedby="description"
      aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}
      data-testid=${testid('base')}
    >
      <div class="head">
        <span part="label" id="label" data-testid=${testid('label')}
          ><slot name="label">${this.label}</slot></span
        >${
          this.showValue
            ? html`<span part="value" aria-hidden="true" data-testid=${testid('value')}
                >${this.#text(pair[0])} – ${this.#text(pair[1])}</span
              >`
            : nothing
        }
      </div>
      <div part="field" data-testid=${testid('field')} @pointerdown=${this.#onPointerdown}>
        <span part="track" data-testid=${testid('track')}
          ><span part="fill" data-testid=${testid('fill')}></span><span class="cover"></span
        ></span>
        <span class="rail low"
          >${input(0)}<span part="thumb thumb-low" data-testid=${testid('thumb-low')}></span
        ></span>
        <span class="rail high"
          >${input(1)}<span part="thumb thumb-high" data-testid=${testid('thumb-high')}></span
        ></span>
      </div>
      <div part="description" id="description" data-testid=${testid('description')}>
        <slot name="description">${this.description}</slot>
      </div>
    </div>`;
  }
}
