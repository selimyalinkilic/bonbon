import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';

import { emitChange } from '../../internal/events.js';
import { FieldPopover } from '../../internal/field-popover.js';
import { popoverStyles } from '../../internal/field-popover.styles.js';
import { BbInput } from '../input/class.js';

import { styles } from './color-picker.styles.js';
import { strings } from './color-picker.strings.js';
import { asHex, toHex, toHsv, type Hsv } from './color.js';

export type { Hsv };

type EyeDropperClass = new () => { open: () => Promise<{ sRGBHex: string }> };

/**
 * A color: type its code, choose it from an area or take a ready one.
 * Renk seçici: kodunu yaz, alandan seç ya da hazır renklerden al.
 *
 * @tag bb-color-picker
 * @summary Color input with a hex code, a color area, a hue slider, ready colors and the eyedropper of the browser.
 * @state valid | invalid
 * @testid-part field label control input description error start end clear open popover area hue swatches
 * @motion the box unfolds from the field, swatches grow under the pointer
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
 * @csspart open - The button with the chosen color
 * @csspart popover - The box with the tools
 * @csspart area - Saturation and brightness
 * @csspart hue - The hue slider
 * @csspart pick - The eyedropper button, where the browser has one
 * @csspart swatches - The ready colors
 * @csspart swatch - One ready color
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user committed the value
 * @fires {CustomEvent<undefined>} bb-clear - The user pressed the clear button
 * @fires {CustomEvent<undefined>} bb-open - The box opened
 * @fires {CustomEvent<undefined>} bb-close - The box closed
 */
export class BbColorPicker extends BbInput {
  static override styles = [...BbInput.styles, popoverStyles, styles];
  static override strings = strings;
  static override properties = {
    swatches: { type: String },
    _open: { state: true },
    _text: { state: true },
    _hsv: { state: true },
  };

  /** Ready colors as hex codes with spaces between; empty for none. */
  declare swatches: string;
  declare _open: boolean;
  /** What stands in the field while it is no color. */
  declare _text: string | undefined;
  /** Kept beside the value: black and gray have no hue, and the slider must not jump for them. */
  declare _hsv: Hsv;

  readonly #popover = new FieldPopover(this, 'popover');

  constructor() {
    super();
    this.swatches = '#cdb4ff #ffc8dd #ffd6a5 #fdffb6 #b5ead7 #bde0fe';
    this._open = false;
    this._text = undefined;
    this._hsv = { h: 260, s: 0.3, v: 1 };
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._open = false;
    this.#popover.disconnect();
  }

  protected override get kind(): BbInput['type'] {
    return 'text';
  }

  protected override get hints() {
    return { autocomplete: 'off' };
  }

  protected override get hint(): string {
    return this.placeholder || '#cdb4ff';
  }

  protected override get shown(): string {
    return this._text ?? this.value;
  }

  protected override get filled(): boolean {
    return Boolean(this._text) || this.value !== '';
  }

