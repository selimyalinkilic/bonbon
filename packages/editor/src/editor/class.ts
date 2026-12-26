import { BonbonElement, FormControlMixin } from 'bonbon-ui/internal';
import { html, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { EditorState, NodeSelection, Selection, TextSelection } from 'prosemirror-state';
import { fixTables } from 'prosemirror-tables';
import { EditorView } from 'prosemirror-view';

import { isEmpty, isSafeHref, isSafeImage, read, schema } from '../schema.js';
import { textStyles } from '../text.styles.js';

import {
  hasMark,
  IMAGE,
  insertBlocks,
  isInTable,
  LINK,
  parserWithoutImages,
  plugins,
  tableTools,
  tools,
  type Tool,
} from './commands.js';
import { strings } from './editor.strings.js';
import { styles } from './editor.styles.js';

const icon = (path: string) =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>`;
const link = schema.marks['link']!;
const image = schema.nodes['image']!;

export type { EditorState };

interface Picture {
  src: string;
  alt: string;
}

/** `example.com` is what people type. */
const complete = (address: string): string => {
  const text = address.trim();
  return /^[\w-]+(?:\.[\w-]+)+(?:[/?#]|$)/.test(text) ? `https://${text}` : text;
};

const pictures = (data: DataTransfer | null): File[] =>
  [...(data?.files ?? [])].filter((file) => file.type.startsWith('image/'));

