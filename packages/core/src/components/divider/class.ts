import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { strings } from './divider.strings.js';
import { styles } from './divider.styles.js';

/**
 * A line between two groups of content, with or without a word in it.
 * İki bölümün arasına çizgi; istenirse ortasında bir sözcük.
 *
 * @tag bb-divider
 * @summary Horizontal or vertical separator with an optional label.
 * @state idle
 * @testid-part base
 * @motion none
 * @since 0.1.0
 * @csspart base - The line with its label
 * @cssprop --bb-divider-gap - Space on both sides of the line
 */
export class BbDivider extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String, reflect: true },
    orientation: { type: String, reflect: true },
    variant: { type: String, reflect: true },
  };

  /** A word in the line, for example "or". */
  declare label: string | undefined;
  /** Direction of the line: `horizontal` or `vertical`. */
  declare orientation: 'horizontal' | 'vertical';
  /** Look: `solid` or `dashed`. */
  declare variant: 'solid' | 'dashed';

  constructor() {
    super();
    this.label = undefined;
    this.orientation = 'horizontal';
    this.variant = 'solid';
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  override render() {
    return html`<div
      part="base"
      role="separator"
      aria-orientation=${ifDefined(this.orientation === 'vertical' ? 'vertical' : undefined)}
      aria-label=${ifDefined(this.label || undefined)}
      data-testid=${ifDefined(this.testIdFor('base'))}
    >
      ${this.label}
    </div>`;
  }
}
