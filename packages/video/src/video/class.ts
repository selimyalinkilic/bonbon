import { BonbonElement, emit, isReduced } from 'bonbon-ui/internal';
import 'bonbon-ui/loading-dots';
import 'bonbon-ui/menu';
import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { clock, spoken } from './time.js';
import { strings } from './video.strings.js';
import { styles } from './video.styles.js';

const ICONS = {
  play: 'M8 5l11 7-11 7z',
  pause: 'M8 5v14M16 5v14',
  replay: 'M5 5v5h5M5.5 10a7.5 7.5 0 1 1-1 4.5',
  back: 'M11 6l-6 6 6 6M19 6l-6 6 6 6',
  forward: 'M13 6l6 6-6 6M5 6l6 6-6 6',
  mute: 'M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',
  unmute: 'M4 9.5v5h3.5L12 19V5L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5',
  captions: 'M4 5h16v14H4zM10.5 10.5a2 2 0 1 0 0 3M17 10.5a2 2 0 1 0 0 3',
  speed: 'M4.5 17a8.5 8.5 0 1 1 15 0M12 14l4-5',
  language: 'M4 6h10M9 4v2M12 6c-1 4-4 7-8 8M6 9c1 2 4 4 6 5M12 20l4-10 4 10M13.5 17h5',
  pip: 'M4 5h16v14H4zM12.5 12.5h5v4h-5z',
  fullscreen: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  exitFullscreen: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
};
type Icon = keyof typeof ICONS;

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
/** Seconds an arrow key moves. */
const STEP = 5;
/** How long the controls stay in full screen without a move. */
const IDLE = 2500;

/** What the page has to know of the video, read anew after each of its events. */
const WATCHED = [
  'play',
  'pause',
  'ended',
  'timeupdate',
  'seeking',
  'seeked',
  'durationchange',
  'progress',
  'volumechange',
  'ratechange',
  'waiting',
  'playing',
  'canplay',
  'emptied',
  'loadedmetadata',
  'error',
] as const;

/** The one that plays with sound: another one that starts silences it. */
let playing: HTMLVideoElement | undefined;

/**
 * A video player around your own video element.
 *
 * @tag bb-video
 * @summary Gives a native video the same controls in every browser: position, volume, captions, speed, full screen; without script the browser shows its own.
 * @state idle | active | complete | invalid
 * @testid-part base start bar play back forward seek time mute volume captions language speed pip download fullscreen
 * @motion the start button pops, the bar fades in full screen
 * @since 0.1.0
 * @slot - Your `video` element, with its sources and tracks
 * @csspart base - The box of the video and the bar
 * @csspart stage - The area of the video
 * @csspart start - The large button on a video that has not begun
 * @csspart bar - The row of controls
 * @csspart play - Plays and pauses
 * @csspart back - Goes back some seconds, with `skip`
 * @csspart forward - Goes forward some seconds, with `skip`
 * @csspart seek - The line of the position
 * @csspart time - The time now and the length
 * @csspart mute - Turns the sound off and on
 * @csspart volume - The line of the volume
 * @csspart captions - Turns the captions on and off
 * @csspart language - The menu of caption languages, when there are several
 * @csspart speed - The menu of speeds
 * @csspart pip - Puts the video into a small window
 * @csspart download - The link that saves the file
 * @csspart fullscreen - Turns full screen on and off
 * @csspart failed - The message when the video cannot be played
 * @fires {CustomEvent<{ rate: number }>} bb-speed - The user chose another speed
 */
