import { BonbonElement, FormControlMixin } from 'bonbon-ui/internal';
import { html, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';

import { isEmpty, isSafeHref, read, schema } from '../schema.js';
import { textStyles } from '../text.styles.js';

import { hasMark, LINK, plugins, tools, type Tool } from './commands.js';
import { strings } from './editor.strings.js';
import { styles } from './editor.styles.js';

const icon = (path: string) =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>`;
const link = schema.marks['link']!;

/**
 * A field for formatted text: headings, lists, quotes, code and links.
 *
 * @tag bb-editor
 * @summary Form-associated rich text editor whose value is JSON of a fixed schema, never HTML.
 * @state valid | invalid
 * @testid-part label description field toolbar content error
 * @motion the field rises on focus
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name
 * @attr {boolean} disabled - Disables the editor
 * @attr {boolean} required - The text must not be empty
 * @csspart label - The label
 * @csspart description - The helper text
 * @csspart field - The box around the toolbar and the text
 * @csspart toolbar - The toolbar
 * @csspart content - The scrolling area of the text
 * @csspart error - The live region with the error message
 * @cssprop --bb-editor-min-block-size - Height of an empty editor
 * @cssprop --bb-editor-max-block-size - Height at which the text starts to scroll
 * @fires {Event} input - The user changed the text
 * @fires {Event} change - The user left the editor after a change
 */
export class BbEditor extends FormControlMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, textStyles, styles];
  static override strings = strings;
  static override properties = {
    value: { type: String },
    label: { type: String },
    description: { type: String },
    error: { type: String },
    placeholder: { type: String },
    readonly: { type: Boolean, reflect: true },
    _state: { state: true },
    _link: { state: true },
    _wrong: { state: true },
    _touched: { state: true },
  };

  /** The text as JSON, for `bb-rich-text` and your database; empty when there is none. */
  declare value: string;
  /** Visible label. */
  declare label: string;
  /** Helper text. */
  declare description: string;
  /** External error message; makes the field invalid. */
  declare error: string;
  /** Shown while the editor is empty. */
  declare placeholder: string;
  /** The text can be read and copied, not changed. */
  declare readonly: boolean;
  declare _state: EditorState;
  /** The address being edited, while its row is open. */
  declare _link: string | undefined;
  declare _wrong: boolean;
  declare _touched: boolean;

  #view: EditorView | undefined;
  /** The value the document stands for, to tell a new one from our own. */
  #written = '';
  #default: string | undefined;
  #committed = '';

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.description = '';
    this.error = '';
    this.placeholder = '';
    this.readonly = false;
    this._state = this.#open('');
    this._link = undefined;
    this._wrong = false;
    this._touched = false;
  }

  #open(value: string): EditorState {
    const doc = value ? read(value) : undefined;
    return EditorState.create({
      schema,
      ...(doc ? { doc } : {}),
      plugins: plugins(() => this.#openLink()),
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#default ??= this.value;
    this.addEventListener('invalid', this.#onInvalid);
    if (this.hasUpdated) this.#mount();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('invalid', this.#onInvalid);
    this.#view?.destroy();
    this.#view = undefined;
  }

  override focus(): void {
    this.#view?.focus();
  }

  override onFormReset(): void {
    this.value = this.#default ?? '';
    this._touched = false;
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = state;
  }

  readonly #onInvalid = (event: Event): void => {
    // Our message below the field instead of the bubble of the browser.
    event.preventDefault();
    this._touched = true;
  };

  get #locked(): boolean {
    return this.disabled || this.readonly;
  }

  get #message(): string {
    if (this.error) return this.error;
    return this.required && isEmpty(this._state.doc) ? this.t('required') : '';
  }

  get #shownError(): string {
    return this.error || (this._touched ? this.#message : '');
  }

  #syncForm(): void {
    this.setFormValue(this.value);
    const message = this.#message;
    if (this.error) this.setValidity({ customError: true }, message, this.#view?.dom);
    else this.setValidity(message ? { valueMissing: true } : {}, message, this.#view?.dom);
  }

  #mount(): void {
    const place = this.renderRoot.querySelector('[part~="content"]');
    if (!place || this.#view) return;
    this.#view = new EditorView(place, {
      state: this._state,
      editable: () => !this.#locked,
      attributes: () => ({
        class: 'text',
        role: 'textbox',
        tabindex: this.disabled ? '-1' : '0',
        'aria-multiline': 'true',
        'aria-label': this.label || this.getAttribute('aria-label') || this.placeholder,
        'aria-describedby': 'description error',
        'aria-invalid': String(Boolean(this.#shownError)),
        'aria-required': String(this.required),
        'aria-readonly': String(this.readonly),
        'aria-disabled': String(this.disabled),
      }),
      dispatchTransaction: (transaction) => {
        this._state = this._state.apply(transaction);
        this.#view?.updateState(this._state);
        if (!transaction.docChanged) return;
        const { doc } = this._state;
        this.value = this.#written = isEmpty(doc) ? '' : JSON.stringify(doc);
        this.#syncForm();
        this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      },
      handleDOMEvents: {
        focus: () => {
          this.#committed = this.value;
          return false;
        },
        blur: () => {
          this.#commit();
          return false;
        },
      },
    });
  }

  #commit(): void {
    this._touched = true;
    if (this.value === this.#committed) return;
    this.#committed = this.value;
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value') && this.value !== this.#written) {
      this.#written = this.value;
      this._state = this.#open(this.value);
    }
    this.setState(this.#shownError ? 'invalid' : 'valid');
  }

  protected override firstUpdated(): void {
    // As a click on the label of a native field does.
    const label = this.renderRoot.querySelector('[part~="label"]');
    label?.addEventListener('click', () => this.focus());
    this.#mount();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (this.#view && this.#view.state !== this._state) this.#view.updateState(this._state);
    // The attributes above are read again.
    if (
      ['label', 'error', 'readonly', 'disabled', 'required', '_touched'].some((key) =>
        (changed as Map<string, unknown>).has(key),
      )
    )
      this.#view?.setProps({});
    this.#syncForm();
    if (changed.has('_link') && this._link !== undefined && changed.get('_link') === undefined)
      this.renderRoot.querySelector<HTMLInputElement>('.link input')?.select();
  }

  #run(tool: Tool): void {
    tool.run(this._state, this.#view?.dispatch.bind(this.#view), this.#view);
    this.#view?.focus();
  }

  /** The link around the cursor as a whole, or the selection. */
  #range(): { from: number; to: number; href: string } {
    const { $from, from, to, empty } = this._state.selection;
    const at = (index: number) => $from.parent.maybeChild(index);
    let start = $from.index();
    const before = $from.nodeBefore && !$from.textOffset ? start - 1 : start;
    const mark =
      link.isInSet(at(start)?.marks ?? []) ?? link.isInSet(at(before)?.marks ?? []) ?? undefined;
    if (!empty || !mark) return { from, to, href: (mark?.attrs['href'] as string) ?? '' };
    if (!mark.isInSet(at(start)?.marks ?? [])) start = before;
    let end = start;
    while (start > 0 && mark.isInSet(at(start - 1)?.marks ?? [])) start--;
    while (mark.isInSet(at(end + 1)?.marks ?? [])) end++;
    const position = (index: number) =>
      $from.start() +
      $from.parent.children.slice(0, index).reduce((sum, one) => sum + one.nodeSize, 0);
    return { from: position(start), to: position(end + 1), href: mark.attrs['href'] as string };
  }

  #openLink(): void {
    if (this.#locked || this._state.selection.$from.parent.type.spec.code) return;
    this._wrong = false;
    this._link = this.#range().href;
  }

  #closeLink(): void {
    this._link = undefined;
    this.#view?.focus();
  }

  #setLink(address: string): void {
    const text = address.trim();
    // `example.com` is what people type.
    const href = /^[\w-]+(?:\.[\w-]+)+(?:[/?#]|$)/.test(text) ? `https://${text}` : text;
    if (href && !isSafeHref(href)) {
      this._wrong = true;
      return;
    }
    const { from, to } = this.#range();
    const { tr } = this._state;
    if (from === to && href) {
      tr.insertText(href, from).addMark(from, from + href.length, link.create({ href }));
      tr.setSelection(TextSelection.create(tr.doc, from + href.length));
    } else {
      tr.removeMark(from, to, link);
      if (href) tr.addMark(from, to, link.create({ href }));
    }
    this.#view?.dispatch(tr);
    this.#closeLink();
  }

  /** The press must not take the focus, and with it the selection, out of the text. */
  readonly #keepFocus = (event: Event): void => event.preventDefault();

  #button(name: string, path: string, run: () => void, on: boolean | undefined, off: boolean) {
    const label = this.t(name);
    return html`<button
      type="button"
      aria-label=${label}
      title=${label}
      aria-pressed=${on === undefined ? nothing : on ? 'true' : 'false'}
      ?disabled=${off}
      data-tool=${name}
      @mousedown=${this.#keepFocus}
      @click=${run}
    >
      ${icon(path)}
    </button>`;
  }

  #renderLink(address: string) {
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      this.#closeLink();
    };
    return html`<form
      class="link"
      @submit=${(event: SubmitEvent) => {
        event.preventDefault();
        event.stopPropagation();
        this.#setLink(this.renderRoot.querySelector<HTMLInputElement>('.link input')!.value);
      }}
      @keydown=${close}
    >
      <input
        type="text"
        inputmode="url"
        autocomplete="off"
        placeholder="https://"
        aria-label=${this.t('address')}
        aria-invalid=${this._wrong ? 'true' : 'false'}
        .value=${address}
      />
      <button type="submit">${this.t('apply')}</button>
      ${
        address
          ? html`<button type="button" @click=${() => this.#setLink('')}>
              ${this.t('remove')}
            </button>`
          : nothing
      }
      <div role="alert">${this._wrong ? this.t('unsafe') : nothing}</div>
    </form>`;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const state = this._state;
    const locked = this.#locked;
    return html`<div part="label" data-testid=${testid('label')}>${this.label}</div>
      <div part="description" id="description" data-testid=${testid('description')}>
        ${this.description}
      </div>
      <div part="field" data-testid=${testid('field')}>
        <bb-toolbar
          part="toolbar"
          plain
          label=${this.t('tools')}
          ?hidden=${this.readonly}
          data-testid=${testid('toolbar')}
        >
          ${tools.map(
            (group, i) =>
              html`<span class="group"
                >${group.map((tool) =>
                  this.#button(
                    tool.name,
                    tool.icon,
                    () => this.#run(tool),
                    tool.on?.(state),
                    locked || !tool.run(state),
                  ),
                )}${
                  i === 0
                    ? this.#button(
                        'link',
                        LINK,
                        () => this.#openLink(),
                        hasMark(state, link),
                        locked,
                      )
                    : nothing
                }</span
              >`,
          )}
        </bb-toolbar>
        ${this._link === undefined ? nothing : this.#renderLink(this._link)}
        <div class="area">
          ${
            isEmpty(state.doc)
              ? html`<div class="placeholder" aria-hidden="true">${this.placeholder}</div>`
              : nothing
          }
          <div
            part="content"
            data-testid=${testid('content')}
            @input=${(event: Event) => event.stopPropagation()}
          ></div>
        </div>
      </div>
      <div part="error" id="error" aria-live="polite" data-testid=${testid('error')}>
        ${this.#shownError}
      </div>`;
  }
}
