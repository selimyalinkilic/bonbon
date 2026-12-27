import 'bonbon-ui/button';
import { BonbonElement, emit, HostLabelMixin, toNumber } from 'bonbon-ui/internal';
import 'bonbon-ui/slider';
import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';

import {
  flipBox,
  inside,
  parseAspect,
  reshape,
  resize,
  start,
  turnBox,
  turned,
  whole,
  zoomOf,
  zoomTo,
  type Box,
  type Handle,
  type Size,
  type Turn,
} from './box.js';
import type { Crop, CropOptions } from './crop.js';
import { strings } from './cropper.strings.js';
import { styles } from './cropper.styles.js';

export type { Box, Crop, CropOptions, Size };

interface Point {
  x: number;
  y: number;
}

const ICONS = {
  rotate: 'M20 5v5h-5M19.5 10A8 8 0 1 0 20 14',
  flip: 'M12 3v18M8.5 7L3 17h5.5zM15.5 7L21 17h-5.5z',
};
const CORNERS: readonly Handle[] = ['nw', 'ne', 'sw', 'se'];
const EDGES: readonly Handle[] = ['n', 'e', 's', 'w'];
/** Room between the picture and the edge of the stage. */
const MARGIN = 18;
/** A pointer that travels less than this only clicked. */
const CLICK = 4;

/**
 * Cuts out a part of a picture.
 *
 * @tag bb-cropper
 * @summary Cuts out a part of the picture inside it, with a frame to drag, zoom, turning and flipping; `toBlob()` gives the result as a file.
 * @state loading | idle | active | invalid
 * @testid-part stage picture frame tools zoom rotate flip reset error
 * @motion the frame follows the finger, handles grow under the pointer
 * @since 0.1.0
 * @slot - An `img` element with the picture
 * @csspart stage - The area with the picture
 * @csspart picture - The picture
 * @csspart frame - What is cut out
 * @csspart tools - The row below
 * @csspart zoom - The slider
 * @csspart rotate - The button for a quarter turn
 * @csspart flip - The button that mirrors
 * @csspart reset - The button that starts again
 * @csspart error - The text for a picture that does not load
 * @cssprop --bb-cropper-size - Height of the area with the picture
 * @fires {CustomEvent<{ x: number; y: number; width: number; height: number; turn: number; flip: boolean }>} bb-crop - The user chose another part; comes when they let go
 */