/**
 * A field for formatted text: headings, lists, quotes, code, links, tables and pictures.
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
    images: { type: Boolean, reflect: true },
    upload: { attribute: false },
    _state: { state: true },
    _link: { state: true },
    _image: { state: true },
    _sending: { state: true },
    _failed: { state: true },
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
  /** The text may have pictures; without it there is no button and a pasted picture is left out. */
  declare images: boolean;
  /** Stores a file and gives back its address; people can then choose, paste and drop pictures. */
  declare upload: ((file: File) => Promise<string>) | undefined;
  declare _state: EditorState;
  /** The address being edited, while its row is open. */
  declare _link: string | undefined;
  /** The picture being added or edited, while its row is open. */
  declare _image: { src: string; alt: string } | undefined;
  declare _sending: number;
  declare _failed: boolean;
  declare _wrong: boolean;
  declare _touched: boolean;

  #view: EditorView | undefined;
  /** The value the document stands for, to tell a new one from our own. */
  #written = '';
  #default: string | undefined;
  #committed = '';
  /** Where the pictures that are being uploaded belong; they move with the text. */
  readonly #spots = new Set<{ at: number }>();

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.description = '';
    this.error = '';
    this.placeholder = '';
    this.readonly = false;
    this.images = false;
    this.upload = undefined;
    this._state = this.#open('');
    this._link = undefined;
    this._image = undefined;
    this._sending = 0;
    this._failed = false;
    this._wrong = false;
    this._touched = false;
  }

  #open(value: string): EditorState {
    const doc = value ? read(value) : undefined;
    const state = EditorState.create({
      schema,
      ...(doc ? { doc } : {}),
      plugins: plugins(() => this.#openLink()),
    });
    // Cells that overlap would break the table tools.
    const fixed = fixTables(state);
    return fixed ? state.apply(fixed) : state;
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
      ...(this.images ? {} : { clipboardParser: parserWithoutImages }),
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
      handlePaste: (_, event) => {
        const files = pictures(event.clipboardData);
        // Office programs add a picture of the text they copy.
        if (!files.length || event.clipboardData?.getData('text/plain')) return false;
        return this.#receive(files, this._state.selection.from);
      },
      handleDrop: (view, event, _, moved) => {
        // Without an answer the browser would leave the page and open the file.
        if (moved || !event.dataTransfer?.files.length) return false;
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        this.#receive(pictures(event.dataTransfer), at ?? this._state.doc.content.size);
        return true;
      },
      dispatchTransaction: (transaction) => {
        for (const spot of this.#spots) spot.at = transaction.mapping.map(spot.at);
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
      this.#spots.clear();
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
    if (changed.has('images'))
      this.#view?.setProps({ clipboardParser: this.images ? undefined : parserWithoutImages });
    // The attributes above are read again.
    if (
      ['label', 'error', 'readonly', 'disabled', 'required', '_touched'].some((key) =>
        (changed as Map<string, unknown>).has(key),
      )
    )
      this.#view?.setProps({});
    this.#syncForm();
    for (const row of ['_link', '_image'] as const)
      if (changed.has(row) && this[row] !== undefined && changed.get(row) === undefined)
        this.renderRoot.querySelector<HTMLInputElement>('.row input')?.select();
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
    this.#closeRow();
    this._link = this.#range().href;
  }

  #closeRow(): void {
    this._link = undefined;
    this._image = undefined;
    this._wrong = false;
    this._failed = false;
  }

  #back(): void {
    this.#closeRow();
    this.#view?.focus();
  }

  /** The picture that is selected. */
  get #picture(): Picture | undefined {
    const { selection } = this._state;
    return selection instanceof NodeSelection && selection.node.type === image
      ? (selection.node.attrs as Picture)
      : undefined;
  }

  #openImage(): void {
    this.#closeRow();
    this._image = this.#picture ?? { src: '', alt: '' };
  }

  #setImage(picture: Picture | undefined): void {
    const { tr, selection } = this._state;
    if (!picture) tr.deleteSelection();
    else {
      const attrs = { src: complete(picture.src), alt: picture.alt.trim() };
      if (!isSafeImage(attrs.src)) {
        this._wrong = true;
        return;
      }
      if (this.#picture) tr.setNodeMarkup(selection.from, null, attrs);
      else insertBlocks(tr, selection, [image.create(attrs)]);
    }
    this.#view?.dispatch(tr);
    this.#back();
  }

  #receive(files: File[], at: number, alt = ''): boolean {
    if (!this.images || !this.upload || this.#locked || !files.length) return false;
    void this.#send(files, at, alt, this.upload);
    return true;
  }

  async #send(
    files: File[],
    at: number,
    alt: string,
    upload: NonNullable<BbEditor['upload']>,
  ): Promise<void> {
    const spot = { at };
    this.#spots.add(spot);
    this._failed = false;
    this._sending++;
    const sent = await Promise.allSettled(files.map(async (file) => upload(file)));
    this._sending--;
    const ready = sent.flatMap((one) =>
      one.status === 'fulfilled' && isSafeImage(one.value)
        ? [image.create({ src: one.value, alt })]
        : [],
    );
    this._failed = ready.length < files.length;
    // Another text, or the element is gone: the pictures belong nowhere.
    if (!this.#spots.delete(spot) || !this.#view || !ready.length) return;
    const { tr, doc, selection } = this._state;
    const place = Selection.near(doc.resolve(Math.min(spot.at, doc.content.size)));
    if (insertBlocks(tr, place, ready) === undefined) return;
    // Who went on writing elsewhere stays there.
    if (place.from !== selection.from) tr.setSelection(selection.map(tr.doc, tr.mapping));
    this.#view.dispatch(tr);
  }

  #setLink(address: string): void {
    const href = complete(address);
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
    this.#back();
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

  /** A line of fields under the toolbar. */
  #renderRow(submit: (field: (name: string) => string) => void, fields: unknown, wrong: unknown) {
    return html`<form
      class="row"
      @submit=${(event: SubmitEvent) => {
        event.preventDefault();
        event.stopPropagation();
        const form = event.currentTarget as HTMLFormElement;
        submit((name) => form.querySelector<HTMLInputElement>(`[data-field="${name}"]`)!.value);
      }}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        this.#back();
      }}
    >
      ${fields}
      <div role="alert">${wrong}</div>
    </form>`;
  }

  #renderAddress(name: string, value: string) {
    return html`<input
      type="text"
      inputmode="url"
      autocomplete="off"
      placeholder="https://"
      data-field=${name}
      aria-label=${this.t(name)}
      aria-invalid=${this._wrong ? 'true' : 'false'}
      .value=${value}
    />`;
  }

  #renderButtons(remove: (() => void) | undefined) {
    return html`<button type="submit">${this.t('apply')}</button>${
        remove ? html`<button type="button" @click=${remove}>${this.t('remove')}</button>` : nothing
      }`;
  }

  #renderLink(address: string) {
    return this.#renderRow(
      (field) => this.#setLink(field('address')),
      html`${this.#renderAddress('address', address)}
      ${this.#renderButtons(address ? () => this.#setLink('') : undefined)}`,
      this._wrong ? this.t('unsafe') : nothing,
    );
  }

  #renderImage({ src, alt }: Picture) {
    const choose = (event: Event) => {
      const input = event.target as HTMLInputElement;
      const text = this.renderRoot.querySelector<HTMLInputElement>('[data-field="alt"]')!.value;
      if (this.#receive([...(input.files ?? [])], this._state.selection.from, text.trim()))
        this.#back();
    };
    return this.#renderRow(
      (field) => this.#setImage({ src: field('src'), alt: field('alt') }),
      html`${this.#renderAddress('src', src)}
        <input
          type="text"
          autocomplete="off"
          data-field="alt"
          placeholder=${this.t('alt')}
          aria-label=${this.t('alt')}
          .value=${alt}
        />
        ${this.#renderButtons(src ? () => this.#setImage(undefined) : undefined)}
        ${
          this.upload && !src
            ? html`<input type="file" accept="image/*" hidden @change=${choose} /><button
                  type="button"
                  @click=${() =>
                    this.renderRoot.querySelector<HTMLInputElement>('[type="file"]')!.click()}
                >
                  ${this.t('file')}
                </button>`
            : nothing
        }`,
      this._wrong ? this.t('unsafe') : nothing,
    );
  }

  #renderTools(group: readonly Tool[], more: unknown = nothing) {
    const off = this.#locked;
    return html`<span class="group"
      >${group.map((tool) =>
        this.#button(
          tool.name,
          tool.icon,
          () => this.#run(tool),
          tool.on?.(this._state),
          off || !tool.run(this._state),
        ),
      )}${more}</span
    >`;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const state = this._state;
    const locked = this.#locked;
    const note = this._sending ? this.t('sending') : this._failed ? this.t('failed') : '';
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
          ${tools.map((group, i) =>
            this.#renderTools(
              group,
              i === 0
                ? this.#button('link', LINK, () => this.#openLink(), hasMark(state, link), locked)
                : i === 1 && this.images
                  ? this.#button(
                      'image',
                      IMAGE,
                      () => this.#openImage(),
                      Boolean(this.#picture),
                      locked || isInTable(state),
                    )
                  : nothing,
            ),
          )}
          ${isInTable(state) ? this.#renderTools(tableTools) : nothing}
        </bb-toolbar>
        ${this._link === undefined ? nothing : this.#renderLink(this._link)}
        ${this._image === undefined ? nothing : this.#renderImage(this._image)}
        <div role="status">${note ? html`<div class="note">${note}</div>` : nothing}</div>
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
