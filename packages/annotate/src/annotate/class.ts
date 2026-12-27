import { BonbonElement, emit, HostLabelMixin } from 'bonbon-ui/internal';
import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';

import { strings } from './annotate.strings.js';
import { styles } from './annotate.styles.js';
import { cover } from './cover.js';
import type { AnnotateOptions } from './options.js';
import {
  boundsOf,
  COLORS,
  handlesOf,
  isPair,
  lineOf,
  move,
  parseMarks,
  piecesOf,
  pull,
  tidy,
  TYPES,
  unitOf,
  within,
  type Mark,
  type MarkColor,
  type MarkType,
  type Piece,
  type Point,
  type Rect,
  type Size,
  type Thickness,
  type Tool,
} from './marks.js';

export type { AnnotateOptions, Mark, MarkColor, MarkType, Point, Size, Thickness, Tool };

const ICONS: Record<Tool | 'undo' | 'redo' | 'remove', string> = {
  select: 'M5 3l14 8-6 2-2 6z',
  arrow: 'M5 19L19 5M10 5h9v9',
  box: 'M5 5h14v14H5z',
  circle: 'M12 4a8 8 0 1 0 .01 0z',
  draw: 'M4 20l1-5L16 4l4 4L9 19z',
  text: 'M5 7V5h14v2M12 5v14M9 19h6',
  number: 'M12 3a9 9 0 1 0 .01 0zM10 9.5l2.5-1.5v8',
  hide: 'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM12 9.5a2.5 2.5 0 1 0 .01 0zM4 4l16 16',
  undo: 'M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3',
  redo: 'M16 5l4 4-4 4M20 9H10a5 5 0 0 0 0 10h3',
  remove: 'M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13',
};
const SIZES = ['thin', 'medium', 'thick'] as const;
/** A pointer that travels less than this only clicked. */
const CLICK = 4;
const FAMILY = 'system-ui, sans-serif';

let ruler: CanvasRenderingContext2D | null | undefined;
const fontOf = (height: number): string => `700 ${height}px ${FAMILY}`;
/** Letters are measured at one height, as browsers round small fonts. */
const measure = (text: string, height: number): number => {
  ruler ??= document.createElement('canvas').getContext('2d');
  if (!ruler) return text.length * height * 0.6;
  ruler.font = fontOf(100);
  return (ruler.measureText(text).width * height) / 100;
};

/**
 * Draws arrows, boxes, text and more on a picture, and hides parts of it.
 *
 * @tag bb-annotate
 * @summary Marks up the picture inside it with arrows, boxes, circles, a pen, text and numbers, and hides parts of it; `toBlob()` gives the result as a file, `marks` keeps it editable.
 * @state loading | idle | active | invalid
 * @testid-part stage drawing tools colors sizes undo redo remove add text error
 * @motion the chosen tool pops, handles grow under the pointer
 * @since 0.1.0
 * @slot - An `img` element with the picture
 * @csspart stage - The area with the picture
 * @csspart drawing - What is drawn on it
 * @csspart tools - The tools to choose from
 * @csspart colors - The colors to choose from
 * @csspart sizes - The lines to choose from
 * @csspart undo - The button that takes a step back
 * @csspart redo - The button that takes it again
 * @csspart remove - The button that deletes the chosen mark
 * @csspart add - The button that puts a mark in the middle, shown to the keyboard
 * @csspart text - The field in which a text is written
 * @csspart error - The text for a picture that does not load
 * @cssprop --bb-annotate-size - Most height of the picture
 * @fires {CustomEvent<{ marks: { type: 'arrow' | 'box' | 'circle' | 'draw' | 'text' | 'number' | 'hide'; points: [number, number][]; color: 'red' | 'yellow' | 'green' | 'blue' | 'black' | 'white'; size: 1 | 2 | 3; text?: string }[] }>} bb-annotate - The user changed the marks; comes when they let go
 */