export class BbVideo extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String },
    skip: { type: Number },
    speed: { type: Boolean, reflect: true },
    pip: { type: Boolean, reflect: true },
    download: { type: Boolean, reflect: true },
    noFullscreen: { type: Boolean, reflect: true, attribute: 'no-fullscreen' },
    noVolume: { type: Boolean, reflect: true, attribute: 'no-volume' },
    noKeys: { type: Boolean, reflect: true, attribute: 'no-keys' },
    mix: { type: Boolean, reflect: true },
    _film: { state: true },
    _full: { state: true },
    _idle: { state: true },
    _failed: { state: true },
    _waiting: { state: true },
  };

  /** Accessible name of the player. */
  declare label: string;
  /** Shows two buttons that go back and forward by this many seconds. */
  declare skip: number;
  /** Shows a menu with speeds. */
  declare speed: boolean;
  /** Shows a button for the small window above other pages, where the browser has one. */
  declare pip: boolean;
  /** Shows a link that saves the file. */
  declare download: boolean;
  /** Leaves the full screen button out. */
  declare noFullscreen: boolean;
  /** Leaves the sound buttons out, for a video without sound. */
  declare noVolume: boolean;
  /** Turns the keys of the player off; its buttons still work with the keyboard. */
  declare noKeys: boolean;
  /** Plays along with other videos, which otherwise pause. */
  declare mix: boolean;
  declare _film: HTMLVideoElement | undefined;
  declare _full: boolean;
  declare _idle: boolean;
  declare _failed: boolean;
  declare _waiting: boolean;

  #timer: ReturnType<typeof setTimeout> | undefined;
  /** The captions that were on last. */
  #track: TextTrack | undefined;

  constructor() {
    super();
    this.label = '';
    this.skip = 0;
    this.speed = false;
    this.pip = false;
    this.download = false;
    this.noFullscreen = false;
    this.noVolume = false;
    this.noKeys = false;
    this.mix = false;
    this._film = undefined;
    this._full = false;
    this._idle = false;
    this._failed = false;
    this._waiting = false;
    if (isServer) return;
    this.addEventListener('keydown', this.#onKeydown);
    for (const type of ['pointermove', 'pointerdown', 'focusin'])
      this.addEventListener(type, this.#wake);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.#adopt();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#release();
    clearTimeout(this.#timer);
  }

  protected override firstUpdated(): void {
    // In server markup the slot is filled before anyone hears of it.
    this.#adopt();
    const base = this.renderRoot.querySelector('[part~="base"]');
    base?.addEventListener('fullscreenchange', () => {
      this._full = (this.renderRoot as ShadowRoot).fullscreenElement === base;
      this.#wake();
    });
    // The play button is the way for the keyboard.
    const stage = this.renderRoot.querySelector('[part~="stage"]');
    stage?.addEventListener('click', (event) => {
      if (event.target !== this._film) return;
      // In full screen a finger first asks for the controls.
      if ((event as PointerEvent).pointerType === 'touch' && this._full) return;
      this.toggle();
    });
    stage?.addEventListener('dblclick', (event) => {
      if (event.target === this._film && !this.noFullscreen) void this.#toggleFull();
    });
  }

  protected override willUpdate(_changed: PropertyValues<this>): void {
    const film = this._film;
    this.setState(
      this._failed
        ? 'invalid'
        : film?.ended
          ? 'complete'
          : film && !film.paused
            ? 'active'
            : 'idle',
    );
  }

  /** Play or pause. */
  toggle(): void {
    const film = this._film;
    if (!film) return;
    // The browser may refuse; the button then still says Play.
    if (film.paused) film.play().catch(() => undefined);
    else film.pause();
  }

  #adopt(): void {
    const film = this.querySelector('video') ?? undefined;
    if (film === this._film) return;
    this.#release();
    if (!film) return;
    this._film = film;
    this._failed = film.error !== null;
    film.controls = false;
    for (const type of WATCHED) film.addEventListener(type, this.#onFilm);
    // A source that fails tells it itself, and the event does not bubble.
    film.addEventListener('error', this.#onError, true);
    for (const type of ['addtrack', 'change']) film.textTracks.addEventListener(type, this.#onFilm);
  }

  #release(): void {
    const film = this._film;
    if (!film) return;
    for (const type of WATCHED) film.removeEventListener(type, this.#onFilm);
    film.removeEventListener('error', this.#onError, true);
    for (const type of ['addtrack', 'change'])
      film.textTracks.removeEventListener(type, this.#onFilm);
    film.controls = true;
    if (playing === film) playing = undefined;
    this._film = undefined;
  }

  readonly #onFilm = (event: Event): void => {
    const film = this._film;
    if (!film) return;
    if (event.type === 'waiting') this._waiting = true;
    if (['playing', 'canplay', 'pause', 'emptied', 'seeked'].includes(event.type))
      this._waiting = false;
    if (event.type === 'emptied' || event.type === 'loadedmetadata') this._failed = false;
    if (event.type === 'play' && !this.mix && !film.muted) {
      if (playing !== film) playing?.pause();
      playing = film;
    }
    if (event.type === 'play' || event.type === 'pause') this.#wake();
    this.requestUpdate();
  };

  readonly #onError = (event: Event): void => {
    // Of several sources only the last one is the end.
    const sources = this._film?.querySelectorAll('source') ?? [];
    if (event.target instanceof HTMLTrackElement) return;
    if (event.target instanceof HTMLSourceElement && event.target !== sources[sources.length - 1])
      return;
    this._failed = true;
  };

  /** In full screen the controls go when nobody moves, and come back with the first move. */
  readonly #wake = (): void => {
    clearTimeout(this.#timer);
    this._idle = false;
    if (!this._full || !this._film || this._film.paused) return;
    this.#timer = setTimeout(() => {
      const open = this.renderRoot.querySelector('bb-menu[open]');
      this._idle = !open && this._full && !this._film?.paused;
    }, IDLE);
  };

  #seek(to: number): void {
    const film = this._film;
    if (!film || !Number.isFinite(film.duration)) return;
    film.currentTime = Math.min(film.duration, Math.max(0, to));
    this.requestUpdate();
  }

  #loud(by: number): void {
    const film = this._film;
    if (!film) return;
    film.volume = Math.min(1, Math.max(0, Math.round((film.volume + by) * 100) / 100));
    film.muted = film.volume === 0;
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    const film = this._film;
    if (!film || this.noKeys || event.defaultPrevented) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const at = event.composedPath()[0] as Element;
    // The menus have keys of their own.
    if (at.closest('bb-menu') && (event.key.startsWith('Arrow') || event.key.length === 1)) return;
    const volume = at.matches('.volume');
    const { key } = event;
    if (key === ' ' && at.closest('button, a')) return;
    if (key === ' ' || key === 'k') this.toggle();
    else if (volume && key.startsWith('Arrow'))
      this.#loud(key === 'ArrowUp' || key === 'ArrowRight' ? 0.1 : -0.1);
    else if (key === 'ArrowLeft') this.#seek(film.currentTime - STEP);
    else if (key === 'ArrowRight') this.#seek(film.currentTime + STEP);
    else if (key === 'ArrowUp') this.#loud(0.1);
    else if (key === 'ArrowDown') this.#loud(-0.1);
    else if (key === 'Home') this.#seek(0);
    else if (key === 'End') this.#seek(film.duration);
    else if (key === 'm') film.muted = !film.muted;
    else if (key === 'c') this.#toggleCaptions();
    else if (key === 'f' && !this.noFullscreen) void this.#toggleFull();
    else return;
    event.preventDefault();
  };

  get #tracks(): TextTrack[] {
    return [...(this._film?.textTracks ?? [])].filter(({ kind }) =>
      ['captions', 'subtitles'].includes(kind),
    );
  }

  #show(track: TextTrack | undefined): void {
    for (const one of this.#tracks) one.mode = one === track ? 'showing' : 'disabled';
    if (track) this.#track = track;
    this.requestUpdate();
  }

  #toggleCaptions(): void {
    const tracks = this.#tracks;
    const on = tracks.find(({ mode }) => mode === 'showing');
    if (on) this.#track = on;
    this.#show(on ? undefined : (this.#track ?? tracks[0]));
  }

  async #toggleFull(): Promise<void> {
    const film = this._film as (HTMLVideoElement & { webkitEnterFullscreen?(): void }) | undefined;
    try {
      if (this._full) await document.exitFullscreen();
      else if (document.fullscreenEnabled)
        await this.renderRoot.querySelector('[part~="base"]')?.requestFullscreen();
      // An iPhone has full screen only for the video itself, with the controls of the system.
      else film?.webkitEnterFullscreen?.();
    } catch {
      // The browser or the page around this one does not allow it.
    }
  }

  async #togglePip(): Promise<void> {
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await this._film?.requestPictureInPicture();
    } catch {
      // Not before the video is loaded, or not allowed.
    }
  }

  #icon(icon: Icon) {
    return html`<svg viewBox="0 0 24 24" aria-hidden="true" class=${icon}>
      ${svg`<path d=${ICONS[icon]}></path>`}
    </svg>`;
  }

  #button(part: string, icon: Icon, label: string, onClick: () => void, pressed?: boolean) {
    return html`<button
      part=${part}
      type="button"
      aria-label=${label}
      title=${label}
      aria-pressed=${ifDefined(pressed === undefined ? undefined : pressed ? 'true' : 'false')}
      data-testid=${ifDefined(this.testIdFor(part))}
      @click=${onClick}
    >
      ${this.#icon(icon)}
    </button>`;
  }

  #menu(part: 'speed' | 'language', items: { value: string; text: string; on: boolean }[]) {
    const label = this.t(part);
    return html`<bb-menu
      placement="top-end"
      label=${label}
      @bb-choose=${(event: CustomEvent<{ value: string }>) => {
        event.stopPropagation();
        this.#choose(part, event.detail.value);
        // One of many: with the choice made the menu is done.
        (event.currentTarget as HTMLElement & { close(): void }).close();
      }}
      @bb-open=${(event: Event) => event.stopPropagation()}
      @bb-close=${(event: Event) => event.stopPropagation()}
    >
      <button
        slot="trigger"
        part=${part}
        type="button"
        aria-label=${label}
        title=${label}
        data-testid=${ifDefined(this.testIdFor(part))}
      >
        ${this.#icon(part)}
      </button>
      ${items.map(
        ({ value, text, on }) =>
          html`<bb-menu-item type="checkbox" value=${value} .checked=${on}>${text}</bb-menu-item>`,
      )}
    </bb-menu>`;
  }

  #choose(part: 'speed' | 'language', value: string): void {
    if (part === 'language') this.#show(this.#tracks[Number(value)]);
    else if (this._film) {
      this._film.playbackRate = Number(value);
      emit(this, 'bb-speed', { rate: Number(value) });
    }
    // One of them is on, also when it was chosen again.
    this.renderRoot.querySelectorAll('bb-menu-item').forEach((item) => {
      if (item.closest('bb-menu')?.querySelector(`[part="${part}"]`))
        item.checked = item.value === value;
    });
  }

  #line(
    part: 'seek' | 'volume',
    value: number,
    max: number,
    text: string,
    onInput: (value: number) => void,
    loaded = 0,
  ) {
    const share = max > 0 ? value / max : 0;
    return html`<div part=${part} data-testid=${ifDefined(this.testIdFor(part))}>
      <svg class="line" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 1">
        ${svg`<rect class="loaded" width=${loaded * 100} height="1"></rect>
          <rect class="done" width=${share * 100} height="1"></rect>`}
      </svg>
      <input
        class=${part}
        type="range"
        min="0"
        max=${max}
        step=${part === 'seek' ? 0.1 : 0.05}
        .value=${String(value)}
        aria-label=${this.t(part)}
        aria-valuetext=${text}
        ?disabled=${max === 0}
        @input=${(event: Event) => onInput(Number((event.target as HTMLInputElement).value))}
      />
    </div>`;
  }

  #renderBar(film: HTMLVideoElement) {
    const { currentTime: now, muted, volume, ended, paused } = film;
    const total = Number.isFinite(film.duration) ? film.duration : 0;
    const lang = this.closest('[lang]')?.getAttribute('lang') || 'en';
    const place = this.t('time')
      .replace('{now}', spoken(now, lang))
      .replace('{total}', spoken(total, lang));
    const skip = Math.max(0, Number(this.skip) || 0);
    const tracks = this.#tracks;
    const quiet = muted || volume === 0;
    const by = (key: 'back' | 'forward') => this.t(key).replace('{n}', String(skip));
    const play = ended ? 'replay' : paused ? 'play' : 'pause';
    const loaded =
      total > 0 && film.buffered.length > 0
        ? film.buffered.end(film.buffered.length - 1) / total
        : 0;
    return html`
      ${this.#line('seek', Math.min(now, total), total, place, (to) => this.#seek(to), loaded)}
      <div class="row">
        ${this.#button('play', play, this.t(play), () => this.toggle())}
        ${
          skip > 0
            ? html`${this.#button('back', 'back', by('back'), () => this.#seek(now - skip))}
              ${this.#button('forward', 'forward', by('forward'), () => this.#seek(now + skip))}`
            : nothing
        }
        ${
          this.noVolume
            ? nothing
            : html`<div class="sound">
                ${this.#button(
                  'mute',
                  quiet ? 'unmute' : 'mute',
                  this.t(quiet ? 'unmute' : 'mute'),
                  () => {
                    film.muted = !quiet;
                    if (quiet && volume === 0) film.volume = 0.5;
                  },
                )}
                ${this.#line(
                  'volume',
                  quiet ? 0 : volume,
                  1,
                  `${Math.round((quiet ? 0 : volume) * 100)}%`,
                  (to) => {
                    film.volume = to;
                    film.muted = to === 0;
                  },
                )}
              </div>`
        }
        <span part="time" data-testid=${ifDefined(this.testIdFor('time'))}
          >${clock(now)}<span class="total"> / ${clock(total)}</span></span
        >
        <span class="gap"></span>
        ${
          tracks.length > 0
            ? this.#button(
                'captions',
                'captions',
                this.t('captions'),
                () => this.#toggleCaptions(),
                tracks.some(({ mode }) => mode === 'showing'),
              )
            : nothing
        }
        ${
          tracks.length > 1
            ? this.#menu(
                'language',
                tracks.map((track, i) => ({
                  value: String(i),
                  text: track.label || track.language,
                  on: track.mode === 'showing',
                })),
              )
            : nothing
        }
        ${
          this.speed
            ? this.#menu(
                'speed',
                SPEEDS.map((rate) => ({
                  value: String(rate),
                  text: rate === 1 ? this.t('normal') : `${rate}×`,
                  on: film.playbackRate === rate,
                })),
              )
            : nothing
        }
        ${
          this.pip && document.pictureInPictureEnabled
            ? this.#button('pip', 'pip', this.t('pip'), () => void this.#togglePip())
            : nothing
        }
        ${
          this.download
            ? html`<a
                part="download"
                href=${film.currentSrc || film.src}
                download
                aria-label=${this.t('download')}
                title=${this.t('download')}
                data-testid=${ifDefined(this.testIdFor('download'))}
                >${this.#icon('download')}</a
              >`
            : nothing
        }
        ${
          !this.noFullscreen &&
          (document.fullscreenEnabled || 'webkitEnterFullscreen' in HTMLVideoElement.prototype)
            ? this.#button(
                'fullscreen',
                this._full ? 'exitFullscreen' : 'fullscreen',
                this.t(this._full ? 'exitFullscreen' : 'fullscreen'),
                () => void this.#toggleFull(),
              )
            : nothing
        }
      </div>
    `;
  }

  override render() {
    const film = this._film;
    const fresh = film && film.paused && film.currentTime === 0 && !film.ended && !this._failed;
    return html`<div
      part="base"
      role="group"
      aria-label=${this.label || this.ariaLabel || this.t('label')}
      class=${this._idle ? 'idle' : ''}
      data-testid=${ifDefined(this.testIdFor('base'))}
    >
      <div part="stage">
        <slot @slotchange=${() => this.#adopt()}></slot>
        ${fresh ? this.#button('start', 'play', this.t('play'), () => this.toggle()) : nothing}
        ${
          this._waiting && !this._failed && !isReduced(this)
            ? html`<bb-loading-dots aria-hidden="true"></bb-loading-dots>`
            : nothing
        }
        <p part="failed" role="alert" ?hidden=${!this._failed}>
          ${this._failed ? this.t('failed') : nothing}
        </p>
      </div>
      <div part="bar" data-testid=${ifDefined(this.testIdFor('bar'))}>
        ${film ? this.#renderBar(film) : nothing}
      </div>
    </div>`;
  }
}
