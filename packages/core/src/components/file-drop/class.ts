import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';

import { BonbonElement } from '../../internal/base.js';
import { emit, emitChange } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { closestLang } from '../../internal/i18n.js';
import { uniqueId } from '../../internal/id.js';
import { formatNumber } from '../../internal/intl.js';
import { styles as fieldStyles } from '../input/input.styles.js';

import { strings } from './file-drop.strings.js';
import { styles } from './file-drop.styles.js';

const ALERT = 'M12 8v5M12 17h.01M12 3l10 18H2L12 3z';
const CLOSE = 'M6 6l12 12M18 6L6 18';
const FILE = 'M7 3h7l5 5v12a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1zM14 3v5h5';
const UPLOAD = 'M12 15V4M7 9l5-5 5 5M4 15v4a1 1 0 001 1h14a1 1 0 001-1v-4';

const icon = (path: string) =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>`;

/** Whether `file` fits an `accept` list such as `image/*,.pdf`. */
function accepts(accept: string, file: File): boolean {
  const rules = accept
    .toLowerCase()
    .split(',')
    .map((rule) => rule.trim())
    .filter(Boolean);
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return (
    rules.length === 0 ||
    rules.some((rule) => {
      if (rule.startsWith('.')) return name.endsWith(rule);
      return rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule;
    })
  );
}

const same = (a: File, b: File): boolean =>
  a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/** The dropped files without folders, which arrive as files that cannot be read. */
function dropped(data: DataTransfer): File[] {
  const items = [...data.items].filter((item) => item.kind === 'file');
  return [...data.files].filter((_, i) => !items[i]?.webkitGetAsEntry?.()?.isDirectory);
}

/**
 * An area to drop files on or to choose them from, with a list of the chosen ones.
 * Dosyaların bırakıldığı ya da seçildiği alan; seçilenleri altında listeler.
 *
 * @tag bb-file-drop
 * @summary Form-associated file field: drop or choose files, check type, size and count, remove them again.
 * @state valid | invalid
 * @testid-part field label input icon prompt list description error
 * @motion area and icon lift while files hover over it, files pop in, error shake, error slide-down
 * @since 0.1.0
 * @model files (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the field (from FormControlMixin)
 * @attr {boolean} required - At least one file is needed (from FormControlMixin)
 * @slot - The prompt inside the area
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot description - Helper text (replaces the `description` attribute)
 * @slot error - Rich error content, shown in the error live region (the `error` attribute marks the field invalid)
 * @csspart field - The drop area
 * @csspart label - The label
 * @csspart input - The native file input, transparent over the area
 * @csspart icon - The round icon
 * @csspart prompt - The text in the area
 * @csspart list - The list of files
 * @csspart file - A file in the list (also `file-0`, `file-1` and so on)
 * @csspart remove - The remove button of a file (also `remove-0`, `remove-1` and so on)
 * @csspart description - The helper text
 * @csspart error - The live region with the error message
 * @fires {Event} input - The user added or removed files
 * @fires {Event} change - The user added or removed files
 * @fires {CustomEvent<{ files: File[] }>} bb-reject - Files were refused for their type, size or number
 */
export class BbFileDrop extends FormControlMixin(HostLabelMixin(BonbonElement)) {
  static override styles = [BonbonElement.styles, fieldStyles, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties = {
    files: { attribute: false },
    label: { type: String, reflect: true },
    description: { type: String, reflect: true },
    error: { type: String, reflect: true },
    accept: { type: String },
    multiple: { type: Boolean, reflect: true },
    maxSize: { type: Number, attribute: 'max-size' },
    maxFiles: { type: Number, attribute: 'max-files' },
    _refused: { state: true },
    _dragging: { state: true },
    _touched: { state: true },
    _focused: { state: true },
  };

  /** The chosen files. */
  declare files: File[];
  /** Visible label (use the `label` slot for rich content). */
  declare label: string;
  /** Helper text under the area, such as the accepted types. */
  declare description: string;
  /** External error message; makes the field invalid (custom error). */
  declare error: string;
  /** Accepted types as on a native input, for example `image/*,.pdf`. */
  declare accept: string;
  /** More than one file; otherwise a new file replaces the old one. */
  declare multiple: boolean;
  /** Largest size of a file in bytes (0 = no limit). */
  declare maxSize: number;
  /** Most files with `multiple` (0 = no limit). */
  declare maxFiles: number;
  /** Why the last files were refused. */
  declare _refused: string;
  declare _dragging: boolean;
  declare _touched: boolean;
  declare _focused: boolean;

  readonly #id = uniqueId('bb-file-drop');
  #message = '';

  constructor() {
    super();
    this.files = [];
    this.label = '';
    this.description = '';
    this.error = '';
    this.accept = '';
    this.multiple = false;
    this.maxSize = 0;
    this.maxFiles = 0;
    this._refused = '';
    this._dragging = false;
    this._touched = false;
    this._focused = false;
    if (!isServer) {
      // A failed form submit fires `invalid`: show our inline message instead of a native bubble.
      this.addEventListener('invalid', (event) => {
        event.preventDefault();
        this._touched = true;
      });
    }
  }

  get #input(): HTMLInputElement | null {
    return this.shadowRoot?.querySelector('input') ?? null;
  }

