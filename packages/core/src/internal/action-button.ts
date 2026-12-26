import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from './base.js';
import { HostLabelMixin } from './host-label.js';
import { styles as buttonStyles } from '../components/button/button.styles.js';
import { lift } from '../motion/primitives/lift.js';
import { press } from '../motion/primitives/press.js';

import { styles } from './action-button.styles.js';

const ICONS: Record<string, string> = {
  loading: 'M12 3a9 9 0 1 0 9 9',
  complete: 'M5 12.5l4.5 4.5L19 7',
  invalid: 'M12 4L3 19h18L12 4zM12 10v4M12 16.5h.01',
};

/** How long the check mark stays. */
const REST = 2000;

/**
 * A button that does one thing by itself and shows how it went. Its label never changes, so the
 * button keeps its width; the icon, and a live region, tell the state.
 */
export abstract class ActionButton extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, lift, press, buttonStyles, styles];
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override properties = {
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    iconOnly: { type: Boolean, attribute: 'icon-only', reflect: true },
    _state: { state: true },
  };

  declare variant: 'solid' | 'ghost';
  declare size: 'sm' | 'md' | 'lg';
  declare disabled: boolean;
  declare iconOnly: boolean;
  declare _state: 'idle' | 'loading' | 'complete' | 'invalid';

  /** Path of the icon at rest. */
  protected abstract readonly icon: string;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.variant = 'solid';
    this.size = 'md';
    this.disabled = false;
    this.iconOnly = false;
    this._state = 'idle';
  }

  protected abstract act(): Promise<unknown>;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.#timer);
    if (this._state === 'complete') this._state = 'idle';
  }

  /** The check mark leaves by itself, an error stays until the next try. */
  protected show(state: ActionButton['_state']): void {
    clearTimeout(this.#timer);
    this._state = state;
    if (state === 'complete') this.#timer = setTimeout(() => (this._state = 'idle'), REST);
  }

  protected override willUpdate(_changed: PropertyValues<this>): void {
    this.setState(this._state);
  }

  readonly #click = (): void => {
    if (this._state !== 'loading') void this.act();
  };

  /** What is drawn behind the label. */
  protected renderBehind(): unknown {
    return nothing;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const busy = this._state === 'loading';
    const path = ICONS[this._state] ?? this.icon;
    const said = this._state === 'idle' || isServer ? '' : this.t(this._state);
    return html`<button
        part="base"
        type="button"
        ?disabled=${this.disabled}
        aria-label=${ifDefined(this.ariaLabel || undefined)}
        aria-disabled=${ifDefined(busy ? 'true' : undefined)}
        aria-busy=${ifDefined(busy ? 'true' : undefined)}
        data-testid=${testid('base')}
        @click=${this.#click}
      >
        ${this.renderBehind()}<span part="icon" data-testid=${testid('icon')}
          ><svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg></span
        ><span part="label" data-testid=${testid('label')}
          ><slot>${this.t('label')}</slot></span
        ></button
      ><span class="sr" role="status">${said}</span>`;
  }
}
