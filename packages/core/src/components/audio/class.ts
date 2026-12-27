import { html, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { clock, spoken } from '../../internal/clock.js';
import { isRtl, logicalStep } from '../../internal/dir.js';
import { emit } from '../../internal/events.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { toNumber } from '../../internal/number.js';

import { strings } from './audio.strings.js';
import { styles } from './audio.styles.js';
import { parsePeaks, readPeaks } from './peaks.js';

const ICONS = {
  play: 'M8 5l11 7-11 7z',
  pause: 'M8 5v14M16 5v14',
  replay: 'M5 5v5h5M5.5 10a7.5 7.5 0 1 1-1 4.5',
  back: 'M11 6l-6 6 6 6M19 6l-6 6 6 6',
  forward: 'M13 6l6 6-6 6M5 6l6 6-6 6',
  mute: 'M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',
  unmute: 'M4 9.5v5h3.5L12 19V5L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
};
type Icon = keyof typeof ICONS;

/** The button goes through them, from the normal one on. */
const SPEEDS = [1, 1.25, 1.5, 2, 0.75];
/** Seconds an arrow key moves. */
const STEP = 5;

/** What the page has to know of the sound, read anew after each of its events. */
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
  'emptied',
  'loadedmetadata',
] as const;

/** The one that plays: another one that starts stops it. */
let playing: HTMLAudioElement | undefined;

/**
 * An audio player around your own audio element.
 *
 * @tag bb-audio
 * @summary Gives a native audio element the same controls in every browser, with a waveform when wanted; without script the browser shows its own.
 * @state idle | active | complete | invalid
 * @testid-part base heading description play back forward seek time mute volume speed download
 * @motion the play button lifts and sinks
 * @since 0.1.0
 * @slot - Your `audio` element, with its sources
 * @slot cover - A picture, for example the cover of an album
 * @slot heading - Title, when it needs markup
 * @csspart base - The box of the player
 * @csspart heading - The title
 * @csspart description - The line under the title
 * @csspart play - Plays and pauses
 * @csspart back - Goes back some seconds, with `skip`
 * @csspart forward - Goes forward some seconds, with `skip`
 * @csspart seek - The line or the waveform of the position
 * @csspart time - The time now and the length
 * @csspart mute - Turns the sound off and on
 * @csspart volume - The line of the volume
 * @csspart speed - Goes to the next speed
 * @csspart download - The link that saves the file
 * @csspart failed - The message when the file cannot be played
 * @cssprop --bb-audio-cover-size - Side of the picture
 * @fires {CustomEvent<{ rate: number }>} bb-speed - The user chose another speed
 */
