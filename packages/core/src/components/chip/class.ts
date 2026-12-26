import { html, nothing, svg } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emit } from '../../internal/events.js';
import { finishTransitions } from '../../motion/js/finish.js';

import { strings } from './chip.strings.js';
import { styles } from './chip.styles.js';

const CLOSE = 'M6 6l12 12M18 6L6 18';

/**
 * A small piece of input or a filter that can be removed.
 * Kaldırılabilen küçük etiket: bir filtre ya da seçim.
 *
 * @tag bb-chip
 * @summary Pill with text, an optional icon and an optional remove button.
 * @state idle
 * @testid-part base remove
 * @motion shrinks and fades before `bb-remove`, cross turns on hover
 * @since 0.1.0
 * @slot - The text
 * @slot start - An icon or avatar before the text
 * @csspart base - The pill
 * @csspart remove - The remove button
 * @cssprop --bb-chip-block-size - Height of the chip
 * @fires {CustomEvent<undefined>} bb-remove - The user removed the chip; take it out of the page
 */
export class BbChip extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    removable: { type: Boolean, reflect: true },
  };

  /** Look: `accent` or `neutral`. */
  declare variant: 'accent' | 'neutral';
  /** Size: `sm` or `md`. */
  declare size: 'sm' | 'md';
  /** Shows a remove button. */
  declare removable: boolean;

  constructor() {
    super();
    this.variant = 'accent';
    this.size = 'md';
    this.removable = false;
  }

  get #button(): HTMLElement | null {
    return this.renderRoot.querySelector('button');
  }

  override focus(options?: FocusOptions): void {
    this.#button?.focus(options);
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  /** The next removable chip beside this one, or the one before it. */
  #neighbor(): BbChip | undefined {
    const chips = [...(this.parentElement?.children ?? [])].filter(
      (el): el is BbChip =>
        el instanceof BbChip && el.removable && (el === this || !el.hasAttribute('data-removing')),
    );
    const at = chips.indexOf(this);
    return chips[at + 1] ?? chips[at - 1];
  }

  /**
   * The page owns its elements, frameworks above all, so the chip only plays its exit and asks.
   * It comes back when nobody takes it out.
   */
  readonly #remove = async (): Promise<void> => {
    if (this.hasAttribute('data-removing')) return;
    const focused = this.shadowRoot?.activeElement != null;
    this.setAttribute('data-removing', '');
    await finishTransitions(this);
    // Not before: the second press of a double click would take the focus away again.
    if (focused) this.#neighbor()?.focus();
    emit(this, 'bb-remove');
    // Frameworks take it out a moment later.
    setTimeout(() => this.removeAttribute('data-removing'), 100);
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    event.preventDefault();
    void this.#remove();
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<span part="base" data-testid=${testid('base')}
      ><slot name="start"></slot><span class="text" id="text"><slot></slot></span>${
        this.removable
          ? html`<button
              part="remove"
              id="remove"
              type="button"
              aria-label=${this.t('remove')}
              aria-labelledby="remove text"
              data-testid=${testid('remove')}
              @click=${this.#remove}
              @keydown=${this.#onKeydown}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${CLOSE}></path>`}</svg>
            </button>`
          : nothing
      }</span
    >`;
  }
}
