import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitChange } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';

import { nameSize, read, toPath, write, type Ink, type Point } from './ink.js';
import { strings } from './signature.strings.js';
import { styles } from './signature.styles.js';

const EMPTY: Ink = { width: 448, height: 160, strokes: [], name: '' };

/**
 * A box to sign in with a finger, a pen or the mouse, or by typing the name.
 *
 * @tag bb-signature
 * @summary Signature pad as a form control; its value is an SVG picture, and a typed name counts too.
 * @state idle | active | complete | invalid
 * @testid-part label pad undo clear name error
 * @motion none; the ink follows the pointer
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Turns it off (from FormControlMixin)
 * @attr {boolean} required - It has to be signed (from FormControlMixin)
 * @csspart label - The label
 * @csspart pad - The box
 * @csspart undo - Button that takes the last stroke back
 * @csspart clear - Button that empties the box
 * @csspart name - The field for the typed name
 * @csspart error - The live region with the error message
 * @cssprop --bb-signature-size - Height of the box
 * @cssprop --bb-signature-max-inline-size - Widest it gets
 * @fires {Event} input - A stroke, a letter or a button changed it
 * @fires {Event} change - A stroke, a letter or a button changed it
 */
export class BbSignature extends FormControlMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override properties = {
    value: { type: String },
    label: { type: String },
    noTyping: { type: Boolean, attribute: 'no-typing', reflect: true },
    _line: { state: true },
    _touched: { state: true },
  };

  /** The signature as the address of an SVG picture, ready for `<img src>`; empty without one. */
  declare value: string;
  /** Visible label. */
  declare label: string;
  /** Leaves the field for the name out; then nobody can sign without a pointer. */
  declare noTyping: boolean;
  /** The stroke that is being drawn. */
  declare _line: string;
  declare _touched: boolean;

  #ink: Ink = EMPTY;
  #points: Point[] = [];
  #default: string | undefined;

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.noTyping = false;
    this._line = '';
    this._touched = false;
    if (isServer) return;
    this.addEventListener('invalid', (event) => {
      event.preventDefault();
      this._touched = true;
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#default ??= this.value;
  }

  override onFormReset(): void {
    this.value = this.#default ?? '';
    this._touched = false;
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = state;
  }

  /** Empty the box. */
  clear(): void {
    this.value = '';
  }

  /** The signature as a PNG with a clear background, or `null` without one. */
  async toBlob(scale = 2): Promise<Blob | null> {
    if (!this.value) return null;
    const image = new Image();
    image.src = this.value;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(this.#ink.width * scale);
    canvas.height = Math.round(this.#ink.height * scale);
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return new Promise((done) => canvas.toBlob(done, 'image/png'));
  }

  #sync(): void {
    const missing = this.required && !this.value;
    const message = this.t(this.noTyping ? 'draw' : 'required');
    this.setFormValue(this.value || null, this.value);
    this.setValidity(
      missing ? { valueMissing: true } : {},
      missing ? message : undefined,
      this.renderRoot?.querySelector<HTMLElement>('input, button') ?? undefined,
    );
    const invalid = missing && this._touched;
    this.setCustomState('invalid', invalid);
    this.setState(this._line ? 'active' : invalid ? 'invalid' : this.value ? 'complete' : 'idle');
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value')) this.#ink = (this.value && read(this.value)) || EMPTY;
    this.#sync();
  }

  protected override updated(changed: PropertyValues<this>): void {
    // The message of the browser needs something to stand at, which the first render brings.
    if (changed.has('required')) this.#sync();
  }

  #change(ink: Ink): void {
    this.value = write(ink);
    this._touched = true;
    this.#sync();
    emitChange(this);
  }

  /** Where the pointer is in the drawing, which may have been made in a box of another size. */
  #at(event: PointerEvent): Point {
    const drawing = this.renderRoot.querySelector('svg')!;
    const to = drawing.getScreenCTM()?.inverse();
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(to);
    return [x, y];
  }

  readonly #onDown = (event: PointerEvent): void => {
    if (this.disabled || !event.isPrimary || event.button !== 0) return;
    // No selected text and no drag instead of a stroke.
    event.preventDefault();
    const pad = event.currentTarget as HTMLElement;
    pad.setPointerCapture(event.pointerId);
    if (this.#ink.strokes.length === 0) {
      this.#ink = { ...EMPTY, width: pad.clientWidth, height: pad.clientHeight };
      this.renderRoot
        .querySelector('svg')!
        .setAttribute('viewBox', `0 0 ${pad.clientWidth} ${pad.clientHeight}`);
    }
    this.#points = [this.#at(event)];
    this._line = toPath(this.#points);
  };

  readonly #onMove = (event: PointerEvent): void => {
    if (!this._line || !event.isPrimary) return;
    // A fast hand makes more points than there are frames.
    const all = event.getCoalescedEvents?.() ?? [];
    this.#points.push(...(all.length > 0 ? all : [event]).map((one) => this.#at(one)));
    this._line = toPath(this.#points);
  };

  readonly #onUp = (event: PointerEvent): void => {
    if (!this._line || !event.isPrimary) return;
    const stroke = this._line;
    this._line = '';
    this.#change({ ...this.#ink, strokes: [...this.#ink.strokes, stroke] });
  };

  /** The system took the pointer away, for example for a gesture. */
  readonly #onCancel = (): void => {
    this._line = '';
    this.requestUpdate('value', undefined);
  };

  readonly #onType = (event: Event): void => {
    event.stopPropagation();
    const name = (event.target as HTMLInputElement).value;
    this.#change({ ...this.#ink, strokes: [], name: name.trim() ? name : '' });
  };

  readonly #undo = (): void => {
    if (this.disabled || !this.value) return;
    const { strokes } = this.#ink;
    this.#change({ ...this.#ink, strokes: strokes.slice(0, -1), name: '' });
  };

  readonly #clear = (): void => {
    if (!this.disabled && this.value) this.#change(EMPTY);
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const ink = this.#ink;
    const { width, height, strokes, name } = ink;
    const drawing = !!this._line;
    const label = this.label || this.t('label');
    const said = name
      ? this.t('typed').replace('{name}', () => name)
      : this.t(strokes.length > 0 ? 'drawn' : 'empty');
    const invalid = this.required && !this.value && this._touched && !drawing;
    const none = this.disabled || !this.value ? 'true' : 'false';
    return html`<div role="group" aria-label=${label} aria-describedby="error">
      <span part="label" aria-hidden="true" data-testid=${testid('label')}>${this.label}</span>
      <div
        part="pad"
        role="img"
        aria-label="${label}: ${said}"
        data-testid=${testid('pad')}
        @pointerdown=${this.#onDown}
        @pointermove=${this.#onMove}
        @pointerup=${this.#onUp}
        @pointercancel=${this.#onCancel}
      >
        <div class="hint" ?data-off=${drawing || !!this.value}><span>${this.t('hint')}</span></div>
        <svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
          ${name && !drawing ? svg`<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size=${nameSize(ink)}>${name}</text>` : nothing}
          ${strokes.map((d) => svg`<path d=${d}></path>`)}
          ${drawing ? svg`<path d=${this._line}></path>` : nothing}
        </svg>
      </div>
      <div class="row">
        ${
          this.noTyping
            ? nothing
            : html`<label class="typing"
                >${this.t('type')}<input
                  part="name"
                  type="text"
                  autocomplete="name"
                  .value=${name}
                  ?disabled=${this.disabled}
                  aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
                  data-testid=${testid('name')}
                  @input=${this.#onType}
                  @change=${(event: Event) => event.stopPropagation()}
              /></label>`
        }
        <div class="buttons">
          <button
            part="undo"
            type="button"
            aria-disabled=${none}
            data-testid=${testid('undo')}
            @click=${this.#undo}
          >
            ${this.t('undo')}</button
          ><button
            part="clear"
            type="button"
            aria-disabled=${none}
            data-testid=${testid('clear')}
            @click=${this.#clear}
          >
            ${this.t('clear')}
          </button>
        </div>
      </div>
      <span class="sr" role="status"
        >${!this.served && this._touched && !name ? said : nothing}</span
      >
      <div part="error" id="error" aria-live="polite" data-testid=${testid('error')}>
        ${invalid ? this.t(this.noTyping ? 'draw' : 'required') : ''}
      </div>
    </div>`;
  }
}
