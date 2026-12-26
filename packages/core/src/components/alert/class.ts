import { html, nothing, svg } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitLifecycle } from '../../internal/events.js';
import { finishTransitions } from '../../motion/js/finish.js';

import { strings } from './alert.strings.js';
import { styles } from './alert.styles.js';

const ICONS: Record<string, string> = {
  info: 'M12 11v6M12 7.5v.01M12 3a9 9 0 100 18 9 9 0 000-18z',
  success: 'M5 12.5l4.5 4.5L19 7.5',
  warning: 'M12 8v5M12 17h.01M12 3l10 18H2L12 3z',
  error: 'M12 7v6M12 16.5v.01M8 3h8l5 5v8l-5 5H8l-5-5V8z',
};
const CLOSE = 'M6 6l12 12M18 6L6 18';

/**
 * A message that stays in the page, next to what it is about.
 * Sayfanın içinde, ilgili yerin yanında duran mesaj.
 *
 * @tag bb-alert
 * @summary Inline message with an icon, a heading, actions and an optional close button.
 * @state open | closed
 * @testid-part base icon heading close
 * @motion folds and fades when it is closed
 * @since 0.1.0
 * @slot - The message
 * @slot heading - Rich heading (replaces the `heading` attribute)
 * @slot action - Buttons or links beside the message
 * @csspart base - The box
 * @csspart icon - The colored field with the icon
 * @csspart heading - The heading
 * @csspart close - The close button
 * @fires {CustomEvent<undefined>} bb-close - The user closed the message; it is `hidden` now
 */
export class BbAlert extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    variant: { type: String, reflect: true },
    heading: { type: String, reflect: true },
    closable: { type: Boolean, reflect: true },
    live: { type: Boolean, reflect: true },
    hidden: { type: Boolean, reflect: true },
  };

  /** Kind of message: `info`, `success`, `warning` or `error`. */
  declare variant: 'info' | 'success' | 'warning' | 'error';
  /** Heading above the message. */
  declare heading: string;
  /** Shows a close button. */
  declare closable: boolean;
  /** Announces the message when it appears or changes; an error interrupts. */
  declare live: boolean;

  constructor() {
    super();
    this.variant = 'info';
    this.heading = '';
    this.closable = false;
    this.live = false;
  }

  protected override willUpdate(): void {
    this.setState(this.hidden ? 'closed' : 'open');
  }

  readonly #close = async (): Promise<void> => {
    if (this.hasAttribute('data-closing')) return;
    this.setAttribute('data-closing', '');
    await finishTransitions(this);
    this.hidden = true;
    this.removeAttribute('data-closing');
    emitLifecycle(this, 'bb-close');
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const role = this.live ? (this.variant === 'error' ? 'alert' : 'status') : undefined;
    const icon = (path: string) => svg`<path d=${path}></path>`;
    return html`<div class="fold">
      <div part="base" role=${ifDefined(role)} data-testid=${testid('base')}>
        <span part="icon" data-testid=${testid('icon')}
          ><svg viewBox="0 0 24 24" role="img" aria-label=${this.t(this.variant)}>
            ${icon(ICONS[this.variant] ?? ICONS['info']!)}
          </svg></span
        >
        <div class="content">
          <div class="text">
            <span part="heading" data-testid=${testid('heading')}
              ><slot name="heading">${this.heading}</slot></span
            >
            <slot></slot>
          </div>
          <slot name="action"></slot>
        </div>
        ${
          this.closable
            ? html`<button
                part="close"
                type="button"
                aria-label=${this.t('close')}
                data-testid=${testid('close')}
                @click=${this.#close}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">${icon(CLOSE)}</svg>
              </button>`
            : nothing
        }
      </div>
    </div>`;
  }
}
