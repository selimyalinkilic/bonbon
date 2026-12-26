import { html, isServer, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { isRtl } from '../../internal/dir.js';
import { BbMenu } from '../menu/class.js';

import { strings } from './context-menu.strings.js';
import { styles } from './context-menu.styles.js';

/** A finger that rests this long asks for the menu, in ms; Safari on a phone sends no event for it. */
const HOLD = 500;
/** The click of a finger comes at most this long after it is up, in ms. */
const LATE = 300;
/** A finger that moves further than this scrolls, in px. */
const SLOP = 10;

/**
 * The menu of a right click, of the menu key and of a finger that rests on the area.
 *
 * @tag bb-context-menu
 * @summary Menu that opens where an area is right-clicked, long-pressed or asked with the menu key.
 * @state open | closed
 * @testid-part area menu
 * @motion menu unfolds from the pointer (clip-path and scale-y), items stagger in, exit is a short fade
 * @since 0.1.0
 * @attr {boolean} open - Shows the menu
 * @attr {string} placement - bottom-start | bottom-end | top-start | top-end
 * @attr {string} label - Accessible name of the menu
 * @slot area - What is right-clicked
 * @slot - The `bb-menu-item` elements; an `hr` separates groups
 * @csspart area - The wrapper of the area
 * @csspart anchor - The point the menu opens at
 * @csspart menu - The popover surface
 * @cssprop --bb-menu-max-block-size - Tallest the menu may grow before it scrolls
 * @fires {CustomEvent<undefined>} bb-open - The menu opened
 * @fires {CustomEvent<undefined>} bb-close - The menu closed
 * @fires {CustomEvent<{ value: string; checked: boolean }>} bb-choose - An item was chosen; preventDefault() keeps the menu open
 */
export class BbContextMenu extends BbMenu {
  static override styles = [...BbMenu.styles, styles];
  static override strings = strings;

  #timer: ReturnType<typeof setTimeout> | undefined;
  #from: { x: number; y: number } | undefined;
  /** Where to open once the pointer is up: the press itself would close the menu again. */
  #asked: { x: number; y: number } | undefined;

  constructor() {
    super();
    if (isServer) return;
    this.addEventListener('contextmenu', this.#onContextMenu);
    this.addEventListener('pointerdown', this.#onDown);
    this.addEventListener('pointermove', this.#onMove);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#release();
  }

  protected override firstUpdated(): void {
    super.firstUpdated();
    // A resting finger must not select the text or open the preview of Safari. Set from script, as
    // only the prefixed names work there.
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    const area = this.renderRoot.querySelector<HTMLElement>('[part~="area"]');
    for (const name of ['-webkit-touch-callout', '-webkit-user-select', 'user-select'])
      area?.style.setProperty(name, 'none');
  }

  /** Whether the event is from this area, and not from one with a menu of its own inside it. */
  #inArea(event: Event): boolean {
    const path = event.composedPath();
    const area = this.renderRoot.querySelector('[part~="area"]');
    return !!area && path.includes(area) && path.find((el) => el instanceof BbContextMenu) === this;
  }

  #release(): void {
    clearTimeout(this.#timer);
    this.#from = undefined;
    this.#asked = undefined;
    window.removeEventListener('pointerup', this.#onUp);
    window.removeEventListener('pointercancel', this.#onUp);
  }

  readonly #onDown = (event: PointerEvent): void => {
    if (!this.#inArea(event) || !event.isPrimary) return;
    this.#release();
    this.#from = { x: event.clientX, y: event.clientY };
    window.addEventListener('pointerup', this.#onUp);
    window.addEventListener('pointercancel', this.#onUp);
    if (event.pointerType === 'mouse') return;
    this.#timer = setTimeout(() => (this.#asked = this.#from), HOLD);
  };

  readonly #onMove = (event: PointerEvent): void => {
    const from = this.#from;
    if (!from || this.#asked || event.pointerType === 'mouse') return;
    if (Math.hypot(event.clientX - from.x, event.clientY - from.y) > SLOP) this.#release();
  };

  readonly #onUp = (event: PointerEvent): void => {
    const at = this.#asked;
    this.#release();
    if (!at || event.type !== 'pointerup') return;
    // The finger asked for the menu, not for the link below it. A mouse may choose right away.
    const swallow = (click: Event) => {
      click.preventDefault();
      click.stopPropagation();
    };
    if (event.pointerType !== 'mouse') {
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), LATE);
    }
    // After the light dismiss of the browser, which listens to the same event.
    setTimeout(() => void this.#openAt(at.x, at.y, 'menu'));
  };

  readonly #onContextMenu = (event: MouseEvent): void => {
    // With Shift the menu of the browser is still there.
    if (!this.#inArea(event)) {
      if (this.open) event.preventDefault();
      return;
    }
    if (event.defaultPrevented || (event.shiftKey && event.button === 2)) return;
    event.preventDefault();
    if (this.#from) {
      this.#asked = { x: event.clientX, y: event.clientY };
      return;
    }
    const byKey = event.button !== 2;
    let { clientX: x, clientY: y } = event;
    if (byKey && x === 0 && y === 0) {
      const box = (event.target as Element).getBoundingClientRect();
      x = box.left;
      y = box.bottom;
    }
    void this.#openAt(x, y, byKey ? 'first' : 'menu');
  };

  async #openAt(x: number, y: number, enter: 'first' | 'menu'): Promise<void> {
    if (this.open) {
      // Asked again at another place.
      this.close();
      await this.updateComplete;
    }
    const point = this.renderRoot.querySelector<HTMLElement>('[part~="anchor"]');
    if (!point || !this.isConnected) return;
    // Measured, as an ancestor with a transform moves what is fixed.
    point.style.setProperty('--_x', '0px');
    point.style.setProperty('--_y', '0px');
    const from = point.getBoundingClientRect();
    point.style.setProperty('--_x', `${isRtl(this) ? from.left - x : x - from.left}px`);
    point.style.setProperty('--_y', `${y - from.top}px`);
    this.returnTo = (this.getRootNode() as Document | ShadowRoot).activeElement as HTMLElement;
    this.showWith(enter);
  }

  protected override renderAnchor(): TemplateResult {
    return html`<div part="area" data-testid=${ifDefined(this.testIdFor('area'))}>
        <slot name="area"></slot>
      </div>
      <span part="anchor"></span>`;
  }
}
