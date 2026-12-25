import { html, isServer } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { strings } from './loading-dots.strings.js';
import { styles } from './loading-dots.styles.js';

/**
 * Three pastel dots that hop in turn while something loads.
 * Üç pastel nokta sırayla zıplar; bir işlemin sürdüğünü sessizce söyler.
 *
 * @tag bb-loading-dots
 * @summary Loading indicator with a visually hidden status label.
 * @state loading
 * @testid-part dot-1 dot-2 dot-3
 * @motion hop
 * @since 0.1.0
 * @csspart dot - Each of the three dots
 * @csspart dot-1 - The first dot
 * @csspart dot-2 - The second dot
 * @csspart dot-3 - The third dot
 * @cssprop --bb-loading-dots-1 - Fill of the first dot (defaults to the accent)
 * @cssprop --bb-loading-dots-2 - Fill of the second dot
 * @cssprop --bb-loading-dots-3 - Fill of the third dot
 */
export class BbLoadingDots extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    size: { type: String, reflect: true },
    label: { type: String },
  };

  /** Dot size: `sm`, `md` or `lg`. */
  declare size: 'sm' | 'md' | 'lg';
  /** Status text for assistive technology; empty uses the built-in "Loading" in the closest `lang`. */
  declare label: string;

  #observer: IntersectionObserver | undefined;

  constructor() {
    super();
    this.size = 'md';
    this.label = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!isServer && typeof IntersectionObserver !== 'undefined') {
      this.#observer = new IntersectionObserver((entries) => {
        const last = entries[entries.length - 1];
        if (last) this.toggleAttribute('data-offscreen', !last.isIntersecting);
      });
      this.#observer.observe(this);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.#observer = undefined;
  }

  protected override willUpdate(): void {
    this.setState('loading');
  }

  override render() {
    return html`<span class="dots" role="status">
      <span part="dot dot-1" data-testid=${ifDefined(this.testIdFor('dot-1'))}></span>
      <span part="dot dot-2" data-testid=${ifDefined(this.testIdFor('dot-2'))}></span>
      <span part="dot dot-3" data-testid=${ifDefined(this.testIdFor('dot-3'))}></span>
      <span class="sr">${this.label || this.t('label')}</span>
    </span>`;
  }
}
