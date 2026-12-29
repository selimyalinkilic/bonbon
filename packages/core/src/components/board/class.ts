import { html, isServer, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { awaitChoice } from '../../internal/choice.js';
import { isRtl, logicalStep } from '../../internal/dir.js';
import { emit } from '../../internal/events.js';
import { toNumber } from '../../internal/number.js';
import { isReduced, readMotion } from '../../motion/js/env.js';

import { strings } from './board.strings.js';
import { columnStyles, styles } from './board.styles.js';
import { laneAt, placeAt, topOf, type Lane } from './layout.js';

const GRIP =
  'M9 4a2 2 0 110 4 2 2 0 010-4zM15 4a2 2 0 110 4 2 2 0 010-4zM9 10a2 2 0 110 4 2 2 0 010-4zM15 10a2 2 0 110 4 2 2 0 010-4zM9 16a2 2 0 110 4 2 2 0 010-4zM15 16a2 2 0 110 4 2 2 0 010-4z';

/** What keeps the pointer for itself inside a card. */
const CONTROLS =
  'a[href], button, input, select, textarea, label, summary, video, audio, [contenteditable], [role="slider"], [data-no-drag]';

/** Distance from the edge at which the page and the board scroll along, in px. */
const EDGE = 48;

const clean = (text: string | null | undefined): string =>
  (text ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);

/**
 * One column of a `bb-board`; its children are the cards.
 *
 * @tag bb-board-column
 * @summary Column with a heading, the number of its cards and an optional limit.
 * @state idle | invalid
 * @testid-part base header heading count list empty
 * @motion that of bb-board
 * @since 0.1.0
 * @slot - The cards, each an element of its own
 * @slot heading - Heading, when it needs markup
 * @slot action - A button at the end of the header
 * @slot footer - Below the cards, for example a button that adds one
 * @csspart base - The column
 * @csspart header - The row above the cards
 * @csspart heading - The heading
 * @csspart count - The number of cards
 * @csspart list - The list of cards
 * @csspart card - One card with its handle
 * @csspart handle - The handle
 * @csspart empty - The words in a column without cards
 */
export class BbBoardColumn extends BonbonElement {
  static override styles = [BonbonElement.styles, columnStyles];
  static override strings = strings;
  static override properties = {
    heading: { type: String },
    value: { type: String, reflect: true },
    limit: { type: Number, reflect: true },
    _count: { state: true },
    _held: { state: true },
    _dragged: { state: true },
    _fixed: { state: true },
  };

  /** Heading; the slot of the same name takes markup. */
  declare heading: string;
  /** Name of the column in `bb-move`; the heading when empty. */
  declare value: string;
  /** Most cards the column should hold; it shows when there are more, 0 is no limit. */
  declare limit: number;
  declare _count: number;
  /** Set by the board: the card that is picked up, or -1. */
  declare _held: number;
  declare _dragged: boolean;
  /** Set by the board: no handles. */
  declare _fixed: boolean;

  #observer: MutationObserver | undefined;

  constructor() {
    super();
    this.heading = '';
    this.value = '';
    this.limit = 0;
    this._count = 0;
    this._held = -1;
    this._dragged = false;
    this._fixed = false;
  }

  /** The cards, in their order. */
  get cards(): Element[] {
    return [...this.children].filter(({ slot }) => !slot || slot.startsWith('card-'));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.#observe();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  protected override firstUpdated(): void {
    this.#observe();
  }

  #observe(): void {
    this.#observer ??= new MutationObserver(() => this._sync());
    this.#observer.observe(this, { childList: true });
    this._sync();
  }

  /** @internal */
  _sync(): void {
    const { cards } = this;
    cards.forEach((card, i) => (card.slot = `card-${i}`));
    this._count = cards.length;
  }

  get #limit(): number {
    return Math.max(0, toNumber(this.limit, 0));
  }

  protected override willUpdate(): void {
    if (!this.served) this._sync();
    this.setState(this.#limit > 0 && this._count > this.#limit ? 'invalid' : 'idle');
  }

  protected override updated(): void {
    // Dragging a card must not mark its text. From script: the CSS baseline gate does not list it.
    const list = this.renderRoot.querySelector<HTMLElement>('[part~="list"]');
    for (const name of ['-webkit-user-select', 'user-select'])
      list?.style.setProperty(name, this._fixed ? '' : 'none');
  }

  #name(index: number): string {
    const card = this.cards[index];
    return clean(card?.getAttribute('aria-label') ?? card?.textContent);
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const known = !this.served;
    const limit = this.#limit;
    const card = (i: number) => {
      const held = i === this._held;
      return html`<li
        part="card"
        class="${this._fixed ? '' : 'movable'} ${held ? 'held' : ''} ${
          held && this._dragged ? 'dragged' : ''
        }"
      >
        <div class="content"><slot name="card-${i}"></slot></div>
        ${
          this._fixed
            ? nothing
            : html`<button
                part="handle"
                type="button"
                aria-label=${this.t('handle').replace('{name}', this.#name(i))}
                aria-describedby="help"
                aria-pressed=${held ? 'true' : 'false'}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d=${GRIP}></path></svg>
              </button>`
        }
      </li>`;
    };
    return html`<div
      part="base"
      role="group"
      aria-labelledby="heading"
      data-testid=${testid('base')}
    >
      <div part="header" data-testid=${testid('header')}>
        <div part="heading" id="heading" data-testid=${testid('heading')}>
          <slot name="heading">${this.heading}</slot>
        </div>
        <span part="count" data-testid=${testid('count')}
          >${known ? this._count : nothing}${known && limit ? `/${limit}` : nothing}${
            known && this._count > limit && limit
              ? html`<span class="sr">, ${this.t('over')}</span>`
              : nothing
          }</span
        >
        <slot name="action"></slot>
      </div>
      <ul part="list" aria-labelledby="heading" data-testid=${testid('list')}>
        ${Array.from({ length: this._count }, (_, i) => card(i))}
      </ul>
      ${
        known && this._count === 0
          ? html`<div part="empty" data-testid=${testid('empty')}>${this.t('empty')}</div>`
          : nothing
      }
      <div class="before"><slot></slot></div>
      <slot name="footer"></slot>
      <span class="sr" id="help">${this.t('help')}</span>
    </div>`;
  }
}

/** A card on its way. */
interface Move {
  /** Column and place it comes from. */
  column: number;
  index: number;
  /** Column and place it would land on. */
  to: number;
  place: number;
  element: Element;
  /** Its own size and place, and how far the others move for it. */
  left: number;
  top: number;
  width: number;
  height: number;
  gap: number;
  lanes: Lane[];
  dragged: boolean;
}

/**
 * Cards in columns that can be moved to another place or column: by dragging, with two clicks or the
 * keyboard.
 *
 * @tag bb-board
 * @summary Kanban board: cards move between columns by dragging, with single clicks or with the keyboard.
 * @state idle | active
 * @testid-part base
 * @motion the card tilts and follows the pointer, the others make room, then it lands
 * @since 0.1.0
 * @slot - The `bb-board-column` elements
 * @csspart base - The box that scrolls when the columns do not fit
 * @cssprop --bb-board-column-size - Narrowest a column may get
 * @fires {CustomEvent<{ element: Element; from: string; to: string; fromIndex: number; toIndex: number }>} bb-move - A card was dropped at another place; from and to are the values of the columns. preventDefault() leaves the page as it is, for frameworks that render the new order themselves
 */
export class BbBoard extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String },
    disabled: { type: Boolean, reflect: true },
    _said: { state: true },
  };

  /** Accessible name of the board. */
  declare label: string;
  /** The cards stay where they are. */
  declare disabled: boolean;
  declare _said: string;

  #move: Move | undefined;
  #drag: AbortController | undefined;
  /** Picked up with a click: the next click says where the card goes. */
  #choice: AbortController | undefined;

  constructor() {
    super();
    this.label = '';
    this.disabled = false;
    this._said = '';
    if (isServer) return;
    this.addEventListener('pointerdown', this.#onPointerdown);
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusout', this.#onFocusout);
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keyup', this.#onKeyup);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#drag?.abort();
    if (this.#move) this.#reset();
  }

  get #columns(): BbBoardColumn[] {
    return [...this.querySelectorAll<BbBoardColumn>(':scope > bb-board-column')];
  }

  #rows(column: BbBoardColumn | undefined): HTMLElement[] {
    return [...(column?.renderRoot.querySelectorAll<HTMLElement>('[part~="card"]') ?? [])];
  }

  #list(column: BbBoardColumn | undefined): HTMLElement | null | undefined {
    return column?.renderRoot.querySelector<HTMLElement>('[part~="list"]');
  }

  get #scroller(): HTMLElement {
    return this.renderRoot.querySelector<HTMLElement>('[part~="base"]')!;
  }

  /** Everything is measured from here, so scrolling does not matter. */
  get #origin(): DOMRect {
    return this.renderRoot.querySelector('.track')!.getBoundingClientRect();
  }

  /** The card and the handle an event comes from. */
  #find(event: Event): { column: number; index: number; row: HTMLElement; handle: boolean } | null {
    const path = event.composedPath();
    const at = path.findIndex((node) => node instanceof BbBoardColumn);
    const column = this.#columns.indexOf(path[at] as BbBoardColumn);
    if (column < 0) return null;
    const rows = this.#rows(this.#columns[column]);
    const row = path.find((node) => rows.includes(node as HTMLElement)) as HTMLElement | undefined;
    if (!row) return null;
    const handle = path.some(
      (node) => node instanceof HTMLElement && node.parentElement === row && node.matches('button'),
    );
    return { column, index: rows.indexOf(row), row, handle };
  }

  #say(key: 'grabbed' | 'moved' | 'dropped' | 'cancelled'): void {
    const move = this.#move;
    if (!move) return;
    const column = this.#columns[move.to];
    const heading =
      column?.heading || column?.querySelector(':scope > [slot="heading"]')?.textContent;
    const texts: Record<string, string> = {
      name: clean(move.element.getAttribute('aria-label') ?? move.element.textContent),
      column: clean(heading),
      n: String(move.place + 1),
      total: String((move.lanes[move.to]?.cards.length ?? 0) + 1),
    };
    this._said = this.t(key).replace(/\{(\w+)\}/g, (_, name: string) => texts[name] ?? '');
  }

  #pick(column: number, index: number, dragged: boolean): void {
    const columns = this.#columns;
    const own = columns[column];
    const row = this.#rows(own)[index];
    const element = own?.cards[index];
    if (!row || !element) return;
    const origin = this.#origin;
    const gap = parseFloat(getComputedStyle(this.#list(own)!).rowGap) || 0;
    const { left, top, width, height } = row.getBoundingClientRect();
    const lanes = columns.map((other, c): Lane => {
      const list = this.#list(other)!.getBoundingClientRect();
      const cards = this.#rows(other)
        .map((card) => card.getBoundingClientRect())
        .filter((_, i) => c !== column || i !== index)
        .map((box, i) => ({
          top: box.top - origin.top - (c === column && i >= index ? height + gap : 0),
          height: box.height,
        }));
      return {
        left: list.left - origin.left + (left - this.#list(own)!.getBoundingClientRect().left),
        width: list.width,
        top: list.top - origin.top,
        cards,
      };
    });
    this.#move = {
      column,
      index,
      to: column,
      place: index,
      element,
      left: left - origin.left,
      top: top - origin.top,
      width,
      height,
      gap,
      lanes,
      dragged,
    };
    for (const other of columns) other.toggleAttribute('data-sorting', true);
    own.toggleAttribute('data-holding', true);
    own._held = index;
    own._dragged = dragged;
    this.setState('active');
    this.#place(column, index);
    this.#say('grabbed');
  }

  /** The card at that place, the others making room; `x` and `y` follow the pointer. */
  #place(to: number, place: number, x?: number, y?: number): void {
    const move = this.#move;
    if (!move) return;
    const columns = this.#columns;
    const step = move.height + move.gap;
    const lane = move.lanes[to]!;
    move.to = to;
    move.place = place;
    columns.forEach((column, c) => {
      column.toggleAttribute('data-target', c === to);
      // A column that gets one more card has to be long enough for it.
      const list = this.#list(column);
      if (list) list.style.paddingBlockEnd = c === to && c !== move.column ? `${step}px` : '';
      this.#rows(column).forEach((row, i) => {
        const own = c === move.column;
        if (own && i === move.index) {
          const left = x ?? lane.left;
          const top = y ?? topOf(lane, place, move.gap);
          row.style.translate = `${left - move.left}px ${top - move.top}px`;
          return;
        }
        const after = own && i > move.index;
        const by = (after ? -step : 0) + (c === to && i - (after ? 1 : 0) >= place ? step : 0);
        row.style.translate = `0 ${by}px`;
      });
    });
  }

  #reset(): void {
    this.#move = undefined;
    this.#choice?.abort();
    this.#choice = undefined;
    for (const column of this.#columns) {
      for (const name of ['data-sorting', 'data-holding', 'data-target', 'data-choosing'])
        column.removeAttribute(name);
      column._held = -1;
      column._dragged = false;
      const list = this.#list(column);
      if (list) list.style.paddingBlockEnd = '';
      for (const row of this.#rows(column)) row.style.translate = '';
    }
    this.setState('idle');
  }

  /** Every card with the row it is in. */
  #all(): Map<Element, HTMLElement> {
    const all = new Map<Element, HTMLElement>();
    for (const column of this.#columns) {
      const rows = this.#rows(column);
      column.cards.forEach((card, i) => rows[i] && all.set(card, rows[i]));
    }
    return all;
  }

  async #end(drop: boolean): Promise<void> {
    const move = this.#move;
    if (!move) return;
    this.#drag?.abort();
    this.#say(drop ? 'dropped' : 'cancelled');
    const { element, column, index, to, place } = move;
    const columns = this.#columns;
    const focused = !!this.#choice || !!columns[column]?.shadowRoot?.activeElement;
    const before = new Map(
      [...this.#all()].map(([card, row]) => [card, row.getBoundingClientRect()]),
    );
    this.#reset();
    let kept = true;
    const target = columns[to];
    if (drop && target && (to !== column || place !== index)) {
      const name = (one: BbBoardColumn | undefined) => one?.value || clean(one?.heading);
      const detail = {
        element,
        from: name(columns[column]),
        to: name(target),
        fromIndex: index,
        toIndex: place,
      };
      const drawn = this.#drawn(columns);
      kept = emit(this, 'bb-move', detail, { cancelable: true });
      if (!kept) await drawn;
      else {
        const others = target.cards.filter((card) => card !== element);
        const next = others[place];
        const last = others.at(-1);
        if (next) next.before(element);
        else if (last) last.after(element);
        else target.append(element);
      }
    }
    for (const one of columns) one._sync();
    await Promise.all(columns.map((one) => one.updateComplete));
    // In another column a framework may draw a new card instead of moving this one.
    const now = element.isConnected ? element : target?.cards[place];
    if (!now) return;
    const old = before.get(element);
    if (old) before.set(now, old);
    this.#land(before, now);
    // The handle goes with its card.
    if (focused) this.#all().get(now)?.querySelector('button')?.focus({ preventScroll: true });
  }

  /** A framework renders the new order at once or a little later; two frames when nothing changes. */
  #drawn(columns: BbBoardColumn[]): Promise<void> {
    return new Promise((done) => {
      const finish = (): void => {
        observer.disconnect();
        done();
      };
      const observer = new MutationObserver(finish);
      for (const column of columns) observer.observe(column, { childList: true });
      requestAnimationFrame(() => requestAnimationFrame(finish));
    });
  }

  /** From where each card was seen last to where it is now. */
  #land(before: Map<Element, DOMRect>, held: Element): void {
    if (isReduced(this)) return;
    const { duration, easing } = readMotion(this);
    for (const [card, row] of this.#all()) {
      const from = before.get(card);
      if (!from) continue;
      const now = row.getBoundingClientRect();
      // Middles: the card that was held is tilted, which makes its box larger.
      const x = from.left + from.width / 2 - now.left - now.width / 2;
      const y = from.top + from.height / 2 - now.top - now.height / 2;
      if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
      const host = (row.getRootNode() as ShadowRoot).host;
      const own = card === held;
      const animation = row.animate(
        [
          { translate: `${x}px ${y}px`, ...(own && { rotate: '2deg', zIndex: 1 }) },
          { translate: '0 0', ...(own && { rotate: '0deg', zIndex: 1 }) },
        ],
        { duration, easing },
      );
      if (!own) continue;
      host.toggleAttribute('data-holding', true);
      const done = () => {
        if (!this.#move) host.removeAttribute('data-holding');
      };
      animation.finished.then(done, done);
    }
  }

  readonly #onPointerdown = (event: PointerEvent): void => {
    if (event.button !== 0 || this.disabled || this.#move) return;
    const found = this.#find(event);
    if (!found) return;
    if (!found.handle) {
      // With a finger the card scrolls the page; only its handle drags.
      if (event.pointerType !== 'mouse') return;
      const path = event.composedPath();
      const inside = path.slice(0, path.indexOf(found.row));
      if (inside.some((node) => node instanceof Element && node.matches(CONTROLS))) return;
    }
    const { pointerId } = event;
    const start = { x: event.clientX, y: event.clientY };
    const pointer = { ...start };
    let grip = { x: 0, y: 0 };
    let frame = 0;
    this.#drag?.abort();
    this.#drag = new AbortController();
    const { signal } = this.#drag;
    signal.addEventListener('abort', () => cancelAnimationFrame(frame));

    const follow = (): void => {
      const move = this.#move;
      if (!move) return;
      const origin = this.#origin;
      const within = (at: number, size: number, room: number) =>
        Math.max(0, Math.min(at, Math.max(room - size, 0)));
      const x = within(pointer.x - grip.x - origin.left, move.width, origin.width);
      const y = within(pointer.y - grip.y - origin.top, move.height, origin.height);
      const to = laneAt(move.lanes, x + move.width / 2);
      const place = placeAt(move.lanes[to]!, y);
      const changed = to !== move.to || place !== move.place;
      this.#place(to, place, x, y);
      if (changed) this.#say('moved');
    };
    /** Near an edge the page and the board go along. */
    const scroll = (): void => {
      frame = requestAnimationFrame(scroll);
      const box = this.#scroller.getBoundingClientRect();
      const by = (at: number, low: number, high: number) =>
        at < low + EDGE ? -8 : at > high - EDGE ? 8 : 0;
      const x = by(pointer.x, Math.max(box.left, 0), Math.min(box.right, innerWidth));
      const y = by(pointer.y, 0, innerHeight);
      if (x) this.#scroller.scrollBy({ left: x, behavior: 'instant' });
      if (y) window.scrollBy({ top: y, behavior: 'instant' });
      if (x || y) follow();
    };
    const onMove = (moved: PointerEvent): void => {
      if (moved.pointerId !== pointerId) return;
      pointer.x = moved.clientX;
      pointer.y = moved.clientY;
      if (!this.#move) {
        // A press that hardly moves is a click.
        if (Math.hypot(pointer.x - start.x, pointer.y - start.y) < 4) return;
        const box = found.row.getBoundingClientRect();
        grip = { x: start.x - box.left, y: start.y - box.top };
        this.#pick(found.column, found.index, true);
        frame = requestAnimationFrame(scroll);
      }
      follow();
    };
    const stop = (drop: boolean) => (ended: PointerEvent) => {
      if (ended.pointerId !== pointerId) return;
      if (this.#move) {
        // The click that ends a drag is not one on the card.
        const swallow = (click: Event): void => {
          click.preventDefault();
          click.stopPropagation();
        };
        this.addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(() => this.removeEventListener('click', swallow, { capture: true }));
      }
      this.#drag?.abort();
      void this.#end(drop);
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener('pointerup', stop(true), { signal });
    window.addEventListener('pointercancel', stop(false), { signal });
    // A picture or a link would start a drag of the browser.
    this.addEventListener('dragstart', (drag) => drag.preventDefault(), { signal });
    window.addEventListener(
      'keydown',
      (key) => {
        if (key.key !== 'Escape' || !this.#move) return;
        key.preventDefault();
        key.stopPropagation();
        void this.#end(false);
      },
      { signal, capture: true },
    );
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    const { key } = event;
    const move = this.#move;
    if (this.disabled || move?.dragged) return;
    const found = this.#find(event);
    if (!found?.handle) return;
    const by = logicalStep(key, isRtl(this));
    if (key === ' ' || key === 'Enter') {
      if (!event.repeat) {
        if (move) this.#dropAt(found.column, found.index);
        else this.#pick(found.column, found.index, false);
      }
    } else if (!move) return;
    else if (key === 'Escape') void this.#end(false);
    else {
      let { to, place } = move;
      if (by) to = Math.max(0, Math.min(to + by, move.lanes.length - 1));
      const most = move.lanes[to]!.cards.length;
      if (key === 'ArrowDown') place += 1;
      else if (key === 'ArrowUp') place -= 1;
      else if (key === 'Home') place = 0;
      else if (key === 'End') place = most;
      else if (!by) return;
      place = Math.max(0, Math.min(place, most));
      this.#place(to, place);
      this.#say('moved');
      this.#show();
    }
    event.preventDefault();
    event.stopPropagation();
  };

  /** Scroll to the place where the card would land. */
  #show(): void {
    const move = this.#move;
    if (!move) return;
    const origin = this.#origin;
    const lane = move.lanes[move.to]!;
    const left = origin.left + lane.left;
    const top = origin.top + topOf(lane, move.place, move.gap);
    const box = this.#scroller.getBoundingClientRect();
    const by = (at: number, size: number, low: number, high: number) =>
      at < low ? at - low : Math.max(0, at + size - high);
    this.#scroller.scrollBy({ left: by(left, move.width, box.left + 16, box.right - 16) });
    window.scrollBy({ top: by(top, move.height, 16, innerHeight - 16) });
  }

  readonly #onKeyup = (event: KeyboardEvent): void => {
    // A button clicks itself when Space is let go; the key has done its work.
    if (event.key === ' ' && this.#find(event)?.handle) event.preventDefault();
  };

  readonly #onClick = (event: MouseEvent): void => {
    if (this.disabled) return;
    const found = this.#find(event);
    if (!found?.handle) return;
    if (this.#move) return this.#dropAt(found.column, found.index);
    // Safari does not focus a button that is clicked, and the arrow keys need it.
    found.row.querySelector('button')?.focus({ preventScroll: true });
    this.#choose(found.column, found.index);
  };

  /** The next click on a card or a column puts the card there, one elsewhere puts it back. */
  #choose(column: number, index: number): void {
    this.#pick(column, index, false);
    if (!this.#move) return;
    for (const one of this.#columns) one.toggleAttribute('data-choosing', true);
    this.#choice = new AbortController();
    awaitChoice(
      this.#choice.signal,
      (event) => {
        const path = event.composedPath();
        const to = this.#columns.findIndex((one) => path.includes(one));
        const card = this.#find(event);
        // A button of the column, such as "Add a card", keeps its click.
        const control = !card && path.some((el) => el instanceof Element && el.matches(CONTROLS));
        if (to < 0 || control) {
          void this.#end(false);
          return false;
        }
        this.#dropAt(to, card?.index);
        return true;
      },
      () => void this.#end(false),
    );
  }

  /** To the place of that card, or to the end of the column; on itself it stays where it is. */
  #dropAt(to: number, index?: number): void {
    const move = this.#move;
    if (!move) return;
    if (to !== move.column || index !== move.index)
      this.#place(to, index ?? move.lanes[to]!.cards.length);
    void this.#end(true);
  }

  readonly #onFocusout = (event: FocusEvent): void => {
    if (!this.#move || this.#move.dragged) return;
    const next = event.relatedTarget as Node | null;
    if (this.#choice && (!next || this.contains(next))) return;
    void this.#end(false);
  };

  readonly #sync = (): void => {
    for (const column of this.#columns) column._fixed = this.disabled;
  };

  protected override willUpdate(): void {
    if (!this.hasAttribute('data-state')) this.setState('idle');
  }

  protected override updated(): void {
    if (!this.served) this.#sync();
  }

  override render() {
    return html`<div
        part="base"
        role="group"
        aria-label=${this.label || this.t('label')}
        tabindex=${ifDefined(this.disabled ? '0' : undefined)}
        data-testid=${ifDefined(this.testIdFor('base'))}
      >
        <div class="track"><slot @slotchange=${this.#sync}></slot></div>
      </div>
      <span class="sr" role="status">${this._said}</span>`;
  }
}