  protected override check(): string | undefined {
    return asHex(this.value) ? undefined : this.t('wrong');
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value')) {
      const hex = asHex(this.value);
      if (hex) {
        this.value = hex;
        this._text = undefined;
        if (toHex(this._hsv) !== hex) {
          const { h, s, v } = toHsv(hex);
          this._hsv = { h: s === 0 || v === 0 ? this._hsv.h : h, s: v === 0 ? this._hsv.s : s, v };
        }
      }
    }
    super.willUpdate(changed);
  }

  protected override read(input: HTMLInputElement): string {
    const text = input.value;
    // Three digits may become six: the short form counts when the field is left.
    const hex = text.replace(/[^\da-f]/gi, '').length > 3 ? asHex(text) : '';
    this._text = text;
    return hex;
  }

  protected override onChange(): void {
    if (this._text !== undefined) {
      const hex = asHex(this._text);
      this.value = hex;
      this._text = hex || !this._text.trim() ? undefined : this._text;
      this.syncForm();
    }
    super.onChange();
  }

  #part(name: string): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`);
  }

  protected override firstUpdated(): void {
    this.#popover.setup();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const { h, s, v } = this._hsv;
    const set = (el: HTMLElement | null, name: string, value: string) =>
      el?.style.setProperty(name, value);
    set(this.#part('open'), '--_color', asHex(this.value) || 'transparent');
    const area = this.#part('area');
    set(area, '--_hue', toHex({ h, s: 1, v: 1 }));
    set(area, '--_color', toHex(this._hsv));
    const hue = this.#part('hue')?.parentElement ?? null;
    set(hue, '--_hue', toHex({ h, s: 1, v: 1 }));
    set(hue, '--_x', String(h / 360));
    set(area, '--_x', `${s * 100}%`);
    set(area, '--_y', `${(1 - v) * 100}%`);
    for (const el of this.renderRoot.querySelectorAll<HTMLElement>('[part~="swatch"]'))
      set(el, '--_color', el.dataset['color']!);
    const turned = this.#popover.update(this._open, () =>
      this.#part('area')?.focus({ preventScroll: true }),
    );
    if (turned) void this.trackMotion();
  }

  #show(): void {
    if (!this.disabled && !this.readonly) this._open = true;
  }

  #hide(back: boolean): void {
    if (back) this.#part('open')?.focus();
    this._open = false;
  }

  /** While a slider moves only `input`; `change` comes when it is let go. */
  #set(hsv: Hsv, done: boolean): void {
    this._hsv = hsv;
    this._text = undefined;
    this.value = toHex(hsv);
    this.syncForm();
    if (done) emitChange(this);
    else this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  #take(hex: string): void {
    this._hsv = toHsv(hex);
    this.#set(this._hsv, true);
  }

  readonly #onAreaPointer = (event: PointerEvent): void => {
    const area = event.currentTarget as HTMLElement;
    if (event.type === 'pointerdown') {
      if (event.button !== 0) return;
      area.setPointerCapture(event.pointerId);
    } else if (!area.hasPointerCapture(event.pointerId)) return;
    const box = area.getBoundingClientRect();
    const part = (at: number, from: number, size: number) =>
      Math.min(1, Math.max(0, (at - from) / size));
    const s = part(event.clientX, box.left, box.width);
    const v = 1 - part(event.clientY, box.top, box.height);
    this.#set({ h: this._hsv.h, s, v }, event.type === 'pointerup');
  };

  readonly #onAreaKeydown = (event: KeyboardEvent): void => {
    const by = event.shiftKey ? 0.1 : 0.01;
    // The area itself is never mirrored, the arrows go where they point.
    const steps: Record<string, [number, number]> = {
      ArrowRight: [by, 0],
      ArrowLeft: [-by, 0],
      ArrowUp: [0, by],
      ArrowDown: [0, -by],
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const { h, s, v } = this._hsv;
    const near = (n: number) => Math.min(1, Math.max(0, Math.round(n * 100) / 100));
    this.#set({ h, s: near(s + step[0]), v: near(v + step[1]) }, true);
  };

  readonly #onHue = (event: Event): void => {
    event.stopPropagation();
    const h = Number((event.target as HTMLInputElement).value);
    this.#set({ ...this._hsv, h }, event.type === 'change');
  };

  readonly #pick = async (): Promise<void> => {
    const { EyeDropper } = window as { EyeDropper?: EyeDropperClass };
    if (!EyeDropper) return;
    try {
      const { sRGBHex } = await new EyeDropper().open();
      const hex = asHex(sRGBHex);
      if (hex) this.#take(hex);
    } catch {
      // The user pressed Escape.
    }
  };

  protected override onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' && (event.altKey || event.target === this.#part('open'))) {
      event.preventDefault();
      this.#show();
      return;
    }
    if (event.key === 'Enter' && event.target === this.#part('input') && this._text) {
      this.value = asHex(this._text);
      this.syncForm();
    }
    super.onKeydown(event);
  }

  #closing = false;

  protected override renderStart(): TemplateResult {
    return html`<button
        part="open"
        type="button"
        aria-haspopup="dialog"
        aria-expanded=${this._open ? 'true' : 'false'}
        aria-label=${this.t('open')}
        ?disabled=${this.disabled || this.readonly}
        data-testid=${this.testid('open')}
        @pointerdown=${() => (this.#closing = this._open)}
        @click=${() => {
          // The popover closed on the press already; the click must not open it again.
          if (!this.#closing) this.#show();
          this.#closing = false;
        }}
      >
        <span class="color"></span>
      </button>
      ${super.renderStart()}`;
  }

  #renderTools(): TemplateResult {
    const { h, s, v } = this._hsv;
    const percent = (n: number) => String(Math.round(n * 100));
    const ready = this.swatches.split(/\s+/).map(asHex).filter(Boolean);
    return html`<div class="tools">
      <div
        part="area"
        role="slider"
        tabindex="0"
        aria-label=${this.t('area')}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${percent(s)}
        aria-valuetext=${this.t('areaValue').replace('{s}', percent(s)).replace('{v}', percent(v))}
        data-testid=${this.testid('area')}
        @pointerdown=${this.#onAreaPointer}
        @pointermove=${this.#onAreaPointer}
        @pointerup=${this.#onAreaPointer}
        @keydown=${this.#onAreaKeydown}
      >
        <span class="thumb"></span>
      </div>
      <div class="row">
        <span class="hue"
          ><input
            part="hue"
            type="range"
            min="0"
            max="360"
            aria-label=${this.t('hue')}
            data-testid=${this.testid('hue')}
            .value=${String(Math.round(h))}
            @input=${this.#onHue}
            @change=${this.#onHue} /><span class="thumb"></span
        ></span>
        ${
          'EyeDropper' in window
            ? html`<button
                part="pick"
                type="button"
                aria-label=${this.t('pick')}
                @click=${this.#pick}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M13 7l4 4M4 20l1-4 9-9 3 3-9 9zM15 6l2-2a2 2 0 013 3l-2 2"></path>
                </svg>
              </button>`
            : nothing
        }
      </div>
      ${
        ready.length > 0
          ? html`<div
              part="swatches"
              role="group"
              aria-label=${this.t('swatches')}
              data-testid=${this.testid('swatches')}
            >
              ${ready.map(
                (hex) =>
                  html`<button
                    part="swatch"
                    type="button"
                    aria-label=${hex}
                    aria-pressed=${hex === this.value ? 'true' : 'false'}
                    data-color=${hex}
                    @click=${() => this.#take(hex)}
                  >
                    <span class="color"></span>
                  </button>`,
              )}
            </div>`
          : nothing
      }
    </div>`;
  }

  protected override renderBelow(): TemplateResult {
    return html`<div
      part="popover"
      popover="auto"
      role="dialog"
      aria-label=${this.t('dialog')}
      data-testid=${this.testid('popover')}
      @toggle=${(event: ToggleEvent) => {
        // A click beside it closes the popover natively.
        if (event.newState === 'closed' && this._open) this.#hide(false);
      }}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        this.#hide(true);
      }}
    >
      ${this._open ? this.#renderTools() : nothing}
    </div>`;
  }
}
