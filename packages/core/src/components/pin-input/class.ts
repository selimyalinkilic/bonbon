import { html, type PropertyValues, type TemplateResult } from 'lit';

import { emit } from '../../internal/events.js';
import { BbInput } from '../input/class.js';

import { strings } from './pin-input.strings.js';
import { styles } from './pin-input.styles.js';

/** Keys that would put the caret between two boxes, where typing is confusing. */
const CARET = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home']);

/**
 * Boxes for a short code: from an SMS, an app, or the PIN of a card.
 *
 * @tag bb-pin-input
 * @summary One-time code or PIN input drawn as boxes; pasting and codes from SMS fill all of them.
 * @state valid | invalid
 * @testid-part label control input description error
 * @motion characters pop into their boxes, the active box lifts, error shake
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the field (from FormControlMixin)
 * @attr {boolean} required - The field must not be empty (from FormControlMixin)
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot description - Helper text (replaces the `description` attribute)
 * @slot error - Rich error content, shown in the error live region (the `error` attribute marks the field invalid)
 * @csspart label - The label
 * @csspart control - The row of boxes
 * @csspart input - The native input, which lies over the boxes
 * @csspart description - The helper text
 * @csspart error - The live region with the error message
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user committed the value
 * @fires {CustomEvent<{ value: string }>} bb-complete - The user filled the last box
 */
export class BbPinInput extends BbInput {
  static override styles = [...BbInput.styles, styles];
  static override strings = strings;
  static override properties = {
    length: { type: Number, reflect: true },
    letters: { type: Boolean, reflect: true },
    masked: { type: Boolean, reflect: true },
  };

  /** Number of boxes. */
  declare length: number;
  /** Takes letters as well as digits. */
  declare letters: boolean;
  /** Draws dots instead of the characters. */
  declare masked: boolean;

  #typed = false;

  constructor() {
    super();
    this.length = 6;
    this.letters = false;
    this.masked = false;
  }

  get #size(): number {
    return Math.min(12, Math.max(1, Math.floor(this.length) || 6));
  }

  protected override get kind(): BbInput['type'] {
    return 'text';
  }

  protected override get hints() {
    return {
      autocomplete: this.masked ? 'off' : 'one-time-code',
      inputmode: this.letters ? 'text' : 'numeric',
    };
  }

  protected override read(input: HTMLInputElement): string {
    const text = this.letters ? input.value.toUpperCase() : input.value;
    const value = text.replace(this.letters ? /[^A-Z\d]/g : /\D/g, '').slice(0, this.#size);
    if (input.value !== value) input.value = value;
    this.#typed = true;
    return value;
  }

  protected override check(): string | undefined {
    return this.value.length < this.#size ? this.t('incomplete') : undefined;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (!changed.has('value') || !this.#typed) return;
    this.#typed = false;
    if (this.value.length !== this.#size) return;
    // Lit draws between two listeners of the same `input` event. Whoever keeps the value outside
    // (v-model) hears of the last character first and of the whole code after it.
    const { value } = this;
    setTimeout(() => emit(this, 'bb-complete', { value }));
  }

  protected override onKeydown(event: KeyboardEvent): void {
    if (CARET.has(event.key) && !event.shiftKey) event.preventDefault();
    super.onKeydown(event);
  }

  readonly #toEnd = (event: Event): void => {
    const input = event.currentTarget as HTMLElement;
    const native = input.querySelector('input')!;
    native.setSelectionRange(native.value.length, native.value.length);
  };

  protected override renderField(): TemplateResult {
    const chars = [...this.value].slice(0, this.#size);
    const active = Math.min(chars.length, this.#size - 1);
    return html`<div
      part="control"
      data-testid=${this.testid('control')}
      @click=${this.#toEnd}
      @keydown=${(event: KeyboardEvent) => this.onKeydown(event)}
    >
      ${this.renderInput()}
      ${Array.from({ length: this.#size }, (_, i) => {
        const char = chars[i];
        return html`<span
          class="box"
          aria-hidden="true"
          ?data-filled=${char !== undefined}
          ?data-active=${i === active}
          >${
            char === undefined
              ? i === active
                ? html`<i class="caret"></i>`
                : null
              : this.masked
                ? html`<i class="dot"></i>`
                : html`<b>${char}</b>`
          }</span
        >`;
      })}
    </div>`;
  }
}
