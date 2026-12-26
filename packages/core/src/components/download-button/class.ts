import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { ActionButton } from '../../internal/action-button.js';
import { emit } from '../../internal/events.js';

import { fileName, readAll, type DownloadSource } from './read.js';
import { strings } from './download-button.strings.js';
import { styles } from './download-button.styles.js';

export type { DownloadSource };

/**
 * Downloads a file and shows how far it is.
 *
 * @tag bb-download-button
 * @summary Download button with progress, a check mark at the end and another try after an error.
 * @state idle | loading | complete | invalid
 * @testid-part base icon label fill
 * @motion press, lift; the fill grows with the file, the check mark lands with a small spring
 * @since 0.1.0
 * @attr {'solid' | 'ghost'} variant - Look: `solid` or `ghost`
 * @attr {'sm' | 'md' | 'lg'} size - Size: `sm`, `md` or `lg`
 * @attr {boolean} disabled - Turns the button off
 * @attr {boolean} icon-only - Shows the icon alone; the label stays its name
 * @slot - Label; "Download" when it is empty
 * @csspart base - The native button
 * @csspart icon - The icon, which changes with the state
 * @csspart label - The label
 * @csspart fill - The part of the button that is filled while the file comes in
 * @fires {CustomEvent<{ name: string; size: number }>} bb-download - The file was handed to the browser
 * @fires {CustomEvent<{ error: unknown }>} bb-error - The file could not be loaded
 */
export class BbDownloadButton extends ActionButton {
  static override styles = [...ActionButton.styles, styles];
  static override strings = strings;
  static override properties = {
    ...ActionButton.properties,
    href: { type: String, reflect: true },
    filename: { type: String },
    source: { attribute: false },
    _part: { state: true },
  };

  /** Address of the file. Another origin has to allow it (CORS). */
  declare href: string;
  /** Name of the saved file; otherwise the one the server gives, or the end of the address. */
  declare filename: string;
  /** A function that gives the file, instead of `href`. */
  declare source: DownloadSource | undefined;
  /** 0 to 1, or `undefined` while the size is not known. */
  declare _part: number | undefined;

  protected override readonly icon = 'M12 4v11M7 11l5 5 5-5M5 20h14';
  #request: AbortController | undefined;

  constructor() {
    super();
    this.href = '';
    this.filename = '';
    this.source = undefined;
    this._part = undefined;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.cancel();
  }

  /** Download now, as a click does. */
  download(): Promise<void> {
    return this.act();
  }

  /** Stop a download that is under way. */
  cancel(): void {
    this.#request?.abort();
  }

  protected override async act(): Promise<void> {
    if (this.#request) return;
    const request = new AbortController();
    this.#request = request;
    this._part = undefined;
    this.show('loading');
    try {
      const { signal } = request;
      const got = await (this.source?.(signal) ?? fetch(this.href, { signal }));
      const file = got instanceof Blob ? got : await readAll(got, (part) => (this._part = part));
      signal.throwIfAborted();
      const name = this.filename || (got instanceof Blob ? '' : fileName(got)) || 'download';
      this.#save(file, name);
      this.show('complete');
      emit(this, 'bb-download', { name, size: file.size });
    } catch (error) {
      if (request.signal.aborted) {
        this.show('idle');
      } else {
        this.show('invalid');
        emit(this, 'bb-error', { error });
      }
    } finally {
      this.#request = undefined;
    }
  }

  #save(file: Blob, name: string): void {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = name;
    link.click();
    // Safari reads the address a moment after the click.
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.renderRoot
      .querySelector<HTMLElement>('[part~="fill"]')
      ?.style.setProperty('--_part', String(this._part ?? 0));
  }

  protected override renderBehind(): unknown {
    return this._state === 'loading'
      ? html`<span part="fill" data-testid=${ifDefined(this.testIdFor('fill'))}></span>`
      : nothing;
  }
}
