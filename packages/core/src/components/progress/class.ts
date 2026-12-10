import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { closestLang } from '../../internal/i18n.js';
import { formatNumber } from '../../internal/intl.js';
import { celebrate } from '../../motion/js/index.js';

import { strings } from './progress.strings.js';
import { styles } from './progress.styles.js';

/**
 * A progress bar or ring with an indeterminate candy-stripe mode.
 * Bir işlemin ne kadarının bittiğini gösteren çubuk ya da halka: %100'de küçük bir pop oynar.
 *
 * @tag bb-progress
 * @summary Determinate or indeterminate progress bar and ring with a completion pop.
 * @state loading | complete | indeterminate
 * @testid-part track fill value
 * @motion fill width spring, candy-stripe drift, complete pop, optional celebrate
 * @since 0.1.0
 * @slot label - Visible label (overrides the `label` attribute)
 * @csspart track - The bar track (or the ring graphic)
 * @csspart fill - The filled part
 * @csspart value - The visible percentage text
 * @cssprop --bb-progress-height - Bar thickness
 * @cssprop --bb-progress-size - Ring diameter
 * @attr {string} data-value - Rounded percentage, reflected on the host
 */
export class BbProgress extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    value: { type: Number },
    max: { type: Number },
    indeterminate: { type: Boolean, reflect: true },
    label: { type: String },
    showValue: { type: Boolean, attribute: 'show-value', reflect: true },
    variant: { type: String, reflect: true },
    celebrate: { type: Boolean },
    _slotLabel: { state: true },
    _announce: { state: true },
  };

  /** Current value, between 0 and `max`. */
  declare value: number;
  /** Value that means done. */
  declare max: number;
  /** Unknown duration: stripes drift and no value is exposed. */
  declare indeterminate: boolean;
  /** Accessible name; the `label` slot overrides it visually. */
  declare label: string;
  /** Shows the percentage as text. */
  declare showValue: boolean;
  /** Shape: `bar` or `ring`. */
  declare variant: 'bar' | 'ring';
  /** Plays a confetti burst when the value reaches `max`. */
  declare celebrate: boolean;
  declare _slotLabel: string;
  declare _announce: string;

  #ownedLabel = false;
  #observer: IntersectionObserver | undefined;

  constructor() {
    super();
    this.value = 0;
    this.max = 100;
    this.indeterminate = false;
    this.label = '';
    this.showValue = false;
    this.variant = 'bar';
    this.celebrate = false;
    this._slotLabel = '';
    this._announce = '';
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

  get #max(): number {
    return Number.isFinite(this.max) && this.max > 0 ? this.max : 100;
  }

  get #clamped(): number {
    const v = Number.isFinite(this.value) ? this.value : 0;
    return Math.min(this.#max, Math.max(0, v));
  }

  get #percent(): number {
    return Math.round((this.#clamped / this.#max) * 100);
  }

  get #complete(): boolean {
    return !this.indeterminate && this.#clamped >= this.#max;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.setState(this.indeterminate ? 'indeterminate' : this.#complete ? 'complete' : 'loading');
    if (this.indeterminate) this.removeAttribute('data-value');
    else this.setAttribute('data-value', String(this.#percent));
    if (isServer) return;
    // The role is set on the client only: server output stays free of redundant ARIA.
    this.setAttribute('role', 'progressbar');
    this.setAttribute('aria-valuemin', '0');
    this.setAttribute('aria-valuemax', String(this.#max));
    if (this.indeterminate) {
      this.removeAttribute('aria-valuenow');
      this.setAttribute('aria-valuetext', this.t('loading'));
    } else {
      this.setAttribute('aria-valuenow', String(this.#clamped));
      this.setAttribute(
        'aria-valuetext',
        formatNumber(this.#clamped / this.#max, this.#lang, { style: 'percent' }),
      );
    }
    const name = this.label || this._slotLabel;
    if (name) {
      this.setAttribute('aria-label', name);
      this.#ownedLabel = true;
    } else if (this.#ownedLabel) {
      this.removeAttribute('aria-label');
      this.#ownedLabel = false;
    }
    this.style.setProperty('--_pct', String(this.indeterminate ? 100 : this.#percent));
    if (changed.has('value') || changed.has('max') || changed.has('indeterminate')) {
      const was = changed.get('value') as number | undefined;
      const justDone = this.hasUpdated && this.#complete && was !== undefined && was < this.#max;
      this._announce = justDone ? this.t('complete') : '';
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (
      !isServer &&
      this.celebrate &&
      this._announce &&
      (changed.has('value') || changed.has('max'))
    ) {
      const fill = this.shadowRoot?.querySelector('[part~="track"]');
      if (fill) void celebrate(fill);
    }
  }

  #onLabelSlot = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    this._slotLabel = slot
      .assignedNodes({ flatten: true })
      .map((n) => n.textContent ?? '')
      .join(' ')
      .trim();
  };

  get #lang(): string {
    return isServer ? 'tr' : closestLang(this);
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const ring = this.variant === 'ring';
    const shown = this.indeterminate
      ? nothing
      : formatNumber(this.#percent / 100, this.#lang, { style: 'percent' });
    const value = this.showValue
      ? html`<span part="value" aria-hidden="true" data-testid=${testid('value')}>${shown}</span>`
      : nothing;
    const label = html`<span class="label"
      ><slot name="label" @slotchange=${this.#onLabelSlot}>${this.label}</slot></span
    >`;
    const graphic = ring
      ? html`<span part="track" class="ring" data-testid=${testid('track')}
          >${svg`<svg viewBox="0 0 36 36" aria-hidden="true" focusable="false">
            <circle class="outline" cx="18" cy="18" r="13"></circle>
            <circle class="bg" cx="18" cy="18" r="13"></circle>
            <circle part="fill" class="arc" cx="18" cy="18" r="13" pathLength="100"
              data-testid=${testid('fill')}></circle>
          </svg>`}${value}</span
        >`
      : html`<span part="track" data-testid=${testid('track')}
          ><span part="fill" data-testid=${testid('fill')}></span
        ></span>`;
    const hasHead = Boolean(this.label || this._slotLabel) || (this.showValue && !ring);
    return html`<div class=${hasHead ? 'head has-head' : 'head'}>
        ${label}${ring ? nothing : value}
      </div>
      ${graphic}<span class="sr" aria-live="polite">${this._announce}</span>`;
  }
}
