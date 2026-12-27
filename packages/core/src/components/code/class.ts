import { html, isServer, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import '../copy-button/index.js';

import { strings } from './code.strings.js';
import { styles } from './code.styles.js';
import { dedent, linesOf, parseLines, tokenize, type Token } from './tokens.js';

/**
 * Shows code to read and copy.
 *
 * @tag bb-code
 * @summary Box with code in color, a button to copy it, line numbers and marked lines; for HTML, CSS, JavaScript, TypeScript, JSON and shell.
 * @state idle
 * @testid-part label code copy
 * @motion that of the copy button
 * @since 0.1.0
 * @slot - The code in a `pre`, when there is no `value`; `<` is written `&lt;`
 * @csspart label - What stands above the code
 * @csspart code - The scrolling area with the code
 * @csspart copy - The button that copies
 * @cssprop --bb-code-max-block-size - Height at which it starts to scroll
 * @fires {CustomEvent<{ value: string }>} bb-copy - The code is on the clipboard
 */
export class BbCode extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    value: { type: String },
    syntax: { type: String },
    label: { type: String },
    mark: { type: String },
    lines: { type: Boolean, reflect: true },
    wrap: { type: Boolean, reflect: true },
    noCopy: { type: Boolean, reflect: true, attribute: 'no-copy' },
    _text: { state: true },
  };

  /** The code. */
  declare value: string;
  /** `html`, `css`, `js`, `ts`, `json` or `sh`, or a relative such as `vue` or `tsx`; without colors when empty. */
  declare syntax: string;
  /** What stands above it, such as the name of the file. */
  declare label: string;
  /** Lines to mark, such as `2,4-6`. */
  declare mark: string;
  /** With line numbers. */
  declare lines: boolean;
  /** Long lines go on below instead of scrolling. */
  declare wrap: boolean;
  /** Without the button. */
  declare noCopy: boolean;
  /** What stands in the element. */
  declare _text: string;

  #observer: MutationObserver | undefined;
  #lines: Token[][] = [];

  constructor() {
    super();
    this.value = '';
    this.syntax = '';
    this.label = '';
    this.mark = '';
    this.lines = false;
    this.wrap = false;
    this.noCopy = false;
    this._text = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer) return;
    this.#observer ??= new MutationObserver(this.#read);
    this.#observer.observe(this, { childList: true, characterData: true, subtree: true });
    this.#read();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  readonly #read = (): void => {
    // The space before the `pre` is not a part of the first line.
    this._text = dedent((this.querySelector('pre') ?? this).textContent ?? '');
  };

  get #code(): string {
    return this.value ? this.value.replaceAll('\r\n', '\n').replace(/\n$/, '') : this._text;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (['value', 'syntax', '_text'].some((key) => (changed as Map<string, unknown>).has(key)))
      this.#lines = linesOf(tokenize(this.#code, this.syntax));
    this.setState('idle');
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const code = this.#code;
    // Until the script is there the text in the element is all there is.
    const own = !code || (this.served && !this.value);
    const marked = parseLines(this.mark);
    const label = this.label || this.t('label');
    // No space between the tags: here it would be part of the code.
    const shown = this.#lines.map(
      (line, index) =>
        html`<span class="line" ?data-marked=${marked.has(index + 1)}
          >${line.map(([kind, text]) => (kind ? html`<span class=${kind}>${text}</span>` : text))}${'\n'}</span
        >`,
    );
    return html`<div class="base">
      ${this.label ? html`<div part="label" aria-hidden="true" data-testid=${testid('label')}>${this.label}</div>` : nothing}
      <pre
        part="code"
        tabindex="0"
        role="group"
        aria-label=${label}
        data-testid=${testid('code')}
      ><code>${own ? html`<slot></slot>` : shown}</code></pre>
      ${
        this.noCopy
          ? nothing
          : html`<bb-copy-button
              part="copy"
              size="sm"
              variant="ghost"
              icon-only
              .value=${code}
              data-testid=${testid('copy')}
            ></bb-copy-button>`
      }
    </div>`;
  }
}
