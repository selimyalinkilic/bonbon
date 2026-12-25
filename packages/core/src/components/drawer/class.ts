import { isServer } from 'lit';

import { isRtl } from '../../internal/dir.js';
import { BbDialog } from '../dialog/class.js';

import { strings } from './drawer.strings.js';
import { styles } from './drawer.styles.js';

/** A drag shorter than this is a tap. */
const SLOP = 6;
/** Letting go past this share of the panel, or faster than this (px per ms), asks to close. */
const FAR = 0.3;
const FAST = 0.5;

/**
 * A panel that slides in from an edge of the screen, on a native dialog element.
 * Ekranın kenarından kayarak açılan panel; mobilde sürüklenerek kapanır.
 *
 * @tag bb-drawer
 * @summary Side panel or bottom sheet with a focus trap, a cancelable close request and swipe to close on touch.
 * @state open | closed
 * @testid-part dialog backdrop panel header body footer close
 * @motion panel slides in from its edge and settles with a small spring, backdrop fades, footer buttons stagger, exit is faster
 * @since 0.1.0
 * @attr {boolean} open - Shows the drawer
 * @attr {string} placement - start | end | top | bottom
 * @attr {boolean} non-modal - Opens without a focus trap; the page behind stays usable
 * @attr {boolean} non-dismissible - Escape, backdrop clicks and swipes do not ask to close; the close button is hidden
 * @attr {string} size - sm | md | lg | full
 * @attr {string} label - Accessible name when no heading is slotted
 * @slot heading - Drawer title (use a heading element)
 * @slot - Body content
 * @slot footer - Actions
 * @slot close - Replaces the close icon
 * @csspart dialog - The native dialog element
 * @csspart backdrop - The dimmed layer behind the panel
 * @csspart panel - The panel that slides in
 * @csspart header - Heading and close button row; on touch screens it can be dragged
 * @csspart body - Scrollable content
 * @csspart footer - Action row
 * @csspart close - The close button
 * @cssprop --bb-drawer-size - Inline size of a side drawer, largest block size of a top or bottom one
 * @fires {Event} bb-open - The drawer was opened
 * @fires {Event} bb-after-open - The entrance animation finished
 * @fires {CustomEvent<{ reason: 'escape' | 'backdrop' | 'close-button' | 'swipe' | 'api' }>} bb-request-close - Cancelable; call preventDefault() to keep it open
 * @fires {Event} bb-close - The drawer started closing
 * @fires {Event} bb-after-close - The exit animation finished
 */
export class BbDrawer extends BbDialog {
  static override styles = [...BbDialog.styles, styles];
  static override strings = strings;
  static override properties = {
    placement: { type: String, reflect: true },
  };

  /** The edge it slides in from; `start` and `end` follow the text direction. */
  declare placement: 'start' | 'end' | 'top' | 'bottom';

  #drag: { id: number; x: number; y: number; at: number; moved: boolean } | undefined;

  constructor() {
    super();
    this.placement = 'end';
    if (!isServer) this.addEventListener('keydown', this.#onKeydown);
  }

  // The platform sends `cancel` for Escape only to modal dialogs.
  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (this.open && this.nonModal && !this.nonDismissible) this.requestClose('escape');
  };

  get #panel(): HTMLElement | null {
    return this.renderRoot.querySelector('[part~="panel"]');
  }

  /** How far the pointer went towards the edge of the drawer, in px (negative: away from it). */
  #distance(event: PointerEvent): number {
    const from = this.#drag;
    if (!from) return 0;
    if (this.placement === 'bottom') return event.clientY - from.y;
    if (this.placement === 'top') return from.y - event.clientY;
    const x = event.clientX - from.x;
    return (this.placement === 'start') === isRtl(this) ? x : -x;
  }

  readonly #onPointerDown = (event: PointerEvent): void => {
    // A mouse selects the heading text instead; the close button and Escape are always there.
    if (event.pointerType === 'mouse' || !event.isPrimary || this.nonDismissible) return;
    this.#drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      at: event.timeStamp,
      moved: false,
    };
  };

  readonly #onPointerMove = (event: PointerEvent): void => {
    const drag = this.#drag;
    const panel = this.#panel;
    if (!drag || !panel || event.pointerId !== drag.id) return;
    const distance = this.#distance(event);
    if (!drag.moved) {
      if (distance < SLOP) return;
      drag.moved = true;
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    }
    const px = Math.max(0, distance);
    const side = this.placement === 'start' || this.placement === 'end';
    const left = (this.placement === 'start') !== isRtl(this);
    panel.style.transition = 'none';
    if (side) panel.style.translate = `${left ? -px : px}px 0`;
    else panel.style.translate = `0 ${this.placement === 'top' ? -px : px}px`;
  };

  readonly #onPointerEnd = (event: PointerEvent): void => {
    const drag = this.#drag;
    const panel = this.#panel;
    if (!drag || !panel || event.pointerId !== drag.id) return;
    const distance = this.#distance(event);
    this.#drag = undefined;
    if (!drag.moved) return;
    const side = this.placement === 'start' || this.placement === 'end';
    const length = side ? panel.offsetWidth : panel.offsetHeight;
    const speed = distance / Math.max(1, event.timeStamp - drag.at);
    // From here the stylesheet moves the panel: out of the screen, or back into place.
    panel.style.removeProperty('transition');
    panel.style.removeProperty('translate');
    if (event.type === 'pointerup' && (distance > length * FAR || speed > FAST)) {
      this.requestClose('swipe');
    }
  };

  protected override firstUpdated(): void {
    super.firstUpdated();
    const header = this.renderRoot.querySelector<HTMLElement>('[part~="header"]');
    header?.addEventListener('pointerdown', this.#onPointerDown);
    header?.addEventListener('pointermove', this.#onPointerMove);
    header?.addEventListener('pointerup', this.#onPointerEnd);
    header?.addEventListener('pointercancel', this.#onPointerEnd);
  }
}
