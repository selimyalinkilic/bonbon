import { html, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emit } from '../../internal/events.js';
import { press } from '../../motion/primitives.js';

import { strings } from './{{name}}.strings.js';
import { styles } from './{{name}}.styles.js';

/**
 * A {{name}} element, generated from the component template.
 *
 * @tag {{tag}}
 * @summary Starting point for {{tag}}; replace this summary.
 * @state idle | active
 * @testid-part base label
 * @motion press
 * @since 0.1.0
 * @slot - Content of the element
 * @csspart base - The main inner element
 * @csspart label - The visible label
 * @cssprop --bb-{{name}}-padding - Inner padding
 * @fires {CustomEvent<{ active: boolean }>} bb-toggle - Fired when the user activates the element
 */
export class Bb{{Name}} extends BonbonElement {
  static override styles = [BonbonElement.styles, press, styles];
  static override strings = strings;
  static override properties = {
    active: { type: Boolean, reflect: true },
  };

  /** Whether the element is active. */
  declare active: boolean;

  constructor() {
    super();
    this.active = false;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('active')) this.setState(this.active ? 'active' : 'idle');
  }

  #toggle(): void {
    this.active = !this.active;
    emit(this, 'bb-toggle', { active: this.active });
  }

  override render() {
    return html`<button
      part="base"
      type="button"
      aria-pressed=${this.active ? 'true' : 'false'}
      data-testid=${ifDefined(this.testIdFor('base'))}
      @click=${this.#toggle}
    >
      <span part="label" data-testid=${ifDefined(this.testIdFor('label'))}><slot></slot></span>
    </button>`;
  }
}
