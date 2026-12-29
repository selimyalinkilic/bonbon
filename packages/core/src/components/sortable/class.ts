import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { awaitChoice } from '../../internal/choice.js';
import { emit } from '../../internal/events.js';

import { strings } from './sortable.strings.js';
import { styles } from './sortable.styles.js';

/**
 * A list whose entries can be put in another order: by dragging, with two clicks or the keyboard.
 *
 * @tag bb-sortable
 * @summary List with a drag handle on every entry; works by dragging, with single clicks and with the keyboard.
 * @state idle | active
 * @testid-part list
 * @motion the entry tilts and follows the pointer, the others make room
 * @since 0.1.0
 * @slot - The entries, each an element of its own
 * @csspart list - The list
 * @csspart item - One entry with its handle
 * @csspart handle - The handle
 * @fires {CustomEvent<{ from: number; to: number; element: Element }>} bb-reorder - An entry was dropped at another place; preventDefault() leaves the page as it is, for frameworks that render the new order themselves
 */
export class BbSortable extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String },
    disabled: { type: Boolean, reflect: true },
    _count: { state: true },
    _from: { state: true },
    _to: { state: true },
    _said: { state: true },
    _choosing: { state: true },
  };

  /** Accessible name of the list. */
  declare label: string;
  /** Without handles. */
  declare disabled: boolean;
  declare _count: number;
  /** Entry that is picked up, or -1. */
  declare _from: number;
  /** Place where it would land. */
  declare _to: number;
  declare _said: string;
  /** Picked up with a click: the next click says where it goes. */
  declare _choosing: boolean;

  #observer: MutationObserver | undefined;
  /** Where every entry stood when one was picked up. */
  #boxes: DOMRect[] = [];
  #drag: AbortController | undefined;
  #dragged = false;
  #choice: AbortController | undefined;

  constructor() {
    super();
    this.label = '';
    this.disabled = false;
    this._count = 0;
    this._from = -1;
    this._to = -1;
    this._said = '';
    this._choosing = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.#observe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.#drag?.abort();
    this.#choice?.abort();
    this._choosing = false;
    this._from = -1;
  }

  protected override firstUpdated(): void {
    this.#observe();
  }

  #observe(): void {
    this.#observer ??= new MutationObserver(this.#sync);
    this.#observer.observe(this, { childList: true });
    this.#sync();
  }

  readonly #sync = (): void => {
    [...this.children].forEach((child, i) => (child.slot = `item-${i}`));
    this._count = this.children.length;
  };

  protected override willUpdate(): void {
    this.setState(this._from < 0 ? 'idle' : 'active');
  }

  get #rows(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('[part~="item"]')];
  }

  #name(index: number): string {
    const child = this.children[index];
    const text = child?.getAttribute('aria-label') ?? child?.textContent ?? '';
    return text.replace(/\s+/g, ' ').trim().slice(0, 60);
  }

  #say(key: 'grabbed' | 'moved' | 'dropped' | 'cancelled'): void {
    this._said = this.t(key)
      .replace('{name}', this.#name(this._from))
      .replace('{n}', String(this._to + 1))
      .replace('{total}', String(this._count));
  }

  #pick(index: number): void {
    this.#boxes = this.#rows.map((row) => row.getBoundingClientRect());
    this._from = index;
    this._to = index;
    this.#say('grabbed');
  }

  /** Entry `_from` at place `to`, the ones between one place on; `by` follows the pointer. */
  #place(to: number, by?: number): void {
    const from = this._from;
    const boxes = this.#boxes;
    this._to = to;
    const gap = boxes.length > 1 ? boxes[1]!.top - boxes[0]!.bottom : 0;
    const height = boxes[from]!.height + gap;
    const own =
      to > from ? boxes[to]!.bottom - boxes[from]!.bottom : boxes[to]!.top - boxes[from]!.top;
    this.#rows.forEach((row, i) => {
      let y = 0;
      if (i === from) y = by ?? own;
      else if (i > from && i <= to) y = -height;
      else if (i < from && i >= to) y = height;
      row.style.translate = `0 ${y}px`;
    });
  }

  #end(drop: boolean): void {
    const from = this._from;
    const to = this._to;
    if (from < 0) return;
    this.#say(drop ? 'dropped' : 'cancelled');
    this.#drag?.abort();
    this.#choice?.abort();
    this.#dragged = false;
    const focused = this._choosing || this.shadowRoot?.activeElement !== null;
    this._choosing = false;
    this._from = -1;
    this._to = -1;
    for (const row of this.#rows) row.style.translate = '';
    const element = this.children[from];
    if (!drop || from === to || !element) return;
    if (emit(this, 'bb-reorder', { from, to, element }, { cancelable: true })) {
      const other = this.children[to]!;
      if (to > from) other.after(element);
      else other.before(element);
      this.#sync();
    }
    // The handle goes with its entry.
    if (focused) this.#handle(to)?.focus();
  }

  /** The next click on an entry puts the one that is picked up there, one elsewhere puts it back. */
  #choose(index: number): void {
    this.#pick(index);
    this._choosing = true;
    this.#choice = new AbortController();
    awaitChoice(
      this.#choice.signal,
      (event) => {
        const path = event.composedPath();
        const to = this.#rows.findIndex((row) => path.includes(row));
        if (to >= 0) this.#dropAt(to);
        else this.#end(false);
        return to >= 0;
      },
      () => this.#end(false),
    );
  }

  /** On its own entry it stays where the arrow keys have moved it. */
  #dropAt(index: number): void {
    if (index !== this._from) this._to = index;
    this.#end(true);
  }

  #onClick(event: MouseEvent, index: number): void {
    if (this._from >= 0) return this.#dropAt(index);
    // Safari does not focus a button that is clicked, and the arrow keys need it.
    (event.currentTarget as HTMLElement).focus({ preventScroll: true });
    this.#choose(index);
  }

  #onBlur(event: FocusEvent): void {
    if (this._from < 0 || this.#dragged) return;
    const next = event.relatedTarget as Node | null;
    if (this._choosing && (!next || this.contains(next) || this.renderRoot.contains(next))) return;
    this.#end(false);
  }

  #handle(index: number): HTMLElement | null | undefined {
    return this.#rows[index]?.querySelector<HTMLElement>('[part~="handle"]');
  }

  #onPointerdown(event: PointerEvent, index: number): void {
    if (event.button !== 0 || this._from >= 0) return;
    const handle = event.currentTarget as HTMLElement;
    const start = event.clientY + window.scrollY;
    const { pointerId } = event;
    this.#drag = new AbortController();
    const { signal } = this.#drag;
    handle.setPointerCapture(pointerId);
    const move = (moved: PointerEvent) => {
      if (moved.pointerId !== pointerId) return;
      const by = moved.clientY + window.scrollY - start;
      if (this._from < 0) {
        // A press that hardly moves is a click.
        if (Math.abs(by) < 4) return;
        this.#dragged = true;
        this.#pick(index);
      }
      const box = this.#boxes[index]!;
      const middle = box.top + box.height / 2 + by;
      // The place whose middle it has passed.
      let to = index;
      this.#boxes.forEach((other, i) => {
        const center = other.top + other.height / 2;
        if (i > index && middle > center - box.height / 4) to = i;
        if (i < index && middle < center + box.height / 4) to = Math.min(to, i);
      });
      if (to !== this._to) {
        this.#place(to, by);
        this.#say('moved');
      } else this.#place(to, by);
      // Near the edge of the screen the page goes along.
      const edge = 48;
      if (moved.clientY < edge) window.scrollBy(0, -8);
      else if (moved.clientY > window.innerHeight - edge) window.scrollBy(0, 8);
    };
    handle.addEventListener('pointermove', move, { signal });
    handle.addEventListener(
      'pointerup',
      () => {
        // The click that ends a drag picks nothing up.
        if (this.#dragged) {
          const swallow = (click: Event): void => click.stopPropagation();
          this.renderRoot.addEventListener('click', swallow, { capture: true, once: true });
          setTimeout(() => this.renderRoot.removeEventListener('click', swallow, true));
        }
        this.#stop(true);
      },
      { signal },
    );
    handle.addEventListener('pointercancel', () => this.#stop(false), { signal });
  }

  #stop(drop: boolean): void {
    this.#drag?.abort();
    this.#end(drop);
  }

  #onKeydown(event: KeyboardEvent, index: number): void {
    const { key } = event;
    const held = this._from >= 0;
    if (key === ' ' || key === 'Enter') {
      if (event.repeat) event.preventDefault();
      else if (held) this.#dropAt(index);
      else this.#pick(index);
    } else if (!held) return;
    else if (key === 'Escape') this.#end(false);
    else if (key === 'ArrowDown' || key === 'ArrowUp') {
      if (this.#dragged) return;
      const to = Math.max(0, Math.min(this._count - 1, this._to + (key === 'ArrowDown' ? 1 : -1)));
      this.#place(to);
      this.#say('moved');
    } else if (key !== 'Home' && key !== 'End') return;
    else {
      this.#place(key === 'Home' ? 0 : this._count - 1);
      this.#say('moved');
    }
    event.preventDefault();
    event.stopPropagation();
  }

  override render() {
    const held = this._from;
    return html`<ul
        part="list"
        class="${held < 0 ? '' : 'sorting'} ${this._choosing ? 'choosing' : ''}"
        aria-label=${this.label || this.t('label')}
        data-testid=${ifDefined(this.testIdFor('list'))}
      >
        ${Array.from(
          { length: this._count },
          (_, i) =>
            html`<li
              part="item"
              class="${i === held ? 'held' : ''} ${i === held && this.#dragged ? 'dragged' : ''}"
            >
              ${
                this.disabled
                  ? nothing
                  : html`<button
                      part="handle"
                      type="button"
                      aria-label=${this.t('handle').replace('{name}', this.#name(i))}
                      aria-describedby="help"
                      aria-pressed=${i === held ? 'true' : 'false'}
                      @pointerdown=${(event: PointerEvent) => this.#onPointerdown(event, i)}
                      @click=${(event: MouseEvent) => this.#onClick(event, i)}
                      @keydown=${(event: KeyboardEvent) => this.#onKeydown(event, i)}
                      @keyup=${(event: KeyboardEvent) => {
                        // A button clicks itself when Space is let go; the key has done its work.
                        if (event.key === ' ') event.preventDefault();
                      }}
                      @blur=${(event: FocusEvent) => this.#onBlur(event)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="M9 4a2 2 0 110 4 2 2 0 010-4zM15 4a2 2 0 110 4 2 2 0 010-4zM9 10a2 2 0 110 4 2 2 0 010-4zM15 10a2 2 0 110 4 2 2 0 010-4zM9 16a2 2 0 110 4 2 2 0 010-4zM15 16a2 2 0 110 4 2 2 0 010-4z"
                        ></path>
                      </svg>
                    </button>`
              }
              <div class="content"><slot name="item-${i}"></slot></div>
            </li>`,
        )}
      </ul>
      <div class="before"><slot></slot></div>
      <span class="sr" id="help">${this.t('help')}</span>
      <span class="sr" role="status">${this._said}</span>`;
  }
}
