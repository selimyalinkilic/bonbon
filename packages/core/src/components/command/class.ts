import { html, isServer, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { emit } from '../../internal/events.js';
import { BbDialog } from '../dialog/class.js';
import '../kbd/index.js';

import { styles } from './command.styles.js';
import { strings } from './command.strings.js';
import { search, type Command } from './search.js';

/**
 * Every command of the app behind one shortcut: type a few letters and press Enter.
 * Uygulamanın bütün komutları tek kısayolda: birkaç harf yaz, Enter'a bas.
 *
 * @tag bb-command
 * @summary Command palette (Ctrl+K) over your own buttons and links, with search, groups and shortcuts.
 * @state open | closed
 * @testid-part dialog backdrop panel search input list
 * @motion that of bb-dialog
 * @since 0.1.0
 * @attr {boolean} open - Shows the palette
 * @attr {string} label - Accessible name
 * @slot - Buttons and links, which are not shown themselves: `data-group`, `data-keywords` and `data-shortcut` describe them, a child with `data-icon` is their icon
 * @csspart dialog - The native dialog element
 * @csspart backdrop - The dimmed layer behind the panel
 * @csspart panel - The panel
 * @csspart search - The row with the text field
 * @csspart input - The text field
 * @csspart list - The commands
 * @csspart item - One command
 * @cssprop --bb-command-width - Width of the panel
 * @fires {Event} bb-open - The palette was opened
 * @fires {Event} bb-after-open - The entrance animation finished
 * @fires {CustomEvent<{ reason: 'escape' | 'backdrop' | 'api' }>} bb-request-close - Cancelable; call preventDefault() to keep it open
 * @fires {Event} bb-close - The palette started closing
 * @fires {Event} bb-after-close - The exit animation finished
 * @fires {CustomEvent<{ value: string; element: HTMLElement }>} bb-choose - A command was chosen, before its own click; preventDefault() leaves the click out
 */
export class BbCommand extends BbDialog {
  static override styles = [...BbDialog.styles, styles];
  static override strings = strings;
  static override properties = {
    hotkey: { type: String },
    placeholder: { type: String },
    _query: { state: true },
    _active: { state: true },
  };

  /** Key that opens it together with Ctrl, or Command on a Mac; empty for none. */
  declare hotkey: string;
  /** Placeholder of the text field. */
  declare placeholder: string;
  declare _query: string;
  declare _active: number;

  constructor() {
    super();
    this.hotkey = 'k';
    this.placeholder = '';
    this._query = '';
    this._active = 0;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!isServer) document.addEventListener('keydown', this.#onHotkey);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.#onHotkey);
  }

  readonly #onHotkey = (event: KeyboardEvent): void => {
    const mod = event.ctrlKey || event.metaKey;
    if (!this.hotkey || !mod || event.shiftKey || event.altKey || event.isComposing) return;
    if (event.key.toLowerCase() !== this.hotkey.toLowerCase() || event.defaultPrevented) return;
    event.preventDefault();
    if (this.open) this.close();
    else this.show();
  };

  #commands(): Command[] {
    if (this.served) return [];
    const all = [...this.querySelectorAll<HTMLElement>('button, a[href]')].map((element) => ({
      element,
      // The icon and the shortcut are no text of the command.
      text: [...element.childNodes]
        .filter((node) => !(node instanceof Element && node.matches('[data-icon], bb-kbd')))
        .map((node) => node.textContent)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
      group: element.dataset['group'] ?? '',
      keywords: element.dataset['keywords'] ?? '',
    }));
    return search(all, this._query, this.language);
  }

  protected override firstUpdated(): void {
    super.firstUpdated();
    // For the pointer; the keyboard stays in the text field.
    this.#list?.addEventListener('click', (event) => {
      const row = (event.target as Element).closest('[role="option"]');
      if (row) void this.#choose(this.#commands()[this.#rows.indexOf(row)]);
    });
  }

  get #list(): Element | null {
    return this.renderRoot.querySelector('[part~="list"]');
  }

  get #rows(): Element[] {
    return [...(this.#list?.querySelectorAll('[role="option"]') ?? [])];
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has('open') && this.open) {
      this._query = '';
      this._active = 0;
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.renderRoot.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }

  async #choose(command: Command | undefined): Promise<void> {
    if (!command || isOff(command)) return;
    const { element } = command;
    const value = element.getAttribute('value') ?? element.id;
    const run = emit(this, 'bb-choose', { value, element }, { cancelable: true });
    this.open = false;
    // Closed first: the command may open a dialog of its own.
    await this.updateComplete;
    if (run) element.click();
  }

  #onKeydown(event: KeyboardEvent, commands: Command[]): void {
    if (event.isComposing) return;
    const { length } = commands;
    const { key } = event;
    if (key === 'ArrowDown') this._active = (this._active + 1) % Math.max(1, length);
    else if (key === 'ArrowUp') this._active = (this._active - 1 + length) % Math.max(1, length);
    else if (key === 'Enter') void this.#choose(commands[this._active]);
    else return;
    event.preventDefault();
  }

  #row(command: Command, index: number) {
    const { element, text } = command;
    const shortcut = element.dataset['shortcut'];
    const image = element.querySelector('[data-icon]')?.cloneNode(true);
    return html`<div
      part="item"
      id="c-${index}"
      role="option"
      aria-selected=${index === this._active ? 'true' : 'false'}
      aria-disabled=${ifDefined(isOff(command) ? 'true' : undefined)}
      @pointermove=${() => (this._active = index)}
    >
      ${image ? html`<span class="icon" aria-hidden="true">${image}</span>` : nothing}<span
        class="text"
        >${text}</span
      >${shortcut ? html`<bb-kbd keys=${shortcut}></bb-kbd>` : nothing}
    </div>`;
  }

  #groups(commands: Command[]) {
    const groups: { name: string; from: number; commands: Command[] }[] = [];
    commands.forEach((command, i) => {
      const last = groups.at(-1);
      if (last?.name === command.group) last.commands.push(command);
      else groups.push({ name: command.group, from: i, commands: [command] });
    });
    return groups.map(({ name, from, commands: rows }) => {
      const content = rows.map((command, i) => this.#row(command, from + i));
      return name
        ? html`<div role="group" aria-label=${name}>
            <div class="group" aria-hidden="true">${name}</div>
            ${content}
          </div>`
        : content;
    });
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const commands = this.open ? this.#commands() : [];
    const name = this.label || this.ariaLabel || this.t('label');
    const hint = this.placeholder || this.t('search');
    return html`<dialog
      part="dialog"
      aria-label=${name}
      data-testid=${testid('dialog')}
      @cancel=${this.onCancel}
      @close=${this.onNativeClose}
    >
      <div part="backdrop" data-testid=${testid('backdrop')}></div>
      <div part="panel" data-testid=${testid('panel')}>
        <div part="search" data-testid=${testid('search')}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5"></path>
          </svg>
          <input
            part="input"
            type="text"
            role="combobox"
            autocomplete="off"
            spellcheck="false"
            enterkeyhint="go"
            aria-label=${hint}
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls="list"
            aria-activedescendant=${ifDefined(commands.length > 0 ? `c-${this._active}` : undefined)}
            placeholder=${hint}
            data-testid=${testid('input')}
            .value=${this._query}
            @input=${(event: Event) => {
              event.stopPropagation();
              this._query = (event.target as HTMLInputElement).value;
              this._active = 0;
            }}
            @change=${(event: Event) => event.stopPropagation()}
            @keydown=${(event: KeyboardEvent) => this.#onKeydown(event, commands)}
          />
          <bb-kbd keys="Esc" aria-hidden="true"></bb-kbd>
        </div>
        <div
          part="list"
          id="list"
          role=${ifDefined(this.served ? undefined : 'listbox')}
          aria-label=${ifDefined(this.served ? undefined : name)}
          data-testid=${testid('list')}
        >
          ${this.#groups(commands)}
        </div>
        ${this.open && commands.length === 0 ? html`<div class="empty">${this.t('empty')}</div>` : nothing}
        <span class="sr" role="status"
          >${
            this._query
              ? commands.length > 0
                ? this.t('count').replace('{n}', String(commands.length))
                : this.t('empty')
              : ''
          }</span
        >
      </div>
    </dialog>`;
  }
}

const isOff = ({ element }: Command): boolean =>
  element.matches(':disabled, [aria-disabled="true"]');
