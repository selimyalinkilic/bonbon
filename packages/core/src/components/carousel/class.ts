import { html, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { isRtl, logicalStep } from '../../internal/dir.js';
import { emit } from '../../internal/events.js';
import { toNumber } from '../../internal/number.js';
import { isReduced } from '../../motion/js/env.js';

import { styles } from './carousel.styles.js';
import { strings } from './carousel.strings.js';

/**
 * Slides in a row, moved with a finger, the arrows or the dots.
 * Parmakla, oklarla ya da noktalarla kaydırılan slaytlar.
 *
 * @tag bb-carousel
 * @summary Row of slides on native scrolling, with arrows and dots; it never moves by itself.
 * @state idle
 * @testid-part base track controls previous next dots
 * @motion native smooth scrolling that snaps; the dot stretches
 * @since 0.1.0
 * @slot - The slides, each an element of its own
 * @csspart base - The region
 * @csspart track - The row that scrolls
 * @csspart controls - The arrows and the dots
 * @csspart previous - The arrow to the slide before
 * @csspart next - The arrow to the next slide
 * @csspart dots - The dots
 * @cssprop --bb-carousel-gap - Space between two slides
 * @fires {CustomEvent<{ index: number }>} bb-slide-change - Another slide is at the start of the row
 */
export class BbCarousel extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    index: { type: Number, reflect: true },
    perView: { type: Number, attribute: 'per-view', reflect: true },
    label: { type: String },
    _count: { state: true },
  };

  /** Slide at the start of the row, from 0. */
  declare index: number;
  /** Slides next to each other; a fraction such as 1.2 lets the next one peep in. */
  declare perView: number;
  /** Accessible name. */
  declare label: string;
  declare _count: number;

  /** The way to a slide that was asked for: what goes by meanwhile is no change. */
  #target: number | undefined;
  #timer = 0;

  constructor() {
    super();
    this.index = 0;
    this.perView = 1;
    this.label = '';
    this._count = 0;
  }

  get #slides(): HTMLElement[] {
    return [...this.children] as HTMLElement[];
  }

  get #track(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="track"]');
  }

  get #last(): number {
    return Math.max(0, this._count - Math.max(1, Math.floor(toNumber(this.perView, 1))));
  }

  readonly #sync = (): void => {
    const slides = this.#slides;
    this._count = slides.length;
    slides.forEach((slide, i) => {
      if (!slide.hasAttribute('role') || slide.role === 'group') {
        slide.setAttribute('role', 'group');
        slide.setAttribute('aria-roledescription', 'slide');
        slide.setAttribute(
          'aria-label',
          this.t('slide')
            .replace('{n}', String(i + 1))
            .replace('{total}', String(slides.length)),
        );
      }
    });
  };

  protected override willUpdate(): void {
    this.setState('idle');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const track = this.#track;
    track?.style.setProperty('--_view', String(Math.max(1, toNumber(this.perView, 1))));
    if (changed.has('index') && this.#at() !== this.index) {
      this.#scrollTo(this.index, changed.get('index') !== undefined);
    }
  }

  protected override firstUpdated(): void {
    this.#sync();
  }

  #offset(slide: HTMLElement): number {
    const track = this.#track!;
    const a = slide.getBoundingClientRect();
    const b = track.getBoundingClientRect();
    return isRtl(this) ? b.right - a.right : a.left - b.left;
  }

  /** The slide next to the start of the row. */
  #at(): number {
    const slides = this.#slides;
    const track = this.#track;
    if (!track || slides.length === 0) return 0;
    // At the end the last slides cannot reach the start.
    const rest = track.scrollWidth - track.clientWidth - Math.abs(track.scrollLeft);
    if (rest < 2 && track.scrollWidth > track.clientWidth + 2) return this.#last;
    const far = slides.map((slide) => Math.abs(this.#offset(slide) - 6));
    return far.indexOf(Math.min(...far));
  }

  #scrollTo(index: number, smooth: boolean): void {
    const slide = this.#slides[Math.max(0, Math.min(this.#last, index))];
    const track = this.#track;
    if (!slide || !track) return;
    const by = this.#offset(slide) - 6;
    this.#target = index;
    track.scrollBy({
      left: isRtl(this) ? -by : by,
      behavior: smooth && !isReduced(this) ? 'smooth' : 'instant',
    });
  }

  #go(index: number): void {
    if (index < 0 || index > this.#last || index === this.index) return;
    this.index = index;
    emit(this, 'bb-slide-change', { index });
  }

  readonly #onScroll = (): void => {
    window.clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => {
      const at = this.#at();
      const asked = this.#target === at;
      this.#target = undefined;
      if (at === this.index) return;
      this.index = at;
      if (!asked) emit(this, 'bb-slide-change', { index: at });
    }, 100);
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.target !== event.currentTarget) return;
    const step = logicalStep(event.key, isRtl(this));
    if (step === 0) return;
    event.preventDefault();
    this.#go(this.index + step);
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const last = this.#last;
    const arrow = (part: 'previous' | 'next', by: number, path: string) =>
      html`<button
        part=${part}
        class="arrow"
        type="button"
        aria-label=${this.t(part)}
        aria-disabled=${ifDefined(this.index + by < 0 || this.index + by > last ? 'true' : undefined)}
        data-testid=${testid(part)}
        @click=${() => this.#go(this.index + by)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>
      </button>`;
    return html`<section
      part="base"
      aria-roledescription="carousel"
      aria-label=${this.label || this.t('label')}
      data-testid=${testid('base')}
    >
      <div
        part="track"
        role="group"
        aria-label=${this.label || this.t('label')}
        tabindex="0"
        data-testid=${testid('track')}
        @scroll=${this.#onScroll}
        @keydown=${this.#onKeydown}
      >
        <slot @slotchange=${this.#sync}></slot>
      </div>
      ${
        last === 0 && !this.served
          ? nothing
          : html`<div part="controls" data-testid=${testid('controls')}>
              ${arrow('previous', -1, 'M15 5l-7 7 7 7')}
              <div part="dots" data-testid=${testid('dots')}>
                ${Array.from(
                  { length: last + 1 },
                  (_, i) =>
                    html`<button
                      class="dot"
                      type="button"
                      aria-label=${this.t('go').replace('{n}', String(i + 1))}
                      aria-current=${ifDefined(i === this.index ? 'true' : undefined)}
                      @click=${() => this.#go(i)}
                    ></button>`,
                )}
              </div>
              ${arrow('next', 1, 'M9 5l7 7-7 7')}
            </div>`
      }
    </section>`;
  }
}
