import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { isRtl } from '../../internal/dir.js';
import { toNumber } from '../../internal/number.js';
import { isReduced } from '../../motion/js/env.js';

import { strings } from './marquee.strings.js';
import { styles } from './marquee.styles.js';

/**
 * A band of logos or words that goes by without an end.
 * Durmadan akan logo ya da söz bandı.
 *
 * @tag bb-marquee
 * @summary Endless band of your own elements without copies; stops under the pointer, with a button and off screen.
 * @state on | off
 * @testid-part base toggle
 * @motion the entries go by at an even speed; under reduced motion they stand in rows
 * @since 0.1.0
 * @slot - The entries, each an element of its own
 * @csspart base - The band
 * @csspart toggle - The pause button
 * @cssprop --bb-marquee-gap - Space between two entries
 */
export class BbMarquee extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    speed: { type: Number },
    reverse: { type: Boolean, reflect: true },
    paused: { type: Boolean, reflect: true },
    _moving: { state: true },
  };

  /** Pixels in a second. */
  declare speed: number;
  /** Goes the other way. */
  declare reverse: boolean;
  /** Stands still. */
  declare paused: boolean;
  declare _moving: boolean;

  #resize: ResizeObserver | undefined;
  #seen: IntersectionObserver | undefined;
  #visible = true;

  constructor() {
    super();
    this.speed = 60;
    this.reverse = false;
    this.paused = false;
    this._moving = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer) return;
    this.#resize = new ResizeObserver(() => this.#measure());
    this.#resize.observe(this);
    this.#seen = new IntersectionObserver((entries) => {
      this.#visible = entries.at(-1)!.isIntersecting;
      this.#pause();
    });
    this.#seen.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resize?.disconnect();
    this.#seen?.disconnect();
  }

  #pause(): void {
    this.toggleAttribute('data-paused', this.paused || !this.#visible);
  }

  /**
   * Every entry runs the same way with a delay of its own, so none has to be copied: it leaves on
   * one side and comes back on the other when its place in the row is due.
   */
  readonly #measure = (): void => {
    const items = [...this.children] as HTMLElement[];
    const speed = toNumber(this.speed, 60);
    this._moving = speed > 0 && items.length > 0 && !isReduced(this);
    this.toggleAttribute('data-moving', this._moving);
    const band = this.renderRoot.querySelector<HTMLElement>('[part~="base"]');
    if (!band || !this._moving) return;
    const gap = parseFloat(getComputedStyle(band).columnGap) || 0;
    const widths = items.map((item) => item.offsetWidth);
    const all = widths.reduce((sum, width) => sum + width + gap, 0);
    // A short row leaves space, so that nothing appears in the middle of the band.
    const loop = Math.max(all, band.clientWidth + Math.max(...widths) + gap);
    const way = isRtl(this) ? -1 : 1;
    let end = 0;
    items.forEach((item, i) => {
      end += widths[i]!;
      const passed = this.reverse ? end / loop : 1 - end / loop;
      const set = (name: string, value: string) =>
        item.style.setProperty(`--bb-marquee-${name}`, value);
      set('from', `${way * (loop - end)}px`);
      set('to', `${way * -end}px`);
      set('time', `${loop / speed}s`);
      set('delay', `${(-passed * loop) / speed}s`);
      end += gap;
    });
  };

  protected override willUpdate(): void {
    this.setState(this._moving && !this.paused ? 'on' : 'off');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.#pause();
    this.#measure();
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const path = this.paused ? 'M7 4l14 8-14 8z' : 'M6 4h4v16H6zM14 4h4v16h-4z';
    return html`<div part="base" data-testid=${testid('base')}>
        <slot @slotchange=${this.#measure}></slot>
      </div>
      ${
        this._moving
          ? html`<button
              part="toggle"
              type="button"
              aria-label=${this.t(this.paused ? 'play' : 'pause')}
              data-testid=${testid('toggle')}
              @click=${() => (this.paused = !this.paused)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>
            </button>`
          : nothing
      }`;
  }
}
