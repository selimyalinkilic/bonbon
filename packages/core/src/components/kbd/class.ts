import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { strings } from './kbd.strings.js';
import { styles } from './kbd.styles.js';

/**
 * What a key shows, how it is read when that is a symbol, and the text whose width it keeps: the
 * server draws the keys of other systems, and the page must not move when a Mac corrects them.
 */
type Key = readonly [shown: string, read?: string, wide?: string];

const KEYS: Readonly<Record<string, Key>> = {
  shift: ['⇧', 'Shift'],
  enter: ['↵', 'Enter'],
  up: ['↑', 'up'],
  down: ['↓', 'down'],
  left: ['←', 'left'],
  right: ['→', 'right'],
  escape: ['Esc', 'Escape'],
  esc: ['Esc', 'Escape'],
  ctrl: ['Ctrl', 'Control'],
};
const MAC: Readonly<Record<string, Key>> = {
  mod: ['⌘', 'Command', 'Ctrl'],
  alt: ['⌥', 'Option', 'Alt'],
};
const OTHER: Readonly<Record<string, Key>> = { mod: ['Ctrl', 'Control'], alt: ['Alt'] };

/**
 * Keys to press, drawn as key caps.
 * Basılacak tuşlar, klavye tuşu gibi çizilir.
 *
 * @tag bb-kbd
 * @summary Keyboard shortcut as key caps; `Mod` is Command on a Mac and Control elsewhere.
 * @state idle
 * @testid-part base
 * @motion none
 * @since 0.1.0
 * @slot - The name of a single key, instead of `keys`
 * @csspart base - The row of keys
 * @csspart key - One key cap
 */
export class BbKbd extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    keys: { type: String, reflect: true },
    _mac: { state: true },
  };

  /** Keys joined by `+`, for example `Mod+Shift+K`. Known: Mod, Ctrl, Shift, Alt, Enter, Esc, Space, Up, Down, Left, Right. */
  declare keys: string;
  declare _mac: boolean;

  constructor() {
    super();
    this.keys = '';
    this._mac = false;
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  protected override firstUpdated(): void {
    // After the first render, which has to equal the one of the server.
    this._mac = /Mac|iP/.test(navigator.platform);
  }

  #key(name: string) {
    const id = name.toLowerCase();
    const [shown, read, wide] = (this._mac ? MAC : OTHER)[id] ??
      KEYS[id] ?? [id === 'space' ? this.t('space') : name];
    return html`<kbd part="key"
      >${
        read
          ? html`<span aria-hidden="true" data-wide=${ifDefined(wide)}>${shown}</span
              ><span class="sr">${this.t(read)}</span>`
          : shown
      }</kbd
    >`;
  }

  override render() {
    // `Mod++` is Mod and the plus key.
    const keys = this.keys.match(/[^+]+|\+(?=$)/g) ?? [];
    return html`<span part="base" data-testid=${ifDefined(this.testIdFor('base'))}
      >${
        keys.length > 0
          ? keys.map((key) => this.#key(key.trim()))
          : html`<kbd part="key"><slot></slot></kbd>`
      }</span
    >`;
  }
}
