import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { groupStyles, styles } from './footer.styles.js';

/**
 * A column of links in a `bb-footer`.
 *
 * @tag bb-footer-group
 * @summary Links of a footer under a small heading.
 * @state idle
 * @testid-part base label
 * @motion none
 * @since 0.1.0
 * @slot - The links
 * @csspart base - The group
 * @csspart label - The heading
 */
export class BbFooterGroup extends BonbonElement {
  static override styles = [BonbonElement.styles, groupStyles];
  static override properties = { label: { type: String } };

  /** The heading. */
  declare label: string;

  constructor() {
    super();
    this.label = '';
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<div part="base" role="group" aria-labelledby="label" data-testid=${testid('base')}>
      <div part="label" id="label" data-testid=${testid('label')}>${this.label}</div>
      <slot></slot>
    </div>`;
  }
}

/**
 * The end of a site: who made it, where to go next and the small print.
 *
 * @tag bb-footer
 * @summary Site footer with a logo, columns of links and a line of small print.
 * @state idle
 * @testid-part base brand groups legal
 * @motion none
 * @since 0.1.0
 * @slot - The `bb-footer-group` elements
 * @slot brand - Logo and a sentence about the site
 * @slot legal - Small print at the start of the last line
 * @slot end - End of the last line, such as links to other sites
 * @csspart base - The footer
 * @csspart brand - The place of the logo
 * @csspart groups - The columns
 * @csspart legal - The last line
 */
export class BbFooter extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];

  protected override willUpdate(): void {
    this.setState('idle');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<footer part="base" data-testid=${testid('base')}>
      <div class="top">
        <div part="brand" data-testid=${testid('brand')}><slot name="brand"></slot></div>
        <div part="groups" data-testid=${testid('groups')}><slot></slot></div>
      </div>
      <div part="legal" data-testid=${testid('legal')}>
        <div><slot name="legal"></slot></div>
        <div class="end"><slot name="end"></slot></div>
      </div>
    </footer>`;
  }
}
