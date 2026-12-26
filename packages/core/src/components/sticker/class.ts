import { html, isServer, svg } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { SHAPES } from './shapes.js';
import { strings } from './sticker.strings.js';
import { styles } from './sticker.styles.js';

/**
 * A pastel shape stuck on the page, with a word on it or alone.
 * Sayfaya yapıştırılmış renkli şekil: üstünde bir söz ya da tek başına.
 *
 * @tag bb-sticker
 * @summary Decorative shape with a hard shadow, a tilt and room for a short text.
 * @state idle
 * @testid-part base
 * @motion tilts to the other side under the pointer; `spin` turns the shape slowly
 * @since 0.1.0
 * @slot - A short text or an icon
 * @csspart base - The box of the shape
 * @cssprop --bb-sticker-size - Width and height
 * @cssprop --bb-sticker-tilt - Angle, `-8deg` by default
 */
export class BbSticker extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    shape: { type: String, reflect: true },
    size: { type: String, reflect: true },
    spin: { type: Boolean, reflect: true },
  };

  /** Shape: `burst`, `flower`, `seal`, `star`, `sparkle`, `heart`, `bolt`, `cloud` or `circle`. */
  declare shape:
    'burst' | 'flower' | 'seal' | 'star' | 'sparkle' | 'heart' | 'bolt' | 'cloud' | 'circle';
  /** Size: `sm`, `md` or `lg`. */
  declare size: 'sm' | 'md' | 'lg';
  /** The shape turns slowly behind the text. */
  declare spin: boolean;

  #observer: IntersectionObserver | undefined;

  constructor() {
    super();
    this.shape = 'burst';
    this.size = 'md';
    this.spin = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer || typeof IntersectionObserver === 'undefined') return;
    // Nothing turns where nobody sees it.
    this.#observer = new IntersectionObserver((entries) =>
      this.toggleAttribute('data-paused', !entries.at(-1)!.isIntersecting),
    );
    this.#observer.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  override render() {
    const d = SHAPES[this.shape] ?? SHAPES.burst;
    const shape = (name: string) =>
      html`<svg class=${name} viewBox="0 0 100 100" aria-hidden="true">
        ${svg`<path d=${d}></path>`}
      </svg>`;
    return html`<span part="base" data-testid=${ifDefined(this.testIdFor('base'))}
      >${shape('shadow')}${shape('shape')}<span class="text"><slot></slot></span
    ></span>`;
  }
}