export class BbCropper extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    aspect: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    fixed: { type: Boolean, reflect: true },
    maxZoom: { type: Number, attribute: 'max-zoom' },
    label: { type: String },
    noZoom: { type: Boolean, reflect: true, attribute: 'no-zoom' },
    noRotate: { type: Boolean, reflect: true, attribute: 'no-rotate' },
    noFlip: { type: Boolean, reflect: true, attribute: 'no-flip' },
    noReset: { type: Boolean, reflect: true, attribute: 'no-reset' },
    crop: { attribute: false },
    _src: { state: true },
    _failed: { state: true },
    _box: { state: true },
    _stage: { state: true },
    _dragging: { state: true },
  };

  /** Shape of what is cut out, such as `1`, `16/9` or `4:3`; any shape when empty. */
  declare aspect: string;
  /** `round` shows a circle, for a profile picture; the file stays a rectangle. */
  declare shape: 'rectangle' | 'round';
  /** The frame stands still and the picture moves under it. Without `aspect` it is a square. */
  declare fixed: boolean;
  /** How far one can zoom in. */
  declare maxZoom: number;
  /** Accessible name. */
  declare label: string;
  /** No slider for the zoom. */
  declare noZoom: boolean;
  /** No button that turns. */
  declare noRotate: boolean;
  /** No button that mirrors. */
  declare noFlip: boolean;
  /** No button that starts again. */
  declare noReset: boolean;
  declare _src: string;
  declare _failed: boolean;
  declare _box: Box | undefined;
  declare _stage: Size;
  declare _dragging: boolean;

  /** Size of the picture in the file. */
  #natural: Size | undefined;
  #turn: Turn = 0;
  #flip = false;
  /** A crop that was set before the picture was there. */
  #wanted: Partial<Crop> | undefined;
  readonly #pointers = new Map<number, Point>();
  #grab:
    { handle: Handle | ''; from: Point; box: Box; moved: boolean; inFrame: boolean } | undefined;
  #pinch: { gap: number; zoom: number } | undefined;
  #sizes: ResizeObserver | undefined;
  #image: HTMLImageElement | undefined;
  #url = '';

  constructor() {
    super();
    this.aspect = '';
    this.shape = 'rectangle';
    this.fixed = false;
    this.maxZoom = 5;
    this.label = '';
    this.noZoom = false;
    this.noRotate = false;
    this.noFlip = false;
    this.noReset = false;
    this._src = '';
    this._failed = false;
    this._box = undefined;
    this._stage = { width: 0, height: 0 };
    this._dragging = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.#observe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#sizes?.disconnect();
    this.#pointers.clear();
    this.#grab = undefined;
    this.#pinch = undefined;
    this._dragging = false;
  }

  /** The part that is cut out, or `undefined` before the picture is there. */
  get crop(): Crop | undefined {
    if (!this._box) return undefined;
    return { ...whole(this._box, this.#size), turn: this.#turn, flip: this.#flip };
  }
  set crop(crop: Partial<Crop> | undefined) {
    this.#wanted = crop;
    if (this.#natural) this.#begin();
  }

  /** Show another picture, for example a file that somebody chose. */
  load(file: Blob): void {
    let image = this.querySelector('img');
    if (!image) {
      image = document.createElement('img');
      image.alt = '';
      this.append(image);
    }
    const old = this.#url;
    this.#url = URL.createObjectURL(file);
    // They would win over the file.
    image.removeAttribute('srcset');
    image.src = this.#url;
    this.#adopt();
    if (old) URL.revokeObjectURL(old);
  }

  /** Back to the start. */
  reset(): void {
    this.#wanted = undefined;
    if (this.#natural) this.#begin();
  }

  /** The part that is cut out, drawn on a canvas; `null` before the picture is there. */
  toCanvas(options: CropOptions = {}): HTMLCanvasElement | null {
    const image = this.renderRoot.querySelector<HTMLImageElement>('[part~="picture"]');
    const { crop } = this;
    const natural = this.#natural;
    if (!crop || !image || !natural) return null;
    const by = options.width ? options.width / crop.width : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(crop.width * by));
    canvas.height = Math.max(1, Math.round(crop.height * by));
    const to = canvas.getContext('2d')!;
    if (options.type === 'image/jpeg') {
      // It has no clear parts, and they would turn black.
      to.fillStyle = 'white';
      to.fillRect(0, 0, canvas.width, canvas.height);
    }
    const { width, height } = this.#size;
    to.imageSmoothingQuality = 'high';
    to.scale(by, by);
    to.translate(width / 2 - crop.x, height / 2 - crop.y);
    if (crop.flip) to.scale(-1, 1);
    to.rotate((crop.turn * Math.PI) / 180);
    const { width: w, height: h } = natural;
    to.drawImage(image, -w / 2, -h / 2, w, h);
    return canvas;
  }

  /** The part that is cut out, as a file; `null` before the picture is there. */
  async toBlob(options: CropOptions = {}): Promise<Blob | null> {
    const canvas = this.toCanvas(options);
    if (!canvas) return null;
    return new Promise((done) =>
      canvas.toBlob(done, options.type ?? 'image/png', options.quality ?? 0.92),
    );
  }

  /** Size of the picture as it is turned now. */
  get #size(): Size {
    return turned(this.#natural ?? { width: 1, height: 1 }, this.#turn);
  }

  get #ratio(): number {
    return parseAspect(this.aspect) || (this.fixed || this.shape === 'round' ? 1 : 0);
  }

  get #max(): number {
    return Math.max(1, toNumber(this.maxZoom, 5));
  }

  /** Where the turned picture is on the stage: pixels of the screen for one of it, and its corner. */
  get #view(): Point & { by: number } {
    const { width, height } = this._stage;
    const box = this._box ?? { x: 0, y: 0, ...this.#size };
    const shown = this.fixed ? box : this.#size;
    const by = Math.max(
      0.0001,
      Math.min((width - 2 * MARGIN) / shown.width, (height - 2 * MARGIN) / shown.height),
    );
    const from = this.fixed ? box : { x: 0, y: 0 };
    return {
      by,
      x: (width - shown.width * by) / 2 - from.x * by,
      y: (height - shown.height * by) / 2 - from.y * by,
    };
  }

  #begin(): void {
    const { x, y, width, height, turn = 0, flip = false } = this.#wanted ?? {};
    this.#wanted = undefined;
    this.#turn = ((((Math.round(turn / 90) * 90) % 360) + 360) % 360) as Turn;
    this.#flip = flip;
    const size = this.#size;
    const first = start(size, this.#ratio);
    if (!width || !height) {
      this._box = first;
      return;
    }
    const next = {
      x: x ?? 0,
      y: y ?? 0,
      width: Math.min(width, size.width),
      height: Math.min(height, size.height),
    };
    this._box = this.#ratio ? reshape(next, this.#ratio, size) : inside(next, size);
  }

  readonly #adopt = (): void => {
    if (isServer) return;
    const image = this.querySelector('img') ?? undefined;
    if (image !== this.#image) {
      this.#image?.removeEventListener('load', this.#adopt);
      this.#image?.removeEventListener('error', this.#fail);
      this.#image = image;
      image?.addEventListener('load', this.#adopt);
      image?.addEventListener('error', this.#fail);
    }
    const src = image?.currentSrc || image?.src || '';
    // Until its own `load` a picture with a new address still tells the old one.
    if (image && !image.complete && image.src !== this.#url) return;
    const next = image?.src === this.#url && this.#url ? this.#url : src;
    if (next === this._src) return;
    this._src = next;
    this._failed = false;
    this._box = undefined;
    this.#natural = undefined;
  };

  readonly #fail = (): void => {
    this._failed = true;
    this._box = undefined;
    this.#natural = undefined;
  };

  readonly #loaded = (event: Event): void => {
    const { naturalWidth: width, naturalHeight: height } = event.target as HTMLImageElement;
    if (!width || !height) {
      this.#fail();
      return;
    }
    this.#natural = { width, height };
    this.#begin();
  };

  #observe(): void {
    const stage = this.renderRoot.querySelector<HTMLElement>('[part~="stage"]');
    if (!stage) return;
    this.#sizes ??= new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect;
      if (width !== this._stage.width || height !== this._stage.height)
        this._stage = { width, height };
    });
    this.#sizes.observe(stage);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    // The first shape is that of the start.
    if (
      this._box &&
      ['aspect', 'shape', 'fixed'].some((key) => (changed as Map<string, unknown>).has(key))
    )
      this._box = reshape(this._box, this.#ratio, this.#size);
    this.setState(
      this._failed ? 'invalid' : this._dragging ? 'active' : this._box ? 'idle' : 'loading',
    );
  }

  protected override firstUpdated(): void {
    if (isServer) return;
    this.#observe();
    // In server markup the slot is filled before anyone hears of it.
    this.#adopt();
  }

  #done(): void {
    const { crop } = this;
    if (crop) emit(this, 'bb-crop', crop);
  }

  /** The place of a pointer on the stage. */
  #at(event: MouseEvent): Point {
    const stage = this.renderRoot.querySelector<HTMLElement>('[part~="stage"]')!;
    const { left, top } = stage.getBoundingClientRect();
    return { x: event.clientX - left - stage.clientLeft, y: event.clientY - top - stage.clientTop };
  }

  #zoom(to: number): void {
    if (this._box) this._box = zoomTo(this._box, to, this.#size, this.#max);
  }

  get #gap(): number {
    const [a, b] = [...this.#pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  readonly #onDown = (event: PointerEvent): void => {
    if (!this._box || event.button !== 0) return;
    // No selected text, and the picture is not dragged out of the page.
    event.preventDefault();
    const stage = event.currentTarget as HTMLElement;
    stage.setPointerCapture(event.pointerId);
    this.#pointers.set(event.pointerId, this.#at(event));
    this._dragging = true;
    if (this.#pointers.size === 2) {
      this.#grab = undefined;
      this.#pinch = { gap: this.#gap, zoom: zoomOf(this._box, this.#size) };
      return;
    }
    const target = event.target as HTMLElement;
    this.#grab = {
      handle: (target.dataset['to'] ?? '') as Handle | '',
      from: this.#at(event),
      box: this._box,
      moved: false,
      inFrame: !!target.closest('[part~="frame"]'),
    };
  };

  readonly #onMove = (event: PointerEvent): void => {
    if (!this.#pointers.has(event.pointerId) || !this._box) return;
    const at = this.#at(event);
    this.#pointers.set(event.pointerId, at);
    if (this.#pinch) {
      // Two fingers take hold of the picture in one case and of the frame in the other.
      const by = this.#gap / Math.max(1, this.#pinch.gap);
      if (by > 0) this.#zoom(this.fixed ? this.#pinch.zoom * by : this.#pinch.zoom / by);
      return;
    }
    const grab = this.#grab;
    if (!grab) return;
    const { by } = this.#view;
    const x = at.x - grab.from.x;
    const y = at.y - grab.from.y;
    if (!grab.moved && Math.hypot(x, y) < CLICK) return;
    grab.moved = true;
    const size = this.#size;
    if (grab.handle)
      this._box = resize(grab.box, grab.handle, x / by, y / by, size, this.#ratio, this.#max);
    else if (this.fixed)
      this._box = inside({ ...grab.box, x: grab.box.x - x / by, y: grab.box.y - y / by }, size);
    else if (grab.inFrame)
      this._box = inside({ ...grab.box, x: grab.box.x + x / by, y: grab.box.y + y / by }, size);
  };

  readonly #onUp = (event: PointerEvent): void => {
    if (!this.#pointers.delete(event.pointerId)) return;
    const grab = this.#grab;
    const pinched = !!this.#pinch;
    if (this.#pointers.size > 0) return;
    this.#grab = undefined;
    this.#pinch = undefined;
    this._dragging = false;
    if (!this._box) return;
    // A click brings the frame there, for who cannot drag.
    if (event.type === 'pointerup' && grab && !grab.moved && !grab.handle && !grab.inFrame) {
      const { by, x, y } = this.#view;
      const box = this._box;
      this._box = inside(
        {
          ...box,
          x: (grab.from.x - x) / by - box.width / 2,
          y: (grab.from.y - y) / by - box.height / 2,
        },
        this.#size,
      );
      this.#done();
    } else if (pinched || grab?.moved) this.#done();
  };

  /** Two fingers on a touchpad arrive as a wheel with Ctrl; a plain wheel scrolls the page. */
  readonly #onWheel = (event: WheelEvent): void => {
    if (!event.ctrlKey || !this._box) return;
    event.preventDefault();
    this.#zoom(zoomOf(this._box, this.#size) * Math.exp(-event.deltaY / 100));
    this.#done();
  };

  /** Arrows move in all four directions, whichever of the two sliders has the focus. */
  readonly #onKey = (event: KeyboardEvent): void => {
    const box = this._box;
    const [dx, dy] =
      { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key] ??
      [];
    if (!box || dx === undefined || dy === undefined) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const input = event.target as HTMLInputElement;
    const sizing = input.name === 'width' || input.name === 'height';
    const size = this.#size;
    const far = event.shiftKey ? 0.1 : 0.01;
    const x = dx * size.width * far;
    const y = dy * size.height * far;
    this._box = sizing
      ? resize(box, 'se', x, y, size, 0, this.#max)
      : inside({ ...box, x: box.x + x, y: box.y + y }, size);
    // Screen readers say the new value of the slider that has the focus.
    const name = sizing ? (dx ? 'width' : 'height') : dx ? 'x' : 'y';
    this.renderRoot.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.focus();
    this.#done();
  };

  /** Home, End and the gestures of screen readers. */
  readonly #onRange = (event: Event): void => {
    event.stopPropagation();
    const box = this._box;
    if (!box) return;
    const { name, valueAsNumber } = event.target as HTMLInputElement;
    const part = valueAsNumber / 100;
    const size = this.#size;
    if (name === 'x') this._box = { ...box, x: (size.width - box.width) * part };
    else if (name === 'y') this._box = { ...box, y: (size.height - box.height) * part };
    else {
      const dx = name === 'width' ? size.width * part - box.width : 0;
      const dy = name === 'height' ? size.height * part - box.height : 0;
      this._box = resize(box, 'se', dx, dy, size, 0, this.#max);
    }
    this.#done();
  };

  readonly #rotate = (): void => {
    if (!this._box) return;
    const box = turnBox(this._box, this.#size);
    // Mirrored, the picture itself has to turn the other way to go right on the screen.
    this.#turn = ((this.#turn + (this.#flip ? 270 : 90)) % 360) as Turn;
    this._box = this.#ratio ? reshape(box, this.#ratio, this.#size) : box;
    this.#done();
  };

  readonly #mirror = (): void => {
    if (!this._box) return;
    this.#flip = !this.#flip;
    this._box = flipBox(this._box, this.#size);
    this.#done();
  };

  readonly #restart = (): void => {
    this.reset();
    this.#done();
  };

  #range(name: 'x' | 'y' | 'width' | 'height', value: number, first: boolean) {
    const percent = Math.round(value * 100);
    return html`<input
      type="range"
      name=${name}
      min="0"
      max="100"
      tabindex=${first ? '0' : '-1'}
      aria-label=${this.t(name)}
      aria-valuetext="${percent}%"
      .value=${String(percent)}
      @keydown=${this.#onKey}
      @input=${this.#onRange}
      @change=${(event: Event) => event.stopPropagation()}
    />`;
  }

  #button(part: 'rotate' | 'flip', act: () => void) {
    return html`<bb-button
      part=${part}
      variant="ghost"
      size="sm"
      aria-label=${this.t(part)}
      title=${this.t(part)}
      data-testid=${ifDefined(this.testIdFor(part))}
      @click=${act}
      ><svg viewBox="0 0 24 24" aria-hidden="true">
        ${svg`<path d=${ICONS[part]}></path>`}
      </svg></bb-button
    >`;
  }

  #frame(box: Box) {
    const { by, x, y } = this.#view;
    const size = this.#size;
    const free = !this.#ratio;
    const handles = this.fixed ? [] : free ? [...CORNERS, ...EDGES] : CORNERS;
    const place = (handle: Handle) =>
      styleMap({
        inset: `${handle.includes('n') ? 0 : handle.includes('s') ? 100 : 50}% auto auto ${
          handle.includes('w') ? 0 : handle.includes('e') ? 100 : 50
        }%`,
      });
    const share = (at: number, room: number) => (room > 0.5 ? at / room : 0.5);
    return html`<div
      part="frame"
      style=${styleMap({
        width: `${box.width * by}px`,
        height: `${box.height * by}px`,
        transform: `translate(${x + box.x * by}px, ${y + box.y * by}px)`,
      })}
      data-testid=${ifDefined(this.testIdFor('frame'))}
    >
      <div class="thirds"></div>
      ${this.#range('x', share(box.x, size.width - box.width), true)}
      ${this.#range('y', share(box.y, size.height - box.height), false)}
      ${
        free
          ? html`${this.#range('width', box.width / size.width, true)}
            ${this.#range('height', box.height / size.height, false)}`
          : nothing
      }
      ${handles.map(
        (handle) => html`<span class="handle" data-to=${handle} style=${place(handle)}></span>`,
      )}
    </div>`;
  }

  #picture() {
    const image = this.#image;
    const natural = this.#natural ?? { width: 0, height: 0 };
    const { by, x, y } = this.#view;
    const { width, height } = this.#size;
    const middle = `translate(${x + (width * by) / 2}px, ${y + (height * by) / 2}px)`;
    return html`<img
      part="picture"
      class=${this._box ? '' : 'none'}
      src=${this._src}
      alt=${image?.alt ?? ''}
      crossorigin=${ifDefined((image?.crossOrigin ?? undefined) as 'anonymous' | undefined)}
      draggable="false"
      style=${styleMap({
        width: `${natural.width * by}px`,
        height: `${natural.height * by}px`,
        transform: `${middle} translate(-50%, -50%) scaleX(${this.#flip ? -1 : 1}) rotate(${this.#turn}deg)`,
      })}
      data-testid=${ifDefined(this.testIdFor('picture'))}
      @load=${this.#loaded}
      @error=${this.#fail}
    />`;
  }

  #tools(box: Box) {
    const testid = ifDefined(this.testIdFor('zoom'));
    const max = this.#max;
    const change = (event: Event) => {
      event.stopPropagation();
      if (event.type === 'input')
        this.#zoom((event.target as HTMLElement & { value: number }).value);
      else this.#done();
    };
    return html`${
        this.noZoom
          ? nothing
          : html`<bb-slider
              part="zoom"
              size="sm"
              aria-label=${this.t('zoom')}
              min="1"
              max=${max}
              step="0.01"
              .value=${Math.round(zoomOf(box, this.#size) * 100) / 100}
              data-testid=${testid}
              @input=${change}
              @change=${change}
            ></bb-slider>`
      }
      <div class="buttons">
        ${this.noRotate ? nothing : this.#button('rotate', this.#rotate)}
        ${this.noFlip ? nothing : this.#button('flip', this.#mirror)}
        ${
          this.noReset
            ? nothing
            : html`<bb-button
                part="reset"
                variant="ghost"
                size="sm"
                data-testid=${ifDefined(this.testIdFor('reset'))}
                @click=${this.#restart}
                >${this.t('reset')}</bb-button
              >`
        }
      </div>`;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const src = this.served ? '' : this._src;
    const box = this.served ? undefined : this._box;
    return html`<div role="group" aria-label=${this.label || this.ariaLabel || this.t('label')}>
      <div
        part="stage"
        class=${box ? 'ready' : ''}
        ?data-dragging=${this._dragging}
        data-testid=${testid('stage')}
        @pointerdown=${this.#onDown}
        @pointermove=${this.#onMove}
        @pointerup=${this.#onUp}
        @pointercancel=${this.#onUp}
        @wheel=${this.#onWheel}
      >
        <slot ?hidden=${!!box || this._failed} @slotchange=${this.#adopt}></slot>
        ${src && !this._failed ? this.#picture() : nothing}${box ? this.#frame(box) : nothing}
        ${
          this._failed
            ? html`<p part="error" role="alert" data-testid=${testid('error')}>
                ${this.t('failed')}
              </p>`
            : nothing
        }
      </div>
      <div part="tools" data-testid=${testid('tools')}>${box ? this.#tools(box) : nothing}</div>
    </div>`;
  }
}
