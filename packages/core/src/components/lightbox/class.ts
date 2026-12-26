import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';

import { isRtl, logicalStep } from '../../internal/dir.js';
import { emit } from '../../internal/events.js';
import { toNumber } from '../../internal/number.js';
import { BbDialog } from '../dialog/class.js';
import '../loading-dots/index.js';

import { strings } from './lightbox.strings.js';
import { styles } from './lightbox.styles.js';

const CLOSE = 'M6 6l12 12M18 6L6 18';
/** A finger that travels less than this did not swipe. */
const SWIPE = 40;

/**
 * Pictures that open large over the page.
 *
 * @tag bb-lightbox
 * @summary Opens the pictures behind its links in a modal viewer with arrows, keys and swiping; without script the links still work.
 * @state open | closed
 * @testid-part dialog backdrop panel stage picture caption bar previous count next close
 * @motion backdrop fades, the picture grows into place, exit is faster
 * @since 0.1.0
 * @attr {boolean} open - Shows the picture at `index`
 * @attr {string} label - Accessible name of the viewer
 * @slot - Links to large pictures, each with a small `img` inside; `data-caption` on the link is shown below the picture
 * @csspart dialog - The native dialog element
 * @csspart backdrop - The dark layer over the page
 * @csspart panel - The box of the picture and the bar
 * @csspart stage - The area the picture is centered in
 * @csspart picture - The large picture
 * @csspart caption - The text below the picture
 * @csspart bar - The arrows and the place in the row
 * @csspart previous - The arrow to the picture before
 * @csspart count - The place in the row
 * @csspart next - The arrow to the next picture
 * @csspart close - The close button
 * @fires {Event} bb-open - The viewer was opened
 * @fires {Event} bb-after-open - The entrance animation finished
 * @fires {CustomEvent<{ reason: 'escape' | 'backdrop' | 'close-button' | 'api' }>} bb-request-close - Cancelable; call preventDefault() to keep it open
 * @fires {Event} bb-close - The viewer started closing
 * @fires {Event} bb-after-close - The exit animation finished
 * @fires {CustomEvent<{ index: number }>} bb-slide-change - The user went to another picture
 */
export class BbLightbox extends BbDialog {
  static override styles = [...BbDialog.styles, styles];
  static override strings = strings;
  static override properties = {
    index: { type: Number, reflect: true },
    _picture: { state: true },
    _total: { state: true },
    _status: { state: true },
  };

  /** The picture shown, from 0. */
  declare index: number;
  declare _picture: { src: string; alt: string; caption: string } | undefined;
  declare _total: number;
  declare _status: 'loading' | 'ready' | 'failed';

  #start: { id: number; x: number; y: number } | undefined;
  /** A link opened it: the focus then goes to the link of the last picture. */
  #linked = false;

  constructor() {
    super();
    this.index = 0;
    this._picture = undefined;
    this._total = 0;
    this._status = 'loading';
    if (isServer) return;
    this.addEventListener('click', this.#onClick);
    this.addEventListener('bb-after-close', (event) => {
      if (event.target !== this || !this.#linked) return;
      this.#linked = false;
      this.#links[this.index]?.focus();
    });
  }

  get #links(): HTMLAnchorElement[] {
    return [...this.querySelectorAll('a')].filter((a) => a.href && a.querySelector('img'));
  }

  readonly #onClick = (event: MouseEvent): void => {
    // With a key held down the browser opens a tab or saves the file.
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    const link = (event.target as Element).closest('a');
    const at = link ? this.#links.indexOf(link) : -1;
    if (at < 0) return;
    event.preventDefault();
    this.index = at;
    this.#linked = true;
    this.show();
  };

  #go(index: number): void {
    const to = Math.max(0, Math.min(this._total - 1, index));
    if (to === this.index) return;
    this.index = to;
    emit(this, 'bb-slide-change', { index: to });
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const step = logicalStep(event.key, isRtl(this));
    const to = event.key === 'Home' ? 0 : event.key === 'End' ? this._total - 1 : this.index + step;
    if (step === 0 && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    this.#go(to);
  };

