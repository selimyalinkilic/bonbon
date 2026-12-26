import { html, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';

import { emitChange } from '../../internal/events.js';
import '../chip/index.js';
import { BbInput } from '../input/class.js';

import { strings } from './tag-input.strings.js';
import { styles } from './tag-input.styles.js';

const split = (text: string): string[] => [
  ...new Set(
    text
      .split(/[,\n]/)
      .map((tag) => tag.replace(/\s+/g, ' ').trim())
      .filter(Boolean),
  ),
];

/**
 * A field for several short texts; each one becomes a chip.
 * Birden çok kısa metin için alan: her biri bir etikete dönüşür.
 *
 * @tag bb-tag-input
 * @summary Text input that collects tags, email addresses or keywords as removable chips.
 * @state valid | invalid
 * @testid-part field label control input description error start end clear tags
 * @motion a new tag pops in, a removed one shrinks away, field lift on focus, error shake
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the field (from FormControlMixin)
 * @attr {boolean} required - The field must not be empty (from FormControlMixin)
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot description - Helper text (replaces the `description` attribute)
 * @slot error - Rich error content, shown in the error live region (the `error` attribute marks the field invalid)
 * @slot start - Content before the text, such as an icon
 * @slot end - Content after the text, before the buttons
 * @csspart field - The bordered box around the control
 * @csspart label - The label
 * @csspart control - The wrapper of the native input
 * @csspart input - The native input
 * @csspart description - The helper text
 * @csspart error - The live region with the error message
 * @csspart start - The start content
 * @csspart end - The end content
 * @csspart clear - The clear button
 * @csspart tags - The group of chips
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user committed the value
 * @fires {CustomEvent<undefined>} bb-clear - The user pressed the clear button
 */
export class BbTagInput extends BbInput {
  static override styles = [...BbInput.styles, styles];
  static override strings = strings;
  static override properties = {
    max: { type: Number, reflect: true },
    _draft: { state: true },
    _said: { state: true },
  };

  /** Most tags it takes (0 = no limit). */
  declare max: number;
  /** The text that is no tag yet. */
  declare _draft: string;
  declare _said: string;

  constructor() {
    super();
    this.max = 0;
    this._draft = '';
    this._said = '';
  }

  /** The tags of `value`, which holds them with commas between. */
  get tags(): string[] {
    return split(this.value);
  }

  protected override get kind(): BbInput['type'] {
    return 'text';
  }

  protected override get shown(): string {
    return this._draft;
  }

  /** One entry per tag under the same name, like a multiple select. */
  protected override formValue(): string | FormData {
    const data = new FormData();
    if (this.name) for (const tag of this.tags) data.append(this.name, tag);
    return data;
  }

  #set(tags: string[], said: string): void {
    this.value = tags.join(',');
    this._said = said;
    this.syncForm();
    emitChange(this);
  }

  #add(text: string): void {
    const before = this.tags;
    const wanted = split([...before, text].join(','));
    const tags = this.max > 0 ? wanted.slice(0, Math.max(this.max, before.length)) : wanted;
    const added = tags.slice(before.length);
    if (added.length > 0) this.#set(tags, this.t('added').replace('{tag}', added.join(', ')));
  }

  #remove(tag: string): void {
    this.#set(
      this.tags.filter((other) => other !== tag),
      this.t('removed').replace('{tag}', tag),
    );
  }

  protected override read(input: HTMLInputElement, event: Event): string {
    // Writing a tag is no input of the host; adding it is.
    event.stopPropagation();
    const text = input.value;
    const end = Math.max(text.lastIndexOf(','), text.lastIndexOf('\n'));
    this._draft = text.slice(end + 1);
    if (end >= 0) {
      input.value = this._draft;
      this.#add(text.slice(0, end));
    }
    return this.value;
  }

  /** Leaving the field with a text in it adds that too. */
  protected override onChange(): void {
    this._touched = true;
    this.#finish();
  }

  #finish(): void {
    const text = this._draft;
    this._draft = '';
    this.#add(text);
  }

  protected override onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    if (event.isComposing || target.localName !== 'input') return;
    if (event.key === 'Enter' && this._draft.trim() !== '') {
      event.preventDefault();
      this.#finish();
    } else if (event.key === 'Backspace' && this._draft === '' && !this.readonly) {
      const last = this.tags.at(-1);
      if (last && !event.repeat) this.#remove(last);
    } else super.onKeydown(event);
  }

  readonly #onRemove = (event: Event): void => {
    event.stopPropagation();
    const chip = event.currentTarget as HTMLElement;
    // The last one takes the focus with it.
    if (this.tags.length === 1) this.focus();
    this.#remove(chip.dataset['tag']!);
  };

  protected override renderStart(): TemplateResult {
    const { tags } = this;
    return html`${super.renderStart()}<span
        part="tags"
        role="group"
        aria-label=${this.t('tags')}
        data-testid=${this.testid('tags')}
        >${repeat(
          tags,
          (tag) => tag,
          (tag) =>
            html`<bb-chip
              size="sm"
              data-tag=${tag}
              ?removable=${!this.disabled && !this.readonly}
              @bb-remove=${this.#onRemove}
              >${tag}</bb-chip
            >`,
        )}</span
      ><span class="sr" role="status">${this._said}</span>`;
  }
}
