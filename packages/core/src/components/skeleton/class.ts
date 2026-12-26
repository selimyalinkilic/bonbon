import { html, isServer } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { isReduced } from '../../motion/js/env.js';

import { strings } from './skeleton.strings.js';
import { styles } from './skeleton.styles.js';

/**
 * The shape of content that is still loading.
 * Yüklenmekte olan içeriğin yerini tutan şekil.
 *
 * @tag bb-skeleton
 * @summary Placeholder for loading content: lines of text, a circle or a block, with a slow shimmer.
 * @state loading
 * @testid-part base
 * @motion a band of the accent sweeps over it; still under reduced motion and off screen
 * @since 0.1.0
 * @csspart base - The shape, or the lines of text
 */
export class BbSkeleton extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    shape: { type: String, reflect: true },
    lines: { type: Number, reflect: true },
  };

  /** Shape: `text`, `circle` or `block`; set the size with CSS on the element. */
  declare shape: 'text' | 'circle' | 'block';
  /** Lines of text; the last of several is shorter. */
  declare lines: number;

  #observer: IntersectionObserver | undefined;

  constructor() {
    super();
    this.shape = 'text';
    this.lines = 1;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer) return;
    this.setAttribute('aria-hidden', 'true');
    this.#observer = new IntersectionObserver((entries) => {
      this.toggleAttribute('data-offscreen', !entries.at(-1)?.isIntersecting || isReduced(this));
    });
    this.#observer.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  protected override willUpdate(): void {
    this.setState('loading');
  }

  override render() {
    const count = this.shape === 'text' ? Math.max(1, Math.floor(this.lines) || 1) : 1;
    return html`<div part="base" data-testid=${ifDefined(this.testIdFor('base'))}>
      ${Array.from({ length: count }, () => html`<div class="bone"></div>`)}
    </div>`;
  }
}
