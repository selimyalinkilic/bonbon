import { html, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';

import { BonbonElement } from '../../internal/base.js';
import { formatMeasure } from '../../internal/intl.js';
import { fitStep } from '../../internal/number.js';

import { strings } from './compare.strings.js';
import { styles } from './compare.styles.js';

/**
 * Two pictures on top of each other with a divider to drag, for a before and an after.
 *
 * @tag bb-compare
 * @summary Before and after of a picture with a divider that is dragged or moved with the keys.
 * @state idle
 * @testid-part base input divider handle before after
 * @motion lift(handle), press(handle)
 * @since 0.1.0
 * @model value (input, change)
 * @slot before - Picture on the left
 * @slot after - Picture on the right; it gives the size
 * @csspart base - The frame
 * @csspart input - The native range input (transparent, on top of the pictures)
 * @csspart divider - The line between the pictures
 * @csspart handle - The round handle on the line
 * @csspart before - Name of the left picture
 * @csspart after - Name of the right picture
 * @fires {Event} input - The user moved the divider
 * @fires {Event} change - The user let the divider go, or moved it with a key
 */
export class BbCompare extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override properties = {
    value: { type: Number },
    label: { type: String },
    beforeLabel: { type: String, attribute: 'before-label' },
    afterLabel: { type: String, attribute: 'after-label' },
  };

  /** How much of the left picture is seen, in percent. */
  declare value: number;
  /** Accessible name. */
  declare label: string;
  /** Name shown on the left picture. */
  declare beforeLabel: string;
  /** Name shown on the right picture. */
  declare afterLabel: string;

  constructor() {
    super();
    this.value = 50;
    this.label = '';
    this.beforeLabel = '';
    this.afterLabel = '';
  }

  protected override willUpdate(): void {
    this.setState('idle');
    this.value = fitStep(this.value, 0, 100, 1);
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    // Not a `style` attribute in the template: a strict Content Security Policy blocks those.
    this.renderRoot
      .querySelector<HTMLElement>('[part~="base"]')
      ?.style.setProperty('--_at', `${this.value}%`);
  }

  readonly #onInput = (event: Event): void => {
    this.value = Number((event.target as HTMLInputElement).value);
  };

  readonly #onChange = (): void => {
    // The native `change` event does not cross the shadow boundary.
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    // Pictures do not turn around in a right-to-left page, so neither does what lies on them.
    return html`<div part="base" dir="ltr" data-testid=${testid('base')}>
      <div class="after"><slot name="after"></slot></div>
      <div class="before"><slot name="before"></slot></div>
      <span part="before" class="tag" data-testid=${testid('before')}>${this.beforeLabel}</span>
      <span part="after" class="tag" data-testid=${testid('after')}>${this.afterLabel}</span>
      <input
        part="input"
        type="range"
        min="0"
        max="100"
        .value=${live(String(this.value))}
        aria-label=${this.label || this.t('label')}
        aria-valuetext=${formatMeasure(this.value, this.language, 'percent')}
        data-testid=${testid('input')}
        @input=${this.#onInput}
        @change=${this.#onChange}
      />
      <span part="divider" data-testid=${testid('divider')}
        ><span part="handle" data-testid=${testid('handle')}
          ><svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 7l-5 5 5 5M15 7l5 5-5 5"></path></svg></span
      ></span>
    </div>`;
  }
}
