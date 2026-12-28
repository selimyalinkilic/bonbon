import { BonbonElement, emit, HostLabelMixin, toNumber } from 'bonbon-ui/internal';
import { html, isServer, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import type { BbHotspot } from '../hotspot/class.js';

import { strings } from './hotspots.strings.js';
import { styles } from './hotspots.styles.js';

interface Place {
  x: number;
  y: number;
}

/** A pointer that travels less than this only clicked. */
const CLICK = 4;
const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Inside the picture and with one digit, which is less than a pixel on most screens. */
const tidy = (value: number): number => Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;

/**
 * A picture with points on it.
 *
 * @tag bb-hotspots
 * @summary Puts points on the picture inside it; with `placing` a click gives the place of a new point in `bb-place` and points can be moved.
 * @state idle | active
 * @testid-part base status
 * @motion none of its own
 * @since 0.1.0
 * @slot - An `img` or `picture`, and a `bb-hotspot` for each point
 * @csspart base - The area with the picture and the points
 * @csspart status - Says the new place to screen readers while a point moves
 * @cssprop --bb-hotspots-radius - Radius of the corners of the picture
 * @fires {CustomEvent<{ x: number; y: number; hotspot: HTMLElement | null }>} bb-place - With `placing`: the place that was clicked, or the point that was moved and where it is now
 */
export class BbHotspots extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String },
    placing: { type: Boolean, reflect: true },
    _said: { state: true },
  };

  /** Name of the group of points for screen readers. */
  declare label: string;
  /** For the one who makes the page: a click on the picture gives its place, points can be moved. */
  declare placing: boolean;
  declare _said: string;

  /** The point under the pointer, where it was pressed and how far that was from its middle. */
  #drag: { point: BbHotspot; id: number; from: Place; off: Place; moved: boolean } | undefined;
  /** The click that follows is the end of something else. */
  #skip = false;

  constructor() {
    super();
    this.label = '';
    this.placing = false;
    this._said = '';
    if (isServer) return;
    this.addEventListener('pointerdown', this.#onPointerDown);
    this.addEventListener('pointermove', this.#onPointerMove);
    this.addEventListener('pointerup', this.#onPointerEnd);
    this.addEventListener('pointercancel', this.#onPointerEnd);
    // Before the point hears of it, which would open its box after a move.
    this.addEventListener('click', this.#onClick, { capture: true });
    this.addEventListener('keydown', this.#onKeydown);
  }

  /** The point whose button the event came from, not its box. */
  #pointOf(event: Event): BbHotspot | null {
    const path = event.composedPath();
    const button = path.find((one) => one instanceof Element && one.part.contains('point'));
    const point = button && (path.find(this.#isPoint) as BbHotspot | undefined);
    return point ?? null;
  }

  readonly #isPoint = (one: EventTarget): boolean =>
    one instanceof Element && one.localName === 'bb-hotspot';

  #placeOf(event: MouseEvent): Place {
    const { left, top, width, height } = this.renderRoot
      .querySelector('[part~="base"]')!
      .getBoundingClientRect();
    return {
      x: ((event.clientX - left) / width) * 100,
      y: ((event.clientY - top) / height) * 100,
    };
  }

  #move(point: BbHotspot, x: number, y: number): void {
    point.x = tidy(x);
    point.y = tidy(y);
  }

  #tell(x: number, y: number, hotspot: BbHotspot | null): void {
    emit(this, 'bb-place', { x, y, hotspot });
  }

  readonly #onPointerDown = (event: PointerEvent): void => {
    if (!this.placing || event.button !== 0 || !event.isPrimary) return;
    // A press beside an open box only closes it.
    this.#skip = this.querySelector('bb-hotspot[open]') !== null;
    const point = this.#pointOf(event);
    if (!point) return;
    this.#skip = false;
    const at = this.#placeOf(event);
    this.#drag = {
      point,
      id: event.pointerId,
      from: { x: event.clientX, y: event.clientY },
      off: { x: toNumber(point.x, 50) - at.x, y: toNumber(point.y, 50) - at.y },
      moved: false,
    };
  };

  readonly #onPointerMove = (event: PointerEvent): void => {
    const drag = this.#drag;
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved) {
      if (Math.hypot(event.clientX - drag.from.x, event.clientY - drag.from.y) < CLICK) return;
      drag.moved = true;
      this.setPointerCapture(event.pointerId);
    }
    const at = this.#placeOf(event);
    this.#move(drag.point, at.x + drag.off.x, at.y + drag.off.y);
  };

  readonly #onPointerEnd = (event: PointerEvent): void => {
    const drag = this.#drag;
    if (drag?.id !== event.pointerId) return;
    this.#drag = undefined;
    if (!drag.moved) return;
    this.#skip = true;
    this.#tell(drag.point.x, drag.point.y, drag.point);
  };

  readonly #onClick = (event: MouseEvent): void => {
    // The keyboard clicks too, without a pointer before it.
    const skip = this.#skip && event.detail !== 0;
    this.#skip = false;
    if (!this.placing) return;
    const onPoint = event.composedPath().some(this.#isPoint);
    if (skip) {
      // What is pressed in a box does its work.
      if (onPoint && !this.#pointOf(event)) return;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (onPoint) return;
    // A picture in a link does not leave the page now.
    event.preventDefault();
    const { x, y } = this.#placeOf(event);
    this.#tell(tidy(x), tidy(y), null);
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    const arrow = ARROWS[event.key];
    if (!this.placing || !arrow || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const point = this.#pointOf(event);
    if (!point) return;
    event.preventDefault();
    const step = event.shiftKey ? 5 : 0.5;
    this.#move(
      point,
      toNumber(point.x, 50) + arrow[0] * step,
      toNumber(point.y, 50) + arrow[1] * step,
    );
    this._said = this.t('moved').replace('{x}', String(point.x)).replace('{y}', String(point.y));
    this.#tell(point.x, point.y, point);
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('placing')) this.setState(this.placing ? 'active' : 'idle');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<div
      part="base"
      role="group"
      aria-label=${this.label || this.ariaLabel || this.t('label')}
      data-testid=${testid('base')}
    >
      <slot></slot>
      ${
        this.placing
          ? html`<span part="status" role="status" data-testid=${testid('status')}
              >${this._said}</span
            >`
          : nothing
      }
    </div>`;
  }
}