export class BbAudio extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    heading: { type: String },
    description: { type: String },
    label: { type: String },
    peaks: { type: String },
    waveform: { type: Boolean, reflect: true },
    skip: { type: Number },
    speed: { type: Boolean, reflect: true },
    download: { type: Boolean, reflect: true },
    noVolume: { type: Boolean, reflect: true, attribute: 'no-volume' },
    mix: { type: Boolean, reflect: true },
    _sound: { state: true },
    _failed: { state: true },
    _read: { state: true },
  };

  /** Title of the recording; the slot of the same name takes markup. */
  declare heading: string;
  /** Line under the title, for example who speaks. */
  declare description: string;
  /** Accessible name of the player; the title when empty. */
  declare label: string;
  /** Heights of the waveform from 0 to 1, separated by commas, for a file whose peaks are known. */
  declare peaks: string;
  /** Draws the waveform from the file itself, which the browser loads for it. */
  declare waveform: boolean;
  /** Shows two buttons that go back and forward by this many seconds. */
  declare skip: number;
  /** Shows a button with the speed. */
  declare speed: boolean;
  /** Shows a link that saves the file. */
  declare download: boolean;
  /** Leaves the sound buttons out. */
  declare noVolume: boolean;
  /** Plays along with other players, which otherwise pause. */
  declare mix: boolean;
  declare _sound: HTMLAudioElement | undefined;
  declare _failed: boolean;
  /** The peaks that were read from the file. */
  declare _read: number[];

  #reading: AbortController | undefined;
  #readFrom = '';

  constructor() {
    super();
    this.heading = '';
    this.description = '';
    this.label = '';
    this.peaks = '';
    this.waveform = false;
    this.skip = 0;
    this.speed = false;
    this.download = false;
    this.noVolume = false;
    this.mix = false;
    this._sound = undefined;
    this._failed = false;
    this._read = [];
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.#adopt();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#release();
  }

  protected override firstUpdated(): void {
    // In server markup the slot is filled before anyone hears of it.
    this.#adopt();
  }

  protected override willUpdate(_changed: PropertyValues<this>): void {
    const sound = this._sound;
    this.setState(
      this._failed
        ? 'invalid'
        : sound?.ended
          ? 'complete'
          : sound && !sound.paused
            ? 'active'
            : 'idle',
    );
  }

  protected override updated(): void {
    void this.#listen();
  }

  /** Play or pause. */
  toggle(): void {
    const sound = this._sound;
    if (!sound) return;
    // The browser may refuse; the button then still says Play.
    if (sound.paused) sound.play().catch(() => undefined);
    else sound.pause();
  }

  readonly #adopt = (): void => {
    const sound = this.querySelector('audio') ?? undefined;
    if (sound === this._sound) return;
    this.#release();
    if (!sound) return;
    this._sound = sound;
    this._failed = sound.error !== null;
    // Without its controls the browser does not show it at all.
    sound.controls = false;
    for (const type of WATCHED) sound.addEventListener(type, this.#onSound);
    // A source that fails tells it itself, and the event does not bubble.
    sound.addEventListener('error', this.#onError, true);
  };

  #release(): void {
    this.#reading?.abort();
    this.#readFrom = '';
    const sound = this._sound;
    if (!sound) return;
    for (const type of WATCHED) sound.removeEventListener(type, this.#onSound);
    sound.removeEventListener('error', this.#onError, true);
    sound.controls = true;
    if (playing === sound) playing = undefined;
    this._sound = undefined;
  }

  readonly #onSound = (event: Event): void => {
    const sound = this._sound;
    if (!sound) return;
    if (event.type === 'emptied' || event.type === 'loadedmetadata') this._failed = false;
    if (event.type === 'play' && !this.mix) {
      if (playing !== sound) playing?.pause();
      playing = sound;
    }
    this.requestUpdate();
  };

  readonly #onError = (event: Event): void => {
    // Of several sources only the last one is the end.
    const sources = this._sound?.querySelectorAll('source') ?? [];
    if (event.target instanceof HTMLSourceElement && event.target !== sources[sources.length - 1])
      return;
    this._failed = true;
  };

  /** Read the peaks once for every file. */
  async #listen(): Promise<void> {
    const url = this._sound?.currentSrc ?? '';
    if (!this.waveform || this.peaks || !url || url === this.#readFrom) return;
    this.#readFrom = url;
    this.#reading?.abort();
    const reading = new AbortController();
    this.#reading = reading;
    this._read = [];
    // A file that cannot be read has a plain line; it may still play.
    const peaks = await readPeaks(url, reading.signal).catch(() => []);
    if (!reading.signal.aborted) this._read = peaks;
  }

  #seek(to: number): void {
    const sound = this._sound;
    if (!sound || !Number.isFinite(sound.duration)) return;
    sound.currentTime = Math.min(sound.duration, Math.max(0, to));
    this.requestUpdate();
  }

  /** The steps of the native input are far too small here. */
  readonly #onSeekKey = (event: KeyboardEvent): void => {
    const sound = this._sound;
    if (!sound || event.ctrlKey || event.metaKey || event.altKey) return;
    const { key } = event;
    const by = key === 'ArrowUp' ? 1 : key === 'ArrowDown' ? -1 : logicalStep(key, isRtl(this));
    if (key === ' ') this.toggle();
    else if (by) this.#seek(sound.currentTime + by * STEP);
    else if (key === 'Home') this.#seek(0);
    else if (key === 'End') this.#seek(sound.duration);
    else return;
    event.preventDefault();
  };

  readonly #nextSpeed = (): void => {
    const sound = this._sound;
    if (!sound) return;
    const rate = SPEEDS[(SPEEDS.indexOf(sound.playbackRate) + 1) % SPEEDS.length] ?? 1;
    sound.playbackRate = rate;
    emit(this, 'bb-speed', { rate });
  };

  #icon(icon: Icon) {
    return html`<svg viewBox="0 0 24 24" aria-hidden="true" class=${icon}>
      ${svg`<path d=${ICONS[icon]}></path>`}
    </svg>`;
  }

  #button(part: string, icon: Icon, label: string, onClick: () => void) {
    return html`<button
      part=${part}
      type="button"
      aria-label=${label}
      title=${label}
      data-testid=${ifDefined(this.testIdFor(part))}
      @click=${onClick}
    >
      ${this.#icon(icon)}
    </button>`;
  }

  #line(share: number, loaded = 0) {
    return html`<svg class="line" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 1">
      ${svg`<rect class="loaded" width=${loaded * 100} height="1"></rect>
        <rect class="done" width=${share * 100} height="1"></rect>`}
    </svg>`;
  }

  #wave(peaks: number[], share: number) {
    const count = peaks.length;
    return html`<svg
      class="wave"
      aria-hidden="true"
      preserveAspectRatio="none"
      viewBox="0 0 ${count} 100"
    >
      ${svg`<rect class="done" width=${share * count} height="100"></rect>`}
      ${peaks.map((peak, i) => {
        // Silence is still a dot, so the line does not break off.
        const height = Math.max(6, peak * 84);
        return svg`<rect
          class=${(i + 0.5) / count <= share ? 'heard' : ''}
          x=${i + 0.2} y=${50 - height / 2} width="0.6" height=${height}></rect>`;
      })}
    </svg>`;
  }

  #range(
    part: 'seek' | 'volume',
    value: number,
    max: number,
    text: string,
    drawing: unknown,
    onInput: (value: number) => void,
  ) {
    return html`<div part=${part} data-testid=${ifDefined(this.testIdFor(part))}>
      ${drawing}
      <input
        type="range"
        min="0"
        max=${max}
        step=${part === 'seek' ? 0.1 : 0.05}
        .value=${String(value)}
        aria-label=${this.t(part)}
        aria-valuetext=${text}
        ?disabled=${max === 0}
        @keydown=${part === 'seek' ? this.#onSeekKey : nothing}
        @input=${(event: Event) => onInput(Number((event.target as HTMLInputElement).value))}
      />
    </div>`;
  }

  #controls(sound: HTMLAudioElement) {
    const { muted, volume, ended, paused, buffered } = sound;
    const total = Number.isFinite(sound.duration) ? sound.duration : 0;
    const now = Math.min(sound.currentTime, total || Infinity);
    const share = total > 0 ? now / total : 0;
    const loaded = total > 0 && buffered.length > 0 ? buffered.end(buffered.length - 1) / total : 0;
    const peaks = this.peaks ? parsePeaks(this.peaks) : this.waveform ? this._read : [];
    const place = this.t('time')
      .replace('{now}', spoken(now, this.language))
      .replace('{total}', spoken(total, this.language));
    const skip = Math.max(0, toNumber(this.skip, 0));
    const by = (key: 'back' | 'forward') => this.t(key).replace('{n}', String(skip));
    const quiet = muted || volume === 0;
    const loud = quiet ? 0 : volume;
    const play = ended ? 'replay' : paused ? 'play' : 'pause';
    const rate = `${sound.playbackRate}×`;
    return html`${this.#button('play', play, this.t(play), () => this.toggle())}
      ${this.#range(
        'seek',
        now,
        total,
        place,
        peaks.length > 0 ? this.#wave(peaks, share) : this.#line(share, loaded),
        (to) => this.#seek(to),
      )}
      <span part="time" data-testid=${ifDefined(this.testIdFor('time'))}
        ><bdi dir="ltr">${clock(now)}<span class="total"> / ${clock(total)}</span></bdi></span
      >
      <div class="tools">
        ${
          skip > 0
            ? html`${this.#button('back', 'back', by('back'), () => this.#seek(now - skip))}
              ${this.#button('forward', 'forward', by('forward'), () => this.#seek(now + skip))}`
            : nothing
        }
        ${
          this.speed
            ? html`<button
                part="speed"
                type="button"
                aria-label="${this.t('speed')}, ${rate}"
                title=${this.t('speed')}
                data-testid=${ifDefined(this.testIdFor('speed'))}
                @click=${this.#nextSpeed}
              >
                <bdi dir="ltr">${rate}</bdi>
              </button>`
            : nothing
        }
        ${
          this.noVolume
            ? nothing
            : html`${this.#button(
                'mute',
                quiet ? 'unmute' : 'mute',
                this.t(quiet ? 'unmute' : 'mute'),
                () => {
                  sound.muted = !quiet;
                  if (quiet && volume === 0) sound.volume = 0.5;
                },
              )}
              ${this.#range(
                'volume',
                loud,
                1,
                `${Math.round(loud * 100)}%`,
                this.#line(loud),
                (to) => {
                  sound.volume = to;
                  sound.muted = to === 0;
                },
              )}`
        }
        ${
          this.download
            ? html`<a
                part="download"
                href=${sound.currentSrc || sound.src}
                download
                aria-label=${this.t('download')}
                title=${this.t('download')}
                data-testid=${ifDefined(this.testIdFor('download'))}
                >${this.#icon('download')}</a
              >`
            : nothing
        }
      </div>`;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const sound = this._sound;
    return html`<div
      part="base"
      role="group"
      aria-label=${this.label || this.ariaLabel || this.heading || this.t('label')}
      data-testid=${testid('base')}
    >
      <slot name="cover"></slot>
      <div class="main">
        <div class="words">
          <div part="heading" data-testid=${testid('heading')}>
            <slot name="heading">${this.heading}</slot>
          </div>
          ${
            this.description
              ? html`<div part="description" data-testid=${testid('description')}>
                  ${this.description}
                </div>`
              : nothing
          }
        </div>
        <div class="row">
          <slot @slotchange=${this.#adopt}></slot>
          ${
            this._failed
              ? html`<p part="failed" role="alert">${this.t('failed')}</p>`
              : sound
                ? this.#controls(sound)
                : nothing
          }
        </div>
      </div>
    </div>`;
  }
}