  override focus(options?: FocusOptions): void {
    (this.#input ?? this).focus?.(options);
  }

  override onFormReset(): void {
    this.files = [];
    this._refused = '';
    this._touched = false;
  }

  override onFormStateRestore(state: unknown): void {
    if (state instanceof FormData)
      this.files = [...state.values()].filter((value) => value instanceof File);
  }

  #say(key: string, name = '', n = ''): string {
    return this.t(key)
      .replace('{n}', () => n)
      .replace('{name}', () => name);
  }

  #size(bytes: number): string {
    const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte'];
    let value = bytes;
    let unit = 0;
    // From 999.95 on it would be written as 1,000.
    while (value >= 999.95 && unit < units.length - 1) {
      value /= 1000;
      unit += 1;
    }
    return formatNumber(value, isServer ? 'tr' : closestLang(this), {
      style: 'unit',
      unit: units[unit]!,
      unitDisplay: 'short',
      maximumFractionDigits: 1,
    });
  }

  #validate(): void {
    let flags: ValidityStateFlags = {};
    let message = '';
    if (this.error) {
      flags = { customError: true };
      message = this.error;
    } else if (this.required && this.files.length === 0) {
      flags = { valueMissing: true };
      message = this.t('required');
    }
    this.#message = message;
    this.setValidity(flags, message || undefined, this.#input ?? undefined);
  }

  /** Before `input` and `change`: their handlers read the form, and the next render is too late. */
  #syncForm(): void {
    this.#validate();
    if (isServer) return;
    if (!this.name || this.files.length === 0) {
      this.setFormValue(null);
      return;
    }
    const data = new FormData();
    for (const file of this.files) data.append(this.name, file);
    this.setFormValue(data, data);
  }

  get #shownError(): string {
    return this.error || this._refused || (this._touched ? this.#message : '');
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    // A FileList works too, as from a native input.
    if (changed.has('files') && !Array.isArray(this.files)) this.files = [...(this.files ?? [])];
    this.#syncForm();
    const invalid = Boolean(this.#shownError);
    this.setState(invalid ? 'invalid' : 'valid');
    this.setCustomState('invalid', invalid);
    this.toggleAttribute('data-empty', this.files.length === 0);
    this.toggleAttribute('data-dragging', this._dragging && !this.disabled);
    this.toggleAttribute('data-focused', this._focused);
  }

  #change(files: File[]): void {
    this.files = files;
    this.#syncForm();
    emitChange(this);
  }

  #add(added: File[]): void {
    if (this.disabled || added.length === 0) return;
    const files = this.multiple ? [...this.files] : [];
    const limit = this.multiple ? this.maxFiles || Infinity : 1;
    const refused: File[] = [];
    let why = '';
    for (const file of added) {
      if (files.some((other) => same(other, file))) continue;
      let reason = '';
      if (!accepts(this.accept, file)) reason = this.#say('type', file.name);
      else if (this.maxSize > 0 && file.size > this.maxSize)
        reason = this.#say('size', file.name, this.#size(this.maxSize));
      else if (files.length >= limit) reason = this.#say('count', '', String(limit));
      else files.push(file);
      if (!reason) continue;
      refused.push(file);
      why ||= reason;
    }
    this._refused = why + (refused.length > 1 ? ` (+${refused.length - 1})` : '');
    const taken = files.filter((file) => !this.files.includes(file));
    if (taken.length > 0) this.#change(files);
    if (refused.length > 0) emit(this, 'bb-reject', { files: refused });
  }

  async #remove(file: File): Promise<void> {
    const at = this.files.indexOf(file);
    this._refused = '';
    this.#change(this.files.filter((other) => other !== file));
    await this.updateComplete;
    // The button is gone: go on with the next one, or with the area after the last.
    const buttons = this.renderRoot.querySelectorAll<HTMLElement>('[part~="remove"]');
    (buttons[Math.min(at, buttons.length - 1)] ?? this).focus();
  }

  readonly #onChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    const files = [...(input.files ?? [])];
    // Else the browser stays silent when the same file is chosen again after its removal.
    input.value = '';
    this.#add(files);
  };

  readonly #onDrag = (event: DragEvent): void => {
    if (!event.dataTransfer?.types.includes('Files')) return;
    // Also while disabled: otherwise the browser leaves the page to show a dropped file.
    event.preventDefault();
    event.dataTransfer.dropEffect = this.disabled ? 'none' : 'copy';
    this._dragging = true;
  };

  readonly #onDragLeave = (event: DragEvent): void => {
    const to = event.relatedTarget as Node | null;
    if (!to || !(event.currentTarget as HTMLElement).contains(to)) this._dragging = false;
  };

  readonly #onDrop = (event: DragEvent): void => {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    this._dragging = false;
    this.#add(dropped(event.dataTransfer));
  };

  #row(file: File, i: number) {
    const testid = (part: string) => ifDefined(this.testIdFor(`${part}-${i}`));
    const dot = file.name.lastIndexOf('.');
    const cut = dot > 0 ? dot : file.name.length;
    return html`<li part="file file-${i}" data-testid=${testid('file')}>
      ${icon(FILE)}
      <span class="name"
        ><span class="stem">${file.name.slice(0, cut)}</span
        ><span>${file.name.slice(cut)}</span></span
      >
      <span class="size">${this.#size(file.size)}</span>
      <button
        part="remove remove-${i}"
        type="button"
        aria-label=${this.#say('remove', file.name)}
        data-testid=${testid('remove')}
        ?disabled=${this.disabled}
        @click=${() => this.#remove(file)}
      >
        ${icon(CLOSE)}
      </button>
    </li>`;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const id = this.#id;
    const shown = this.#shownError;
    const name = this.ariaLabel || undefined;
    const { length } = this.files;
    const prompt = this.t(this._dragging ? 'release' : this.multiple ? 'many' : 'one');
    return html`<div class="root">
      <label part="label" id="${id}-l" for=${id} data-testid=${testid('label')}
        ><slot name="label">${this.label}</slot></label
      >
      <div
        part="field"
        data-testid=${testid('field')}
        @dragenter=${this.#onDrag}
        @dragover=${this.#onDrag}
        @dragleave=${this.#onDragLeave}
        @drop=${this.#onDrop}
      >
        <span part="icon" data-testid=${testid('icon')}>${icon(UPLOAD)}</span>
        <span part="prompt" id="${id}-p" data-testid=${testid('prompt')}
          ><slot>${prompt}</slot></span
        >
        <input
          part="input"
          id=${id}
          type="file"
          data-testid=${testid('input')}
          accept=${ifDefined(this.accept || undefined)}
          ?multiple=${this.multiple}
          ?required=${this.required && length === 0}
          ?disabled=${this.disabled}
          aria-label=${ifDefined(name)}
          aria-labelledby=${ifDefined(name ? undefined : `${id}-l ${id}-p`)}
          aria-describedby="${id}-d ${id}-e"
          @input=${(event: Event) => event.stopPropagation()}
          @change=${this.#onChange}
          @focus=${() => (this._focused = true)}
          @blur=${() => (this._focused = false)}
        />
      </div>
      <div part="description" id="${id}-d" data-testid=${testid('description')}>
        <slot name="description">${this.description}</slot>
      </div>
      <div class="error-wrap">
        <div part="error" id="${id}-e" aria-live="polite" data-testid=${testid('error')}>
          ${shown ? html`${icon(ALERT)}<span>${shown}</span>` : null}<slot name="error"></slot>
        </div>
      </div>
      ${
        length > 0
          ? html`<ul part="list" data-testid=${testid('list')}>
              ${repeat(
                this.files,
                (file) => file,
                (file, i) => this.#row(file, i),
              )}
            </ul>`
          : nothing
      }
      <div class="status" role="status">
        ${length > 0 ? this.#say('status', '', String(length)) : null}
      </div>
    </div>`;
  }
}
