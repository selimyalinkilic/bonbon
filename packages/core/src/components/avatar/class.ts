import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';

import { groupStyles, styles } from './avatar.styles.js';
import { strings } from './avatar.strings.js';

const PERSON = 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0';
const TINTS = 6;

/** `Ada Lovelace` becomes `AL`, `Ada` becomes `A`. */
function initials(name: string, lang: string): string {
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0]!, words.at(-1)!] : words;
  // By code point, so that a letter outside the basic plane is not cut in half.
  return picked
    .map((word) => [...word][0] ?? '')
    .join('')
    .toLocaleUpperCase(lang);
}

/** The same name always gets the same pastel. */
const tint = (name: string): number =>
  [...name].reduce((sum, char) => (sum * 31 + char.codePointAt(0)!) % 9973, 7) % TINTS;

/**
 * A person as a picture, or as initials on a color that belongs to the name.
 *
 * @tag bb-avatar
 * @summary Round or square picture of a person with initials as the fallback and an optional status.
 * @state idle | loading | ready | missing
 * @testid-part base image status
 * @motion picture fades in over the initials
 * @since 0.1.0
 * @csspart base - The circle
 * @csspart image - The picture
 * @csspart status - The status dot
 * @cssprop --bb-avatar-size - Width and height
 * @cssprop --bb-avatar-bg - Background behind the initials
 */
export class BbAvatar extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    name: { type: String, reflect: true },
    src: { type: String, reflect: true },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    status: { type: String, reflect: true },
    _state: { state: true },
  };

  /** Name of the person; gives the initials, the color and the accessible name. */
  declare name: string;
  /** Address of the picture; the initials show without one and when it fails. */
  declare src: string;
  /** Size: `sm`, `md` or `lg`. */
  declare size: 'sm' | 'md' | 'lg';
  /** `round`, or `square` with soft corners, as for a company or a project. */
  declare shape: 'round' | 'square';
  /** Status dot: `online`, `away`, `busy` or unset for none. */
  declare status: 'online' | 'away' | 'busy' | undefined;
  declare _state: 'loading' | 'ready' | 'missing';

  constructor() {
    super();
    this.name = '';
    this.src = '';
    this.size = 'md';
    this.shape = 'round';
    this.status = undefined;
    this._state = 'loading';
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('src')) this._state = 'loading';
    this.setState(this.src ? this._state : 'idle');
    this.setAttribute('data-tint', String(tint(this.name)));
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!changed.has('src')) return;
    // Server rendered or cached: it may have finished before anyone listened.
    const image = this.renderRoot.querySelector('img');
    if (image?.complete) this._state = image.naturalWidth > 0 ? 'ready' : 'missing';
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const label = [this.name, this.status && this.t(this.status)].filter(Boolean).join(', ');
    return html`<span
        part="base"
        class="circle"
        role=${ifDefined(label ? 'img' : undefined)}
        aria-label=${ifDefined(label || undefined)}
        aria-hidden=${ifDefined(label ? undefined : 'true')}
        data-testid=${testid('base')}
        >${
          this.name.trim()
            ? html`<span>${initials(this.name, this.language)}</span>`
            : html`<svg viewBox="0 0 24 24">${svg`<path d=${PERSON}></path>`}</svg>`
        }${
          this.src && this._state !== 'missing'
            ? html`<img
                part="image"
                src=${this.src}
                alt=""
                data-testid=${testid('image')}
                @load=${() => (this._state = 'ready')}
                @error=${() => (this._state = 'missing')}
              />`
            : nothing
        }</span
      >${
        this.status
          ? html`<span part="status" aria-hidden="true" data-testid=${testid('status')}></span>`
          : nothing
      }`;
  }
}

/**
 * Avatars that overlap; the ones over `max` become a number.
 *
 * @tag bb-avatar-group
 * @summary Row of overlapping avatars with a "+3" for the rest.
 * @state idle
 * @testid-part base more
 * @motion an avatar rises under the pointer
 * @since 0.1.0
 * @slot - The `bb-avatar` elements
 * @csspart base - The row
 * @csspart more - The number of avatars that are not shown
 * @cssprop --bb-avatar-size - Width and height of each avatar
 */
export class BbAvatarGroup extends BonbonElement {
  static override styles = [BonbonElement.styles, groupStyles];
  static override strings = strings;
  static override properties = {
    label: { type: String, reflect: true },
    max: { type: Number, reflect: true },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    _over: { state: true },
  };

  /** Accessible name of the group, for example "Team". */
  declare label: string;
  /** Most avatars shown (0 = all). */
  declare max: number;
  /** Size of every avatar: `sm`, `md` or `lg`. */
  declare size: 'sm' | 'md' | 'lg';
  /** Shape of every avatar: `round` or `square`. */
  declare shape: 'round' | 'square';
  declare _over: number;

  constructor() {
    super();
    this.label = '';
    this.max = 0;
    this.size = 'md';
    this.shape = 'round';
    this._over = 0;
  }

  protected override willUpdate(): void {
    this.setState('idle');
    if (!isServer) this.#sync();
  }

  readonly #sync = (): void => {
    const avatars = [...this.querySelectorAll<BbAvatar>(':scope > bb-avatar')];
    const shown = this.max > 0 ? this.max : avatars.length;
    for (const [i, avatar] of avatars.entries()) {
      avatar.setAttribute('size', this.size);
      avatar.setAttribute('shape', this.shape);
      avatar.toggleAttribute('data-over', i >= shown);
    }
    this._over = Math.max(0, avatars.length - shown);
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<div
      part="base"
      role="group"
      aria-label=${ifDefined(this.label || undefined)}
      data-testid=${testid('base')}
    >
      <slot @slotchange=${this.#sync}></slot>
      ${
        this._over > 0
          ? html`<span part="more" class="circle" data-testid=${testid('more')}
              ><span aria-hidden="true">+${this._over}</span
              ><span class="sr">${this.t('more').replace('{n}', String(this._over))}</span></span
            >`
          : nothing
      }
    </div>`;
  }
}