  readonly #onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') return;
    // A second finger zooms.
    this.#start = event.isPrimary
      ? { id: event.pointerId, x: event.clientX, y: event.clientY }
      : undefined;
  };

  readonly #onPointerUp = (event: PointerEvent): void => {
    const start = this.#start;
    this.#start = undefined;
    if (start?.id !== event.pointerId || (window.visualViewport?.scale ?? 1) > 1.01) return;
    const x = event.clientX - start.x;
    if (Math.abs(x) < SWIPE || Math.abs(x) < Math.abs(event.clientY - start.y)) return;
    this.#go(this.index + (x < 0 === isRtl(this) ? -1 : 1));
  };

  protected override firstUpdated(): void {
    super.firstUpdated();
    // Beside the picture is the backdrop (Escape and the close button are the keyboard paths).
    this.renderRoot.querySelector('[part~="stage"]')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget && !this.nonDismissible)
        this.requestClose('backdrop');
    });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    // Closed it keeps its picture, which is still leaving.
    if (isServer || !this.open || !(changed.has('open') || changed.has('index'))) return;
    const links = this.#links;
    const link = links[toNumber(this.index, 0)];
    const src = link?.href ?? '';
    if (src !== this._picture?.src) this._status = 'loading';
    this._total = links.length;
    this._picture = link && {
      src,
      alt: link.querySelector('img')!.alt,
      caption: link.dataset['caption'] ?? '',
    };
    // The next ones are there before they are asked for.
    for (const by of [1, -1]) {
      const near = links[this.index + by];
      if (near) new Image().src = near.href;
    }
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const picture = this._picture;
    const total = this._total;
    const place = this.t('count')
      .replace('{n}', String(this.index + 1))
      .replace('{total}', String(total));
    const arrow = (part: 'previous' | 'next', by: number, path: string) =>
      html`<button
        part=${part}
        type="button"
        aria-label=${this.t(part)}
        aria-disabled=${ifDefined(this.index + by < 0 || this.index + by >= total ? 'true' : undefined)}
        data-testid=${testid(part)}
        @click=${() => this.#go(this.index + by)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>
      </button>`;
    return html`<slot></slot>
      <dialog
        part="dialog"
        data-testid=${testid('dialog')}
        aria-label=${this.label || this.ariaLabel || this.t('label')}
        @cancel=${this.onCancel}
        @close=${this.onNativeClose}
        @keydown=${this.#onKeydown}
      >
        <div part="backdrop" data-testid=${testid('backdrop')}></div>
        <div part="panel" data-testid=${testid('panel')}>
          <button
            part="close"
            type="button"
            aria-label=${this.t('close')}
            data-testid=${testid('close')}
            @click=${() => this.requestClose('close-button')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${CLOSE}></path>`}</svg>
          </button>
          <div
            part="stage"
            data-testid=${testid('stage')}
            @pointerdown=${this.#onPointerDown}
            @pointerup=${this.#onPointerUp}
          >
            ${
              picture && this._status !== 'failed'
                ? keyed(
                    picture.src,
                    html`<img
                      part="picture"
                      class=${this._status}
                      src=${picture.src}
                      alt=${picture.alt}
                      draggable="false"
                      data-testid=${testid('picture')}
                      @load=${() => (this._status = 'ready')}
                      @error=${() => (this._status = 'failed')}
                    />`,
                  )
                : nothing
            }${
              picture && this._status === 'loading'
                ? html`<bb-loading-dots aria-hidden="true"></bb-loading-dots>`
                : nothing
            }${picture && this._status === 'failed' ? html`<p class="failed">${this.t('failed')}</p>` : nothing}
          </div>
          ${
            picture?.caption
              ? html`<p part="caption" data-testid=${testid('caption')}>${picture.caption}</p>`
              : nothing
          }
          ${
            total > 1
              ? html`<div part="bar" data-testid=${testid('bar')}>
                  ${arrow('previous', -1, 'M15 5l-7 7 7 7')}
                  <span part="count" aria-hidden="true" data-testid=${testid('count')}
                    >${this.index + 1} / ${total}</span
                  >
                  ${arrow('next', 1, 'M9 5l7 7-7 7')}
                </div>`
              : nothing
          }
          <span class="sr" role="status"
            >${
              picture
                ? [total > 1 && place, this._status === 'failed' ? this.t('failed') : picture.alt]
                    .filter(Boolean)
                    .join(', ')
                : nothing
            }</span
          >
        </div>
      </dialog>`;
  }
}
