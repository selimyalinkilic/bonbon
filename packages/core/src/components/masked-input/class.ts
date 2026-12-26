import { html, type TemplateResult } from 'lit';

import { editMask } from '../../internal/mask.js';
import { BbInput } from '../input/class.js';

import { cardBrand, FORMATS, maskFormat, type Format } from './formats.js';
import { strings } from './masked-input.strings.js';
import { styles } from './masked-input.styles.js';

/**
 * A text field that writes its value in a format while you type: a card number, an IBAN or a mask.
 * Yazarken biçimlenen alan: kart numarası, son kullanma tarihi, IBAN ya da kendi kalıbın.
 *
 * @tag bb-masked-input
 * @summary Text input for card numbers, expiry dates, security codes, IBANs and custom masks, with a check of the number.
 * @state valid | invalid
 * @testid-part field label control input description error start end clear brand
 * @motion card network pops in, field lift on focus, error shake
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
 * @csspart brand - The name of the card network
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user committed the value
 * @fires {CustomEvent<undefined>} bb-clear - The user pressed the clear button
 */
export class BbMaskedInput extends BbInput {
  static override styles = [...BbInput.styles, styles];
  static override strings = strings;
  static override properties = {
    format: { type: String, reflect: true },
    mask: { type: String },
  };

  /** Known format: `card`, `expiry`, `cvc` or `iban`. */
  declare format: '' | 'card' | 'expiry' | 'cvc' | 'iban';
  /** Own format: `#` stands for a digit, `A` for a letter, `*` for either, for example `##.##.####`. */
  declare mask: string;

  constructor() {
    super();
    this.format = 'card';
    this.mask = '';
  }

  get #format(): Format {
    return this.mask ? maskFormat(this.mask) : (FORMATS[this.format] ?? FORMATS['card']!);
  }

  /** Network of the card, for example `Visa`; empty while it is not known. */
  get brand(): string {
    return this.format === 'card' && !this.mask ? cardBrand(this.value) : '';
  }

  protected override get kind(): BbInput['type'] {
    return 'text';
  }

  protected override get hints() {
    const { autocomplete, inputmode } = this.#format;
    return { ...(autocomplete && { autocomplete }), ...(inputmode && { inputmode }) };
  }

  protected override get shown(): string {
    const format = this.#format;
    return format.show(format.clean(this.value));
  }

  protected override read(input: HTMLInputElement, event: Event): string {
    const format = this.#format;
    return format.value(
      editMask(input, event, format.clean(this.value), format.clean, format.show),
    );
  }

  protected override check(): string | undefined {
    const format = this.#format;
    const problem = format.check(format.clean(this.value));
    return problem && this.t(problem);
  }

  protected override renderEnd(): TemplateResult {
    const { brand } = this;
    return html`${
      brand ? html`<span part="brand" data-testid=${this.testid('brand')}>${brand}</span>` : null
    }${super.renderEnd()}`;
  }
}
