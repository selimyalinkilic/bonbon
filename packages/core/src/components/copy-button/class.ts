import { ActionButton } from '../../internal/action-button.js';
import { emit } from '../../internal/events.js';

import { strings } from './copy-button.strings.js';

/**
 * Copies a text to the clipboard and says that it did.
 *
 * @tag bb-copy-button
 * @summary Button that copies its value, or the text of another element, and answers with a check mark.
 * @state idle | complete | invalid
 * @testid-part base icon label
 * @motion press, lift; the check mark lands with a small spring
 * @since 0.1.0
 * @attr {'solid' | 'ghost'} variant - Look: `solid` or `ghost`
 * @attr {'sm' | 'md' | 'lg'} size - Size: `sm`, `md` or `lg`
 * @attr {boolean} disabled - Turns the button off
 * @attr {boolean} icon-only - Shows the icon alone; the label stays its name
 * @slot - Label; "Copy" when it is empty
 * @csspart base - The native button
 * @csspart icon - The icon, which changes with the state
 * @csspart label - The label
 * @fires {CustomEvent<{ value: string }>} bb-copy - The text is on the clipboard
 * @fires {CustomEvent<{ error: unknown }>} bb-error - The browser did not allow it
 */
export class BbCopyButton extends ActionButton {
  static override strings = strings;
  static override properties = {
    ...ActionButton.properties,
    value: { type: String },
    from: { type: String },
  };

  /** The text to copy. */
  declare value: string;
  /** Id of an element to copy from when there is no `value`: what is typed into it, or its text. */
  declare from: string;

  protected override readonly icon =
    'M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2';

  constructor() {
    super();
    this.value = '';
    this.from = '';
  }

  #text(): string {
    if (this.value || !this.from) return this.value;
    const target = (this.getRootNode() as Document | ShadowRoot).getElementById(this.from);
    const typed = (target as { value?: unknown } | null)?.value;
    return typeof typed === 'string' ? typed : (target?.textContent ?? '').trim();
  }

  protected override async act(): Promise<void> {
    const value = this.#text();
    try {
      // Browsers have no clipboard on pages without https.
      await navigator.clipboard.writeText(value);
      this.show('complete');
      emit(this, 'bb-copy', { value });
    } catch (error) {
      this.show('invalid');
      emit(this, 'bb-error', { error });
    }
  }

  /** Copy now, as a click does. */
  copy(): Promise<void> {
    return this.act();
  }
}