export class BbAnnotate extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String },
    tools: { type: String },
    readOnly: { type: Boolean, reflect: true, attribute: 'readonly' },
    marks: { attribute: false },
    _marks: { state: true },
    _draft: { state: true },
    _chosen: { state: true },
    _tool: { state: true },
    _color: { state: true },
    _size: { state: true },
    _natural: { state: true },
    _failed: { state: true },
    _writing: { state: true },
  };

  /** Accessible name. */
  declare label: string;
  /** The tools to offer, such as `arrow hide`; all of them when empty. */
  declare tools: string;
  /** Only shows the marks. */
  declare readOnly: boolean;
  declare _marks: readonly Mark[];
  /** The mark under the pointer, until it is let go. */
  declare _draft: { index: number; mark: Mark } | undefined;
  declare _chosen: number;
  declare _tool: Tool;
  declare _color: MarkColor;
  declare _size: Thickness;
  declare _natural: Size | undefined;
  declare _failed: boolean;
  /** The text that is being written, and where its field is. */
  declare _writing: { index: number; mark: Mark; font: number } | undefined;

  #past: (readonly Mark[])[] = [];
  #future: (readonly Mark[])[] = [];
  #drag:
    | { id: number; from: Point; screen: Point; mark: Mark; handle?: { x: 0 | 1; y: 0 | 1 } }
    | undefined;
  /** The mark that was pressed last; a captured pointer hides it from the click. */
  #pressed = -1;
  #image: HTMLImageElement | undefined;
  #url = '';
  /** Covers of hidden parts, by their place. */
  readonly #covers = new Map<string, HTMLCanvasElement>();

  constructor() {
    super();
    this.label = '';
    this.tools = '';
    this.readOnly = false;
    this._marks = [];
    this._draft = undefined;
    this._chosen = -1;
    this._tool = 'arrow';
    this._color = 'red';
    this._size = 2;
    this._natural = undefined;
    this._failed = false;
    this._writing = undefined;
  }

  /** What is on the picture, as plain JSON in pixels of the picture; setting it starts the steps again. */
  get marks(): Mark[] {
    return structuredClone(this._marks) as Mark[];
  }
  set marks(marks: Mark[]) {
    this._marks = parseMarks(marks);
    this.#past = [];
    this.#future = [];
    this.#calm();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#drag = undefined;
    this._draft = undefined;
  }

  /** Show another picture, for example a file that somebody chose; the marks go. */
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
    image.removeAttribute('width');
    image.removeAttribute('height');
    this.marks = [];
    this._natural = undefined;
    image.src = this.#url;
    this.#adopt();
    if (old) URL.revokeObjectURL(old);
  }

  /** One step back. */
  undo(): void {
    this.#step(this.#past, this.#future);
  }

  /** The step that was taken back, again. */
  redo(): void {
    this.#step(this.#future, this.#past);
  }

  /** The picture with everything on it, drawn on a canvas; `null` before the picture is there. */
  toCanvas(options: AnnotateOptions = {}): HTMLCanvasElement | null {
    const image = this.#image;
    const size = this._natural;
    if (!image || !size) return null;
    const by = options.width ? options.width / size.width : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(size.width * by));
    canvas.height = Math.max(1, Math.round(size.height * by));
    const to = canvas.getContext('2d')!;
    if (options.type === 'image/jpeg') {
      // It has no clear parts, and they would turn black.
      to.fillStyle = 'white';
      to.fillRect(0, 0, canvas.width, canvas.height);
    }
    to.imageSmoothingQuality = 'high';
    to.scale(by, by);
    to.drawImage(image, 0, 0, size.width, size.height);
    to.lineCap = to.lineJoin = 'round';
    to.textAlign = 'center';
    this._marks.forEach((mark, index) => {
      if (mark.type === 'hide') {
        const { x, y, width, height } = this.#boundsOf(mark);
        to.imageSmoothingEnabled = false;
        to.drawImage(this.#cover(mark), x, y, width, height);
        to.imageSmoothingEnabled = true;
        return;
      }
      for (const piece of this.#pieces(mark, index)) {
        if ('text' in piece) {
          to.fillStyle = piece.fill;
          to.font = fontOf(piece.font);
          to.fillText(piece.text, piece.x, piece.y + piece.font * 0.35);
        } else if ('fill' in piece) {
          to.fillStyle = piece.fill;
          to.fill(new Path2D(piece.d));
        } else {
          to.strokeStyle = piece.stroke;
          to.lineWidth = piece.width;
          to.stroke(new Path2D(piece.d));
        }
      }
    });
    return canvas;
  }

  /** The picture with everything on it, as a file; `null` before the picture is there. */
  async toBlob(options: AnnotateOptions = {}): Promise<Blob | null> {
    const canvas = this.toCanvas(options);
    if (!canvas) return null;
    return new Promise((done) =>
      canvas.toBlob(done, options.type ?? 'image/png', options.quality ?? 0.92),
    );
  }

  get #size(): Size {
    return this._natural ?? { width: 1, height: 1 };
  }

  get #unit(): number {
    return unitOf(this.#size);
  }

  get #offered(): Tool[] {
    const wanted = this.tools.split(/[\s,]+/);
    const some = TYPES.filter((type) => wanted.includes(type));
    return ['select', ...(some.length > 0 ? some : TYPES)];
  }

  /** The marks as they look now, with the one under the pointer. */
  get #shown(): readonly Mark[] {
    const draft = this._draft;
    if (!draft) return this._marks;
    const marks = [...this._marks];
    marks[draft.index] = draft.mark;
    return marks;
  }

  #boundsOf(mark: Mark): Rect {
    return boundsOf(mark, this.#unit, measure);
  }

  #pieces(mark: Mark, index: number): Piece[] {
    const at = this.#shown.slice(0, index).filter((one) => one.type === 'number').length + 1;
    return piecesOf(mark, this.#unit, measure, at);
  }

  #cover(mark: Mark): HTMLCanvasElement {
    const box = this.#boundsOf(mark);
    const key = Object.values(box).join();
    let canvas = this.#covers.get(key);
    if (!canvas) {
      // While one is pulled there is a new one for each move.
      if (this.#covers.size > 60) this.#covers.clear();
      canvas = cover(this.#image!, box, this.#unit);
      this.#covers.set(key, canvas);
    }
    return canvas;
  }

  /** Nothing is chosen and nothing is under way. */
  #calm(): void {
    this._chosen = -1;
    this._draft = undefined;
    this._writing = undefined;
    this.#drag = undefined;
  }

  #step(from: (readonly Mark[])[], to: (readonly Mark[])[]): void {
    const marks = from.pop();
    if (!marks) return;
    to.push(this._marks);
    this._marks = marks;
    this.#calm();
  }

  #commit(marks: readonly Mark[]): void {
    this.#past.push(this._marks);
    this.#future = [];
    this._marks = marks;
    emit(this, 'bb-annotate', { marks: this.marks });
  }

  #put(index: number, mark: Mark): void {
    const marks = [...this._marks];
    marks[index] = tidy(mark);
    this.#commit(marks);
  }

  #remove(): void {
    const index = this._chosen;
    if (!this._marks[index]) return;
    this.#calm();
    this.#commit(this._marks.filter((_, at) => at !== index));
    // The focus was on the mark or on the button, and both are gone.
    this.#focus('input[name="tool"]:checked');
  }

  /** Focus something in here after the next render. */
  #focus(selector: string): void {
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }),
    );
  }

  #choose(index: number): void {
    this._chosen = index;
    const mark = this._marks[index];
    if (!mark) return;
    this._color = mark.color;
    this._size = mark.size;
    this.#focus(`[data-mark="${index}"]`);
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
    this.#covers.clear();
    if (!image?.complete || !(image.currentSrc || image.src)) return;
    const { naturalWidth: width, naturalHeight: height } = image;
    // One without a size did not load.
    if (!width || !height) {
      this.#fail();
      return;
    }
    this._failed = false;
    this._natural = { width, height };
  };

  readonly #fail = (): void => {
    this._failed = true;
    this._natural = undefined;
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('tools') && !this.#offered.includes(this._tool))
      this._tool = this.#offered[1] ?? 'select';
    if (this.readOnly) this.#calm();
    this.setState(
      this._failed ? 'invalid' : !this._natural ? 'loading' : this._draft ? 'active' : 'idle',
    );
  }

  protected override firstUpdated(): void {
    // In server markup the slot is filled before anyone hears of it.
    this.#adopt();
  }

  /** The place of a pointer in the picture. */
  #at(event: MouseEvent): Point {
    const drawing = this.renderRoot.querySelector('[part~="drawing"]')!;
    const { left, top, width, height } = drawing.getBoundingClientRect();
    const size = this.#size;
    return [
      ((event.clientX - left) / width) * size.width,
      ((event.clientY - top) / height) * size.height,
    ];
  }

  #fresh(type: MarkType, points: Point[]): Mark {
    return { type, points, color: this._color, size: this._size };
  }

  #write(index: number, mark: Mark): void {
    const { width } = this.renderRoot.querySelector('[part~="drawing"]')!.getBoundingClientRect();
    const font = this.#boundsOf(mark).height / 1.6;
    this._chosen = -1;
    this._writing = { index, mark, font: (font * width) / this.#size.width };
    this.#focus('[part~="text"]');
  }

  readonly #written = (event: Event): void => {
    const writing = this._writing;
    if (!writing) return;
    this._writing = undefined;
    const { index, mark } = writing;
    const text = (event.target as HTMLInputElement).value.trim();
    if (text === (mark.text ?? '')) return;
    if (text) {
      const next = { ...mark, text };
      this.#put(index, move(next, 0, 0, this.#boundsOf(next), this.#size));
    } else this.#commit(this._marks.filter((_, at) => at !== index));
  };

  readonly #onDown = (event: PointerEvent): void => {
    if (!this._natural || !event.isPrimary || event.button !== 0) return;
    const target = event.target as Element;
    if (target.closest('input, [part~="add"]')) return;
    // No selected text, and the picture is not dragged out of the page. The field for a text closes.
    event.preventDefault();
    if (this._writing) {
      this.renderRoot.querySelector<HTMLElement>('[part~="text"]')?.blur();
      return;
    }
    const at = this.#at(event);
    const hit = target.closest('[data-hit]');
    const index = Number(hit?.getAttribute('data-hit') ?? -1);
    this.#pressed = index;
    const chosen = this._marks[this._chosen];
    const pulled = target.getAttribute('data-handle');
    const drag = { id: event.pointerId, from: at, screen: [event.clientX, event.clientY] as Point };
    if (chosen && pulled) {
      this.#drag = { ...drag, mark: chosen, handle: handlesOf(chosen)[Number(pulled)]! };
      this._draft = { index: this._chosen, mark: chosen };
    } else if (hit && (this._tool === 'select' || index === this._chosen)) {
      const mark = this._marks[index]!;
      this.#choose(index);
      this.#drag = { ...drag, mark };
      this._draft = { index, mark };
    } else {
      this._chosen = -1;
      if (this._tool === 'select') return;
      const start = within(at, this.#size);
      const old = this._marks[index];
      const mark =
        this._tool === 'text' && old?.type === 'text'
          ? old
          : this.#fresh(this._tool, isPair(this._tool) ? [start, start] : [start]);
      this.#drag = { ...drag, mark };
      if (this._tool !== 'text') this._draft = { index: this._marks.length, mark };
    }
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  };

  readonly #onMove = (event: PointerEvent): void => {
    const drag = this.#drag;
    const draft = this._draft;
    if (!drag || !draft || event.pointerId !== drag.id) return;
    const at = this.#at(event);
    const { index, mark } = draft;
    const isNew = index === this._marks.length;
    if (isNew && mark.type === 'draw') {
      // A fast hand makes more points than there are frames.
      const all = event.getCoalescedEvents?.() ?? [];
      const points = [...mark.points];
      for (const one of all.length > 0 ? all : [event]) {
        const next = within(this.#at(one), this.#size);
        const last = points.at(-1)!;
        if (Math.hypot(next[0] - last[0], next[1] - last[1]) > this.#unit / 3) points.push(next);
      }
      this._draft = { index, mark: { ...mark, points } };
      return;
    }
    if (!isNew && !this.#moved(event)) return;
    const by: Point = [at[0] - drag.from[0], at[1] - drag.from[1]];
    const next =
      isNew && isPair(mark.type)
        ? pull(drag.mark, { x: 1, y: 1 }, within(at, this.#size))
        : drag.handle
          ? pull(drag.mark, drag.handle, within(at, this.#size))
          : move(drag.mark, ...by, this.#boundsOf(drag.mark), this.#size);
    this._draft = { index, mark: next };
  };

  #moved(event: PointerEvent): boolean {
    const [x, y] = this.#drag!.screen;
    return (
      this._draft?.mark !== this.#drag!.mark ||
      Math.hypot(event.clientX - x, event.clientY - y) >= CLICK
    );
  }

  readonly #onUp = (event: PointerEvent): void => {
    const drag = this.#drag;
    if (!drag || event.pointerId !== drag.id) return;
    const draft = this._draft;
    const moved = this.#moved(event);
    this.#drag = undefined;
    this._draft = undefined;
    if (!draft) {
      // A text begins where the finger was lifted; there the keyboard of a phone may open.
      const old = this._marks.indexOf(drag.mark);
      this.#write(old < 0 ? this._marks.length : old, drag.mark);
      return;
    }
    const { index, mark } = draft;
    const isNew = index === this._marks.length;
    if (!isNew) {
      if (mark !== drag.mark) this.#put(index, mark);
      return;
    }
    const [x, y] = drag.screen;
    const far = Math.hypot(event.clientX - x, event.clientY - y) >= CLICK;
    // A click with a tool that needs two points is most likely a slip.
    if (isPair(mark.type) && !(moved && far)) return;
    this.#put(index, mark);
    // With the pen one goes on beside or over the last stroke.
    if (mark.type !== 'draw') this.#choose(index);
  };

  /** The system took the pointer away, for example to zoom the page. */
  readonly #onCancel = (): void => {
    this.#drag = undefined;
    this._draft = undefined;
  };

  readonly #onDouble = (): void => {
    this.#edit(this.#pressed);
  };

  #edit(index: number): boolean {
    const mark = this._marks[index];
    if (mark?.type !== 'text') return false;
    this.#write(index, mark);
    return true;
  }

  /** Keys that work everywhere in here. */
  readonly #onKeys = (event: KeyboardEvent): void => {
    if (this._writing || this.readOnly || event.altKey) return;
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key === 'z' && !event.shiftKey) this.#back();
    else if (key === 'y' || key === 'z') this.#again();
    else return;
    event.preventDefault();
  };

  readonly #onMarkKey = (event: KeyboardEvent, index: number): void => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const mark = this._marks[index];
    if (!mark) return;
    // A step back leaves the focus here, but nothing chosen.
    if (this._chosen !== index) this._chosen = index;
    const { key } = event;
    if (key === 'Delete' || key === 'Backspace') this.#remove();
    else if (key === 'Escape' && this._chosen >= 0) this.#leave();
    else if (key === 'Enter' && mark.type === 'text') this.#edit(index);
    else {
      const [x, y] =
        { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key] ?? [];
      if (x === undefined || y === undefined) return;
      const far = 2 * this.#unit;
      const pulls = event.shiftKey && isPair(mark.type);
      const [, end] = mark.points;
      this.#put(
        index,
        pulls
          ? pull(mark, { x: 1, y: 1 }, within([end![0] + x * far, end![1] + y * far], this.#size))
          : move(mark, x * far, y * far, this.#boundsOf(mark), this.#size),
      );
    }
    event.preventDefault();
    event.stopPropagation();
  };

  #leave(): void {
    this._chosen = -1;
    this.#focus('input[name="tool"]:checked');
  }

  /** For who cannot draw: the arrows then bring it to its place. */
  readonly #add = (): void => {
    const type = this._tool;
    if (type === 'select' || type === 'draw') return;
    const { width, height } = this.#size;
    const middle: Point = [width / 2, height / 2];
    const by = 15 * this.#unit;
    const mark = this.#fresh(
      type,
      isPair(type)
        ? [
            within([middle[0] - by, middle[1] - by / 2], this.#size),
            within([middle[0] + by, middle[1] + by / 2], this.#size),
          ]
        : [middle],
    );
    const index = this._marks.length;
    if (type === 'text') {
      this.#write(index, mark);
      return;
    }
    this.#put(index, mark);
    this.#choose(index);
  };

  readonly #back = (): void => {
    if (this.#past.length === 0) return;
    this.undo();
    emit(this, 'bb-annotate', { marks: this.marks });
  };

  readonly #again = (): void => {
    if (this.#future.length === 0) return;
    this.redo();
    emit(this, 'bb-annotate', { marks: this.marks });
  };

  /** A tool, a color or a line was chosen. */
  readonly #onChoice = (event: Event): void => {
    event.stopPropagation();
    const { name, value } = event.target as HTMLInputElement;
    if (name === 'tool') {
      this._tool = value as Tool;
      this._chosen = -1;
      return;
    }
    if (name === 'color') this._color = value as MarkColor;
    else this._size = Number(value) as Thickness;
    const mark = this._marks[this._chosen];
    if (!mark) return;
    const next = { ...mark, color: this._color, size: this._size };
    this.#put(this._chosen, move(next, 0, 0, this.#boundsOf(next), this.#size));
  };

  #percent({ x, y, width, height }: Rect): Record<string, string> {
    const size = this.#size;
    return {
      left: `${(x / size.width) * 100}%`,
      top: `${(y / size.height) * 100}%`,
      width: `${(width / size.width) * 100}%`,
      height: `${(height / size.height) * 100}%`,
    };
  }

  #name(index: number): string {
    const marks = this.#shown;
    const mark = marks[index]!;
    const name = mark.type === 'text' ? `${this.t('text')}: ${mark.text}` : this.t(mark.type);
    return this.t('mark')
      .replace('{name}', () => name)
      .replace('{at}', String(index + 1))
      .replace('{count}', String(marks.length));
  }

  #drawn(mark: Mark, index: number) {
    if (this._writing?.index === index) return nothing;
    const line = lineOf(mark, this.#unit, measure);
    const hit = this.readOnly
      ? nothing
      : svg`<path class="hit" data-hit=${index} ?data-full=${mark.type === 'text' || mark.type === 'number' || mark.type === 'hide' || index === this._chosen} d=${line}></path>`;
    if (mark.type === 'hide') {
      const { x, y, width, height } = this.#boundsOf(mark);
      return svg`<image x=${x} y=${y} width=${width} height=${height} preserveAspectRatio="none" href=${this.#cover(mark).toDataURL()}></image>${hit}`;
    }
    return svg`${this.#pieces(mark, index).map((piece) =>
      'text' in piece
        ? svg`<text x=${piece.x} y=${piece.y + piece.font * 0.35} text-anchor="middle" font-size=${piece.font} fill=${piece.fill}>${piece.text}</text>`
        : 'fill' in piece
          ? svg`<path d=${piece.d} fill=${piece.fill}></path>`
          : svg`<path d=${piece.d} fill="none" stroke=${piece.stroke} stroke-width=${piece.width}></path>`,
    )}${hit}`;
  }

  /** What is chosen, and all marks for the keyboard and screen readers. */
  #overlay() {
    const chosen = this.#shown[this._chosen];
    const size = this.#size;
    return html`${this.#shown.map((mark, index) =>
      this._writing?.index === index
        ? nothing
        : html`<button
            type="button"
            class="mark"
            data-mark=${index}
            ?data-chosen=${index === this._chosen}
            aria-label=${this.#name(index)}
            style=${styleMap(this.#percent(this.#boundsOf(mark)))}
            @focus=${() => {
              if (this._chosen !== index) this.#choose(index);
            }}
            @keydown=${(event: KeyboardEvent) => this.#onMarkKey(event, index)}
          ></button>`,
    )}${
      chosen
        ? handlesOf(chosen).map(
            ({ at }, index) =>
              html`<span
                class="handle"
                data-handle=${index}
                style=${styleMap({
                  left: `${(at[0] / size.width) * 100}%`,
                  top: `${(at[1] / size.height) * 100}%`,
                })}
              ></span>`,
          )
        : nothing
    }`;
  }

  #field() {
    const writing = this._writing;
    if (!writing) return nothing;
    const { mark, font } = writing;
    const [color, on] = COLORS[mark.color];
    const { left, top } = this.#percent(this.#boundsOf(mark));
    return html`<input
      part="text"
      type="text"
      autocomplete="off"
      aria-label=${this.t('write')}
      .value=${mark.text ?? ''}
      style=${styleMap({
        left: `min(${left!}, 100% - 10rem)`,
        top: `min(${top!}, 100% - 2.75rem)`,
        fontSize: `max(16px, ${font}px)`,
        background: color,
        color: on,
      })}
      data-testid=${ifDefined(this.testIdFor('text'))}
      @blur=${this.#written}
      @input=${(event: Event) => event.stopPropagation()}
      @change=${(event: Event) => event.stopPropagation()}
      @keydown=${(event: KeyboardEvent) => {
        event.stopPropagation();
        if (event.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return;
        event.preventDefault();
        if (event.key === 'Escape') this._writing = undefined;
        else this.#written(event);
        this.#focus('input[name="tool"]:checked');
      }}
    />`;
  }

  #choice(name: 'tool' | 'color' | 'size', value: string, label: string, content: unknown) {
    const now = { tool: this._tool, color: this._color, size: String(this._size) }[name];
    return html`<label class="choice ${name}" title=${label}
      ><input
        type="radio"
        name=${name}
        value=${value}
        aria-label=${label}
        .checked=${now === value}
        @change=${this.#onChoice}
        @input=${(event: Event) => event.stopPropagation()}
      />${content}</label
    >`;
  }

  #icon(name: keyof typeof ICONS) {
    return html`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
      ${svg`<path d=${ICONS[name]}></path>`}
    </svg>`;
  }

  #button(part: 'undo' | 'redo' | 'remove', can: boolean, act: () => void) {
    return html`<button
      part=${part}
      class="choice"
      type="button"
      aria-label=${this.t(part)}
      title=${this.t(part)}
      aria-disabled=${can ? 'false' : 'true'}
      data-testid=${ifDefined(this.testIdFor(part))}
      @click=${act}
    >
      ${this.#icon(part)}
    </button>`;
  }

  #bar() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<div class="bar">
      <div
        part="tools"
        role="radiogroup"
        aria-label=${this.t('tools')}
        data-testid=${testid('tools')}
      >
        ${this.#offered.map((tool) => this.#choice('tool', tool, this.t(tool), this.#icon(tool)))}
      </div>
      <div
        part="colors"
        role="radiogroup"
        aria-label=${this.t('colors')}
        data-testid=${testid('colors')}
      >
        ${(Object.keys(COLORS) as MarkColor[]).map((color) =>
          this.#choice(
            'color',
            color,
            this.t(color),
            html`<span class="dot" style=${styleMap({ background: COLORS[color][0] })}></span>`,
          ),
        )}
      </div>
      <div
        part="sizes"
        role="radiogroup"
        aria-label=${this.t('sizes')}
        data-testid=${testid('sizes')}
      >
        ${SIZES.map((size, index) =>
          this.#choice(
            'size',
            String(index + 1),
            this.t(size),
            html`<span class="line" style=${styleMap({ height: `${2 + index * 3}px` })}></span>`,
          ),
        )}
      </div>
      <div class="buttons">
        ${this.#button('undo', this.#past.length > 0, this.#back)}
        ${this.#button('redo', this.#future.length > 0, this.#again)}
        ${this.#button('remove', this._chosen >= 0, () => this.#remove())}
      </div>
    </div>`;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const size = this.served ? undefined : this._natural;
    const canAdd = this._tool !== 'select' && this._tool !== 'draw';
    return html`<div
      role="group"
      aria-label=${this.label || this.ariaLabel || this.t('label')}
      @keydown=${this.#onKeys}
    >
      <div part="stage" data-testid=${testid('stage')}>
        <div
          class="paper ${size && !this.readOnly ? 'ready' : ''}"
          data-tool=${this._tool}
          @pointerdown=${this.readOnly ? nothing : this.#onDown}
          @pointermove=${this.#onMove}
          @pointerup=${this.#onUp}
          @pointercancel=${this.#onCancel}
          @dblclick=${this.readOnly ? nothing : this.#onDouble}
        >
          <slot ?hidden=${this._failed} @slotchange=${this.#adopt}></slot>
          ${
            size
              ? html`<svg
                    part="drawing"
                    viewBox="0 0 ${size.width} ${size.height}"
                    aria-hidden="true"
                    data-testid=${testid('drawing')}
                  >
                    ${this.#shown.map((mark, index) => this.#drawn(mark, index))}
                  </svg>
                  ${
                    this.readOnly
                      ? html`<ul class="sr">
                          ${this.#shown.map((_, index) => html`<li>${this.#name(index)}</li>`)}
                        </ul>`
                      : html`${this.#overlay()}${this.#field()}${
                          canAdd
                            ? html`<button
                                part="add"
                                type="button"
                                data-testid=${testid('add')}
                                @click=${this.#add}
                              >
                                ${this.t('add').replace('{name}', () => this.t(this._tool))}
                              </button>`
                            : nothing
                        }`
                  }`
              : nothing
          }
        </div>
        ${
          this._failed
            ? html`<p part="error" role="alert" data-testid=${testid('error')}>
                ${this.t('failed')}
              </p>`
            : nothing
        }
      </div>
      ${this.readOnly ? nothing : this.#bar()}
    </div>`;
  }
}
