import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitLifecycle } from '../../internal/events.js';
import { toNumber } from '../../internal/number.js';
import { celebrate } from '../../motion/js/index.js';

import { styles } from './celebrate.styles.js';
import { strings } from './celebrate.strings.js';

/**
 * Throws confetti from what it holds.
 * İçindekinin üstünden konfeti patlatır.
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
  };

  /** Set it to throw confetti once; it is taken away when the last piece is gone. */
  declare active: boolean;
  /** What starts it: `click` on the content, or `manual`. */
  declare on: 'manual' | 'click';
  /** Number of pieces, at most 24. */
  declare count: number;
  /** How far they fly, in px. */
  declare spread: number;

  #running = 0;

  constructor() {
    super();
    this.active = false;
    this.on = 'manual';
    this.count = 24;
    this.spread = 90;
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
    await celebrate(this, { count: toNumber(this.count, 24), spread: toNumber(this.spread, 90) });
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
