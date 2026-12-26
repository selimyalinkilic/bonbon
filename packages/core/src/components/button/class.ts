import { html, isServer, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { lift } from '../../motion/primitives/lift.js';
import { pop } from '../../motion/primitives/pop.js';
import { press } from '../../motion/primitives/press.js';
import '../loading-dots/index.js';

import { strings } from './button.strings.js';
import { styles } from './button.styles.js';

/** `pressed` is `null` for a plain button, `true`/`false` for a toggle (`pressed` / `pressed="false"`). */
const pressedConverter = {
  fromAttribute: (value: string | null): boolean | null =>
    value === null ? null : value !== 'false',
  toAttribute: (value: boolean | null): string | null =>
    value === null ? null : value ? 'true' : 'false',
};

/**
 * A button with a hard shadow that sinks when pressed; renders a link when `href` is set.
 * Basınca gölgesine çöken, sert gölgeli düğme: bir eylemi tek kelimeyle söyler.
 *
 * @tag bb-button
 * @summary Button, link-button or toggle with solid, ghost and danger looks.
 * @state idle | loading
 * @testid-part base label start end spinner
 * @motion press, lift, pop(spinner)
 * @since 0.1.0
 * @attr {string} name - Form field name; with `type="submit"` the `value` is sent under it (from FormControlMixin)
 * @attr {boolean} disabled - Disables the button; a link loses its href (from FormControlMixin)
 * @slot - Visible label (a verb, no emoji)
 * @slot start - Icon before the label
 * @slot end - Icon after the label
 * @csspart base - The native button or link
 * @csspart label - The label wrapper
 * @csspart start - Wrapper of the start slot
 * @csspart end - Wrapper of the end slot
 * @csspart spinner - The loading dots shown while loading
 * @cssprop --bb-button-padding-block - Block padding of the base
 * @cssprop --bb-button-padding-inline - Inline padding of the base
 * @cssprop --bb-button-font-size - Font size of the label
 */
export class BbButton extends FormControlMixin(HostLabelMixin(BonbonElement)) {
  static override styles = [BonbonElement.styles, lift, press, pop, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties = {
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    type: { type: String, reflect: true },
    href: { type: String, reflect: true },
    download: { type: String },
    loading: { type: Boolean, reflect: true },
    pressed: { converter: pressedConverter, reflect: true },
    value: { type: String },
  };

  /** Look of the button: `solid`, `ghost` or `danger`. */
  declare variant: 'solid' | 'ghost' | 'danger';
  /** Size: `sm`, `md` or `lg`. */
  declare size: 'sm' | 'md' | 'lg';
  /** Behavior inside a form: `button`, `submit` or `reset`. */
  declare type: 'button' | 'submit' | 'reset';
  /** When set, a native link is rendered instead of a button. */
  declare href: string;
  /** With `href`: save the file instead of opening it, under this name when one is given. */
  declare download: string | undefined;
  /** Shows the loading dots, keeps focus, and blocks activation. */
  declare loading: boolean;
  /** Toggle state: unset for a plain button, `true` or `false` for a toggle button. */
  declare pressed: boolean | null;
  /** Value submitted under `name` when this button submits its form. */
  declare value: string;

  constructor() {
    super();
    this.variant = 'solid';
    this.size = 'md';
    this.type = 'button';
    this.href = '';
    this.loading = false;
    this.pressed = null;
    this.value = '';
    if (!isServer) {
      // Capture phase on the host: runs before any consumer listener and can cancel the click.
      this.addEventListener('click', this.#guard, true);
      this.addEventListener('click', this.#activate);
    }
  }

  readonly #guard = (event: Event): void => {
    if (this.disabled || this.loading) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  readonly #activate = (event: Event): void => {
    if (event.defaultPrevented) return;
    if (this.pressed !== null) this.pressed = !this.pressed;
    if (this.href) return;
    const form = this.form;
    if (!form) return;
    if (this.type === 'submit') {
      if (this.name) this.setFormValue(this.value);
      try {
        form.requestSubmit();
      } finally {
        this.setFormValue(null);
      }
    } else if (this.type === 'reset') {
      form.reset();
    }
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('loading')) this.setState(this.loading ? 'loading' : 'idle');
    if (changed.has('pressed')) {
      if (this.pressed === null) this.removeAttribute('data-pressed');
      else this.setAttribute('data-pressed', this.pressed ? 'on' : 'off');
    }
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const inner = html`<span part="start" data-testid=${testid('start')}
        ><slot name="start"></slot></span
      ><span part="label" data-testid=${testid('label')}><slot></slot></span
      ><span part="end" data-testid=${testid('end')}><slot name="end"></slot></span> ${
        this.loading
          ? // Presentational: busy is announced by aria-busy on the base, not by a nested status.
            html`<bb-loading-dots
              class="pop"
              part="spinner"
              aria-hidden="true"
              size=${this.size === 'lg' ? 'md' : 'sm'}
              label=${this.t('loading')}
              data-testid=${testid('spinner')}
            ></bb-loading-dots>`
          : nothing
      }`;
    const busy = this.loading ? 'true' : undefined;

    if (this.href) {
      const inert = this.disabled;
      return html`<a
        part="base"
        href=${ifDefined(inert ? undefined : this.href)}
        download=${ifDefined(this.download)}
        aria-label=${ifDefined(this.ariaLabel || undefined)}
        role=${ifDefined(inert ? 'link' : undefined)}
        aria-disabled=${ifDefined(inert || this.loading ? 'true' : undefined)}
        aria-busy=${ifDefined(busy)}
        data-testid=${testid('base')}
        >${inner}</a
      >`;
    }
    return html`<button
      part="base"
      type="button"
      ?disabled=${this.disabled}
      aria-label=${ifDefined(this.ariaLabel || undefined)}
      aria-disabled=${ifDefined(this.loading ? 'true' : undefined)}
      aria-busy=${ifDefined(busy)}
      aria-pressed=${ifDefined(this.pressed === null ? undefined : String(this.pressed))}
      data-testid=${testid('base')}
    >
      ${inner}
    </button>`;
  }
}
