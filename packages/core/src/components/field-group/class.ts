import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { styles } from './field-group.styles.js';

/**
 * Fields that belong together, under one label and with one message.
 *
 * @tag bb-field-group
 * @summary Group of form fields with a label, a description, an error for all of them and columns.
 * @state valid | invalid
 * @testid-part base label description fields error
 * @motion the error slides in
 * @since 0.1.0
 * @slot - The fields
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot description - Helper text (replaces the `description` attribute)
 * @csspart base - The group
 * @csspart label - The label
 * @csspart description - The helper text
 * @csspart fields - The grid of the fields
 * @csspart error - The live region with the error message
 * @cssprop --bb-field-group-min - Narrowest a column may be before the fields go below each other
 */
export class BbFieldGroup extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override properties = {
    label: { type: String },
    description: { type: String },
    error: { type: String },
    columns: { type: Number, reflect: true },
    framed: { type: Boolean, reflect: true },
  };

  /** Name of the group. */
  declare label: string;
  /** Helper text below the label. */
  declare description: string;
  /** Message about the fields together, for example that one of them is needed. */
  declare error: string;
  /** Fields next to each other where there is room, 1 to 4. */
  declare columns: number;
  /** Draws a box around the group. */
  declare framed: boolean;

  constructor() {
    super();
    this.label = '';
    this.description = '';
    this.error = '';
    this.columns = 1;
    this.framed = false;
  }

  protected override willUpdate(): void {
    this.setState(this.error ? 'invalid' : 'valid');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<div
      part="base"
      role="group"
      aria-labelledby="label"
      aria-describedby="description error"
      data-testid=${testid('base')}
    >
      <div class="head">
        <div part="label" id="label" data-testid=${testid('label')}>
          <slot name="label">${this.label}</slot>
        </div>
        <div part="description" id="description" data-testid=${testid('description')}>
          <slot name="description">${this.description}</slot>
        </div>
      </div>
      <div part="fields" data-testid=${testid('fields')}><slot></slot></div>
      <div part="error" id="error" aria-live="polite" data-testid=${testid('error')}>
        ${this.error ? html`<span class="message">${this.error}</span>` : ''}
      </div>
    </div>`;
  }
}
