import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitLifecycle } from '../../internal/events.js';
import { toNumber } from '../../internal/number.js';
import { celebrate } from '../../motion/js/index.js';

import { styles } from './celebrate.styles.js';
import { strings } from './celebrate.strings.js';

const SCALES = { sm: 0.8, md: 1.2, lg: 1.8 };

/**
 * Throws confetti from what it holds.
 *
 * @tag bb-celebrate
 * @summary Confetti around your content, on a click, when an attribute is set, or from script.
 * @state idle | active
 * @testid-part base
 * @motion pastel pieces fly out and fall; one soft blink under reduced motion
 * @since 0.1.0
 * @slot - What the confetti comes from
 * @csspart base - The wrapper of the content
 * @fires {CustomEvent<undefined>} bb-finish - The last piece is gone
 */
export class BbCelebrate extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    active: { type: Boolean, reflect: true },
    on: { type: String, reflect: true },
    count: { type: Number },
    spread: { type: Number },
    colors: { type: String },
    speed: { type: Number },
    size: { type: String, reflect: true },
  };

  /** Set it to throw confetti once; it is taken away when the last piece is gone. */
  declare active: boolean;
  /** What starts it: `click` on the content, or `manual`. */
  declare on: 'manual' | 'click';
  /** Number of pieces, at most 24. */
  declare count: number;
  /** How far they fly, in px. */
  declare spread: number;
  /** Colors of the pieces, with spaces between: pastel names (`mint pink`) or hex codes; empty for all pastels. */
  declare colors: string;
  /** 2 is twice as fast, 0.5 half as fast; between 0.25 and 4. */
  declare speed: number;
  /** Size of the pieces: `sm`, `md` or `lg`. */
  declare size: 'sm' | 'md' | 'lg';

  #running = 0;

  constructor() {
    super();
    this.active = false;
    this.on = 'manual';
    this.count = 24;
    this.spread = 90;
    this.colors = '';
    this.speed = 1;
    this.size = 'md';
    if (!isServer) {
      this.addEventListener('click', () => {
        if (this.on === 'click') void this.celebrate();
      });
    }
  }

  /** Throw confetti now. Resolves when the last piece is gone. */
  async celebrate(): Promise<void> {
    this.#running++;
    this.active = true;
    await celebrate(this, {
      count: toNumber(this.count, 24),
      spread: toNumber(this.spread, 90),
      colors: this.colors.split(/[\s,]+/).filter(Boolean),
      speed: toNumber(this.speed, 1),
      scale: SCALES[this.size] ?? SCALES.md,
    });
    // Several at once end together.
    if (--this.#running > 0) return;
    this.active = false;
    emitLifecycle(this, 'bb-finish');
  }

  protected override willUpdate(): void {
    this.setState(this.active ? 'active' : 'idle');
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('active') && this.active && this.#running === 0) void this.celebrate();
  }

  override render() {
    return html`<span part="base" data-testid=${ifDefined(this.testIdFor('base'))}
      ><slot></slot
    ></span>`;
  }
}
