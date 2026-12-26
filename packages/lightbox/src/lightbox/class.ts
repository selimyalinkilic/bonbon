import { BbDialog } from 'bonbon-ui/dialog';
import { emit, isReduced, isRtl, logicalStep, toNumber } from 'bonbon-ui/internal';
import 'bonbon-ui/loading-dots';
import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { styleMap } from 'lit/directives/style-map.js';

import { strings } from './lightbox.strings.js';
import { styles } from './lightbox.styles.js';
import { slidesOf, type Slide } from './slides.js';
import { Zoom } from './zoom.js';

export type { Slide };

const ICONS = {
  close: 'M6 6l12 12M18 6L6 18',
  previous: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  play: 'M8 5l11 7-11 7z',
  pause: 'M8 5v14M16 5v14',
  zoomIn: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5L20 20M10.5 8v5M8 10.5h5',
  zoomOut: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5L20 20M8 10.5h5',
  fullscreen: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  exitFullscreen: 'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
};
type Icon = keyof typeof ICONS;
/** A finger that travels less than this did not swipe. */
const SWIPE = 40;
/** How far an arrow key moves a picture that is zoomed. */
const PAN = 80;

/**
 * Pictures and videos that open large over the page.
 *
 * @tag bb-lightbox
 * @summary Opens the pictures and videos behind its links in a modal viewer, with slideshow, zoom, thumbnails and full screen; without script the links still work.
 * @state open | closed
 * @testid-part dialog backdrop panel stage picture video caption bar previous count next close play zoom fullscreen download thumbnails progress
 * @motion backdrop fades, the picture grows or slides into place and follows the finger, exit is faster
 * @since 0.1.0
 * @attr {boolean} open - Shows the slide at `index`
 * @attr {boolean} non-dismissible - Escape, swiping down and clicks beside the picture do not close
 * @attr {string} label - Accessible name of the viewer
 * @slot - Links to large pictures and videos, each with a small `img` inside
 * @csspart dialog - The native dialog element
 * @csspart backdrop - The dark layer over the page
 * @csspart panel - The box of the slide and its buttons
 * @csspart stage - The area the slide is centered in
 * @csspart picture - The large picture
 * @csspart video - The video, or the player of YouTube or Vimeo
 * @csspart caption - The text below the slide
 * @csspart bar - The arrows and the place in the row
 * @csspart previous - The arrow to the slide before
 * @csspart count - The place in the row
 * @csspart next - The arrow to the next slide
 * @csspart tools - The buttons at the top
 * @csspart play - Starts and stops the slideshow
 * @csspart zoom - Makes the picture larger and small again
 * @csspart fullscreen - Turns full screen on and off
 * @csspart download - The link that saves the file
 * @csspart thumbnails - The row of small pictures
 * @csspart thumbnail - One small picture
 * @csspart progress - The time the slide has left
 * @csspart close - The close button
 * @fires {Event} bb-open - The viewer was opened
 * @fires {Event} bb-after-open - The entrance animation finished
 * @fires {CustomEvent<{ reason: 'escape' | 'backdrop' | 'close-button' | 'api' | 'swipe' }>} bb-request-close - Cancelable; call preventDefault() to keep it open
 * @fires {Event} bb-close - The viewer started closing
 * @fires {Event} bb-after-close - The exit animation finished
 * @fires {CustomEvent<{ index: number }>} bb-slide-change - Another slide is shown
 */
export class BbLightbox extends BbDialog {
  static override styles = [...BbDialog.styles, styles];
  static override strings = strings;
  static override properties = {
    index: { type: Number, reflect: true },
    loop: { type: Boolean, reflect: true },
    slideshow: { type: Boolean, reflect: true },
    autoplay: { type: Boolean, reflect: true },
    interval: { type: Number },
    autoplayVideos: { type: Boolean, reflect: true, attribute: 'autoplay-videos' },
    zoom: { type: Boolean, reflect: true },
    fullscreen: { type: Boolean, reflect: true },
    download: { type: Boolean, reflect: true },
    thumbnails: { type: Boolean, reflect: true },
    effect: { type: String, reflect: true },
    drag: { type: String, reflect: true },
    noPullClose: { type: Boolean, reflect: true, attribute: 'no-pull-close' },
    _slides: { state: true },
    _slide: { state: true },
    _status: { state: true },
    _playing: { state: true },
    _zoomed: { state: true },
    _full: { state: true },
  };

  /** The slide shown, from 0. */
  declare index: number;
  /** After the last slide comes the first one. */
  declare loop: boolean;
  /** Shows a button that goes through the slides by itself. */
  declare slideshow: boolean;
  /** Starts the slideshow when the viewer opens. */
  declare autoplay: boolean;
  /** Milliseconds a picture stays in the slideshow; a video stays until its end. */
  declare interval: number;
  /** Videos also start when people come to them with the arrows, not only from their own link. */
  declare autoplayVideos: boolean;
  /** Pictures can be made larger with a button, the wheel, a double click, two fingers or the keys + and -. */
  declare zoom: boolean;
  /** Shows a button for full screen, where the browser can do it. */
  declare fullscreen: boolean;
  /** Shows a link that saves the file. */
  declare download: boolean;
  /** Shows all slides as a row of small pictures. */
  declare thumbnails: boolean;
  /** How the next slide comes in. */
  declare effect: 'fade' | 'slide';
  /** What pulls the next slide in: finger and mouse, the finger alone, or nothing. */
  declare drag: 'all' | 'touch' | 'none';
  /** Pulling a slide down does not close the viewer. */
  declare noPullClose: boolean;
  declare _slides: Slide[];
  declare _slide: Slide | undefined;
  declare _status: 'loading' | 'ready' | 'failed';
  declare _playing: boolean;
  declare _zoomed: boolean;
  declare _full: boolean;

  /** A link opened it: the focus then goes to the link of the last slide. */
  #linked = false;
  /** Where the new slide comes from: 0 on opening. */
  #from = 0;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #start: { id: number; x: number; y: number; mouse: boolean } | undefined;
  /** The slide was moved: the click that ends it means nothing. */
  #dragged = false;
  readonly #fingers = new Map<number, { x: number; y: number }>();
  readonly #zoom = new Zoom(
    () => this.renderRoot.querySelector<HTMLElement>('[part~="picture"]'),
    () => {
      this._zoomed = this.#zoom.scale > 1;
      if (this._zoomed) this._playing = false;
    },
  );

  constructor() {
    super();
    this.index = 0;
    this.loop = false;
    this.slideshow = false;
    this.autoplay = false;
    this.interval = 5000;
    this.autoplayVideos = false;
    this.zoom = false;
    this.fullscreen = false;
    this.download = false;
    this.thumbnails = false;
    this.effect = 'fade';
    this.drag = 'all';
    this.noPullClose = false;
    this._slides = [];
    this._slide = undefined;
    this._status = 'loading';
    this._playing = false;
    this._zoomed = false;
    this._full = false;
    if (isServer) return;
    this.addEventListener('click', this.#onClick);
    this.addEventListener('bb-close', (event) => {
      if (event.target !== this) return;
      this.#film?.pause();
      if (this._full) void document.exitFullscreen();
    });
    this.addEventListener('bb-after-close', (event) => {
      if (event.target !== this) return;
      // A player that is gone is silent.
      this._slide = undefined;
      if (!this.#linked) return;
      this.#linked = false;
      this._slides[this.index]?.link.focus();
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.#timer);
  }

  /** Open the viewer, at a slide of your choice (from 0). */
  override show(index: number = this.index): void {
    this.index = toNumber(index, 0);
    super.show();
  }

  get #film(): HTMLVideoElement | null {
    return this.renderRoot.querySelector('video');
  }

  readonly #onClick = (event: MouseEvent): void => {
    // With a key held down the browser opens a tab or saves the file.
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    const link = (event.target as Element).closest('a');
    const at = link ? slidesOf(this).findIndex((slide) => slide.link === link) : -1;
    if (at < 0) return;
    event.preventDefault();
    this.#linked = true;
    this.show(at);
  };

  /** The slide `by` steps away, or -1 behind an end. */
  #at(by: number): number {
    const total = this._slides.length;
    const to = this.index + by;
    if (this.loop && total > 1) return (to + total) % total;
    return to >= 0 && to < total ? to : -1;
  }

  #go(index: number, from = Math.sign(index - this.index)): void {
    if (index < 0 || index === this.index || index >= this._slides.length) return;
    this.#from = from;
    this.index = index;
    emit(this, 'bb-slide-change', { index });
  }

  #step(by: 1 | -1): void {
    this.#go(this.#at(by), by);
  }

  /** The slideshow goes on, or ends with the last slide. */
  #advance(): void {
    if (!this.open || !this._playing) return;
    if (this.#at(1) < 0) this._playing = false;
    else this.#step(1);
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // The keys of a video are its own.
    if (event.target instanceof HTMLVideoElement) return;
    const { key } = event;
    if (this.#zoomKey(key)) return event.preventDefault();
    const step = logicalStep(key, isRtl(this));
    if (step !== 0) this.#step(step);
    else if (key === 'Home') this.#go(0);
    else if (key === 'End') this.#go(this._slides.length - 1);
    else return;
    event.preventDefault();
  };

  #zoomKey(key: string): boolean {
    if (!this.zoom || this._slide?.kind !== 'image') return false;
    const zoom = this.#zoom;
    if (key === '+' || key === '=') zoom.to(zoom.scale * 1.5);
    else if (key === '-') zoom.to(zoom.scale / 1.5);
    else if (key === '0') zoom.to(1);
    else if (!this._zoomed) return false;
    else if (key === 'ArrowLeft') zoom.move(PAN, 0);
    else if (key === 'ArrowRight') zoom.move(-PAN, 0);
    else if (key === 'ArrowUp') zoom.move(0, PAN);
    else if (key === 'ArrowDown') zoom.move(0, -PAN);
    else return false;
    return true;
  }

  readonly #onWheel = (event: WheelEvent): void => {
    if (!this.zoom || this._slide?.kind !== 'image') return;
    event.preventDefault();
    this.#zoom.to(this.#zoom.scale * Math.exp(-event.deltaY / (event.ctrlKey ? 100 : 400)), event);
  };

  readonly #onPointerDown = (event: PointerEvent): void => {
    const mouse = event.pointerType === 'mouse';
    // A player has its own gestures.
    if (this._slide?.kind !== 'image' && event.target !== event.currentTarget) return;
    this.#dragged = false;
    if (mouse && event.button !== 0) return;
    this.#fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    // A second finger zooms.
    this.#start =
      this.#fingers.size === 1 && !this._zoomed
        ? { id: event.pointerId, x: event.clientX, y: event.clientY, mouse }
        : undefined;
    if (this.#fingers.size > 1) this.#follow(0, 0);
  };

  readonly #onPointerMove = (event: PointerEvent): void => {
    const before = this.#fingers.get(event.pointerId);
    if (!before) return;
    const now = { x: event.clientX, y: event.clientY };
    const other = [...this.#fingers].find(([id]) => id !== event.pointerId)?.[1];
    this.#fingers.set(event.pointerId, now);
    if (other) {
      if (!this.zoom) return;
      const width = (from: { x: number; y: number }) =>
        Math.hypot(from.x - other.x, from.y - other.y) || 1;
      this.#zoom.to(this.#zoom.scale * (width(now) / width(before)), {
        x: (now.x + other.x) / 2,
        y: (now.y + other.y) / 2,
      });
      return;
    }
    if (this._zoomed) {
      this.#hold(event);
      this.#zoom.move(now.x - before.x, now.y - before.y);
      return;
    }
    if (!this.#start || this.#pinched) return;
    const [x, y] = [now.x - this.#start.x, now.y - this.#start.y];
    if (Math.abs(x) > Math.abs(y)) {
      if (!this.#pulls(this.#start)) return;
      this.#hold(event);
      // At an end it moves a little, and shows that nothing follows.
      const by = x < 0 === isRtl(this) ? -1 : 1;
      this.#follow(this.#at(by) < 0 ? x / 4 : x, 0);
    } else if (this.#closes(this.#start)) this.#follow(0, Math.max(0, y));
  };

  #pulls({ mouse }: { mouse: boolean }): boolean {
    return this._slides.length > 1 && this.drag !== 'none' && !(mouse && this.drag === 'touch');
  }

  #closes({ mouse }: { mouse: boolean }): boolean {
    return !mouse && !this.nonDismissible && !this.noPullClose;
  }

  /** The slide belongs to this pointer now, also outside of the stage. */
  #hold(event: PointerEvent): void {
    this.#dragged = true;
    const stage = event.currentTarget as HTMLElement;
    try {
      if (!stage.hasPointerCapture(event.pointerId)) stage.setPointerCapture(event.pointerId);
    } catch {
      // The pointer is gone already.
    }
  }

  readonly #onPointerEnd = (event: PointerEvent): void => {
    this.#fingers.delete(event.pointerId);
    const start = this.#start;
    this.#start = undefined;
    if (!start || start.id !== event.pointerId) return;
    this.#follow(0, 0);
    if (event.type === 'pointercancel' || this.#pinched) return;
    const [x, y] = [event.clientX - start.x, event.clientY - start.y];
    if (Math.abs(x) > Math.abs(y)) {
      if (Math.abs(x) >= SWIPE && this.#pulls(start)) this.#step(x < 0 === isRtl(this) ? -1 : 1);
    } else if (y >= SWIPE * 2 && this.#closes(start)) this.requestClose('swipe');
  };

  /** Zoomed by the browser: a finger then moves the page. */
  get #pinched(): boolean {
    return (window.visualViewport?.scale ?? 1) > 1.01;
  }

  /** The slide goes with the finger, and back when it lets go. */
  #follow(x: number, y: number): void {
    const slide = this.renderRoot.querySelector<HTMLElement>('[part~="picture"], [part~="video"]');
    if (!slide) return;
    slide.classList.toggle('held', x !== 0 || y !== 0);
    slide.style.translate = x || y ? `${x}px ${y}px` : '';
  }

  async #toggleFull(): Promise<void> {
    try {
      if (this._full) await document.exitFullscreen();
      // Not the dialog itself, which the standard forbids.
      else await this.renderRoot.querySelector('[part~="panel"]')?.requestFullscreen();
    } catch {
      // The browser or the page around this one does not allow it.
    }
  }

  async #startFilm(film: HTMLVideoElement, wanted: boolean): Promise<void> {
    this._status = 'ready';
    if (!wanted || !this.open) return;
    try {
      await film.play();
    } catch {
      // Without a click before it, a browser allows only silent videos.
      film.muted = true;
      await film.play().catch(() => (this._playing = false));
    }
  }

  protected override firstUpdated(): void {
    super.firstUpdated();
    const stage = this.renderRoot.querySelector<HTMLElement>('[part~="stage"]')!;
    // Beside the picture is the backdrop (Escape and the close button are the keyboard paths).
    stage.addEventListener('click', (event) => {
      if (event.target === stage && !this.nonDismissible && !this.#dragged)
        this.requestClose('backdrop');
    });
    stage.addEventListener('dblclick', (event) => {
      if (this.zoom && (event.target as Element).matches('[part~="picture"]'))
        this.#zoom.to(this._zoomed ? 1 : 2.5, event);
    });
    stage.addEventListener('wheel', this.#onWheel, { passive: false });
    this.renderRoot.querySelector('[part~="panel"]')?.addEventListener('fullscreenchange', () => {
      this._full = (this.renderRoot as ShadowRoot).fullscreenElement !== null;
    });
  }

  /** The film of this slide starts by itself. */
  #starts = false;

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (isServer) return;
    const opened = changed.has('open') && this.open;
    if (changed.has('open')) this._playing = opened && this.autoplay && !isReduced(this);
    // Closed it keeps its slide, which is still leaving.
    if (!this.open || !(opened || changed.has('index'))) return;
    if (opened) this.#from = 0;
    this._slides = slidesOf(this);
    this._slide = this._slides[toNumber(this.index, 0)];
    this._status = 'loading';
    this._zoomed = false;
    this.#zoom.scale = 1;
    this.#fingers.clear();
    this.#starts =
      (opened && this.#linked) || this._playing || (this.autoplayVideos && !isReduced(this));
    // Nobody tells when the player of another site has finished.
    if (this._slide?.kind === 'embed') this._playing = false;
    // The next ones are there before they are asked for.
    for (const by of [1, -1] as const) {
      const near = this._slides[this.#at(by)];
      if (near?.kind === 'image') new Image().src = near.src;
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.#count();
    const watched = changed as Map<string, unknown>;
    if (watched.has('_playing') && this._playing && this._status === 'ready') {
      const film = this.#film;
      if (film?.paused) void this.#startFilm(film, true);
    }
    if (!this.open || !watched.has('_slide')) return;
    if (this._slide) this.#zoom.reset();
    const row = this.renderRoot.querySelector<HTMLElement>('[part~="thumbnails"]');
    const now = row?.querySelector<HTMLElement>('[aria-current]');
    if (!row || !now) return;
    // Not scrollIntoView(), which may move the page as well.
    const [around, own] = [row.getBoundingClientRect(), now.getBoundingClientRect()];
    row.scrollBy({
      left: own.x + own.width / 2 - around.x - around.width / 2,
      behavior: isReduced(this) || changed.has('open') ? 'instant' : 'smooth',
    });
    if (row.matches(':focus-within')) now.focus({ preventScroll: true });
  }

  /** The time of the slide shown, anew after every change. */
  #count(): void {
    clearTimeout(this.#timer);
    if (!this.open || !this._playing || this._status === 'loading') return;
    // A film goes on at its end.
    if (this._slide?.kind === 'video' && this._status === 'ready') return;
    const wait = (): void => {
      this.#timer = setTimeout(
        () => (document.hidden ? wait() : this.#advance()),
        Math.max(1000, toNumber(this.interval, 5000)),
      );
    };
    wait();
  }

  #button(part: string, icon: Icon, onClick: () => void, off = false) {
    return html`<button
      part=${part}
      type="button"
      aria-label=${this.t(icon)}
      aria-disabled=${ifDefined(off ? 'true' : undefined)}
      data-testid=${ifDefined(this.testIdFor(part))}
      @click=${onClick}
    >
      ${this.#icon(icon)}
    </button>`;
  }

  #icon(icon: Icon) {
    return html`<svg viewBox="0 0 24 24" aria-hidden="true">
      ${svg`<path d=${ICONS[icon]}></path>`}
    </svg>`;
  }

  #renderSlide({ kind, src, alt, link }: Slide) {
    const testid = ifDefined(this.testIdFor(kind === 'image' ? 'picture' : 'video'));
    const from =
      this.#from === 0 || this.effect !== 'slide' ? '' : this.#from > 0 ? 'next' : 'back';
    const css = `${this._status} ${from}`.trim();
    const ready = () => (this._status = 'ready');
    const failed = () => (this._status = 'failed');
    if (kind === 'image')
      return html`<img
        part="picture"
        class=${css}
        src=${src}
        srcset=${ifDefined(link.dataset['srcset'])}
        sizes=${ifDefined(link.dataset['srcset'] && (link.dataset['sizes'] ?? '100vw'))}
        alt=${alt}
        draggable="false"
        data-testid=${testid}
        @load=${ready}
        @error=${failed}
      />`;
    if (kind === 'video')
      return html`<video
        part="video"
        class=${css}
        src=${src}
        poster=${ifDefined(link.dataset['poster'])}
        aria-label=${alt}
        crossorigin=${ifDefined(link.dataset['captions'] ? 'anonymous' : undefined)}
        controls
        playsinline
        preload="metadata"
        ?loop=${'loop' in link.dataset && !this._playing}
        .muted=${'muted' in link.dataset}
        data-testid=${testid}
        @loadedmetadata=${(event: Event) =>
          void this.#startFilm(event.currentTarget as HTMLVideoElement, this.#starts)}
        @ended=${() => this.#advance()}
        @error=${failed}
      >
        ${
          link.dataset['captions']
            ? html`<track
                kind="captions"
                default
                src=${link.dataset['captions']}
                srclang=${link.dataset['captionsLang'] ?? 'en'}
                label=${link.dataset['captionsLabel'] ?? 'English'}
              />`
            : nothing
        }
      </video>`;
    return html`<iframe
      part="video"
      class=${css}
      src=${this.#starts ? `${src}&autoplay=1` : src}
      title=${alt || this.t('video')}
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      allowfullscreen
      referrerpolicy="strict-origin-when-cross-origin"
      data-testid=${testid}
      @load=${ready}
    ></iframe>`;
  }

  #renderThumbnail(slide: Slide, at: number) {
    const small = slide.link.querySelector('img');
    const now = at === this.index;
    return html`<button
      part="thumbnail"
      type="button"
      tabindex=${now ? 0 : -1}
      aria-label=${`${at + 1}, ${slide.alt}`}
      aria-current=${ifDefined(now ? 'true' : undefined)}
      @click=${() => this.#go(at)}
    >
      ${small ? html`<img src=${small.currentSrc || small.src} alt="" draggable="false" />` : nothing}
      ${slide.kind === 'image' ? nothing : this.#icon('play')}
    </button>`;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const slide = this._slide;
    const total = this._slides.length;
    const failed = this._status === 'failed';
    const sorry = this.t(slide?.kind === 'video' ? 'failedVideo' : 'failed');
    const place = this.t('count')
      .replace('{n}', String(this.index + 1))
      .replace('{total}', String(total));
    const caption = slide?.link.dataset['caption'];
    const timed =
      this._playing && this._status !== 'loading' && !(slide?.kind === 'video' && !failed);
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
          ${this.#button('close', 'close', () => this.requestClose('close-button'))}
          <div part="tools">
            ${
              (this.slideshow || this.autoplay) && total > 1
                ? this.#button('play', this._playing ? 'pause' : 'play', () => {
                    if (this._zoomed) this.#zoom.to(1);
                    // At the end it begins anew.
                    if (!this._playing && this.#at(1) < 0) this.#go(0);
                    this._playing = !this._playing;
                  })
                : nothing
            }${
              this.zoom && slide?.kind === 'image' && !failed
                ? this.#button('zoom', this._zoomed ? 'zoomOut' : 'zoomIn', () =>
                    this.#zoom.to(this._zoomed ? 1 : 2),
                  )
                : nothing
            }${
              this.fullscreen && slide && document.fullscreenEnabled
                ? this.#button(
                    'fullscreen',
                    this._full ? 'exitFullscreen' : 'fullscreen',
                    () => void this.#toggleFull(),
                  )
                : nothing
            }${
              this.download && slide && slide.kind !== 'embed'
                ? html`<a
                    part="download"
                    href=${slide.link.href}
                    download=${slide.link.download}
                    aria-label=${this.t('download')}
                    data-testid=${testid('download')}
                    >${this.#icon('download')}</a
                  >`
                : nothing
            }
          </div>
          <div
            part="stage"
            class=${this._zoomed ? 'zoomed' : `${this.zoom ? 'zoomable' : ''} ${total > 1 && this.drag === 'all' && slide?.kind === 'image' ? 'pulls' : ''}`}
            data-testid=${testid('stage')}
            @pointerdown=${this.#onPointerDown}
            @pointermove=${this.#onPointerMove}
            @pointerup=${this.#onPointerEnd}
            @pointercancel=${this.#onPointerEnd}
            @pointerleave=${this.#onPointerEnd}
          >
            ${slide && !failed ? keyed(`${this.index} ${slide.src}`, this.#renderSlide(slide)) : nothing}${
              slide && this._status === 'loading'
                ? html`<bb-loading-dots aria-hidden="true"></bb-loading-dots>`
                : nothing
            }${slide && failed ? html`<p class="failed">${sorry}</p>` : nothing}
          </div>
          ${
            caption
              ? html`<p part="caption" data-testid=${testid('caption')}>${caption}</p>`
              : nothing
          }
          ${
            total > 1
              ? html`<div part="bar" data-testid=${testid('bar')}>
                  ${this.#button('previous', 'previous', () => this.#step(-1), this.#at(-1) < 0)}
                  <span part="count" aria-hidden="true" data-testid=${testid('count')}
                    >${this.index + 1} / ${total}</span
                  >
                  ${this.#button('next', 'next', () => this.#step(1), this.#at(1) < 0)}
                  ${
                    timed
                      ? keyed(
                          this.index,
                          html`<span
                            part="progress"
                            data-testid=${testid('progress')}
                            style=${styleMap({ animationDuration: `${this.interval}ms` })}
                          ></span>`,
                        )
                      : nothing
                  }
                </div>`
              : nothing
          }
          ${
            this.thumbnails && total > 1
              ? html`<div
                  part="thumbnails"
                  role="group"
                  aria-label=${this.t('thumbnails')}
                  data-testid=${testid('thumbnails')}
                >
                  ${this._slides.map((one, at) => this.#renderThumbnail(one, at))}
                </div>`
              : nothing
          }
          <span class="sr" role="status" aria-live=${this._playing ? 'off' : 'polite'}
            >${
              slide
                ? [total > 1 && place, failed ? sorry : slide.alt].filter(Boolean).join(', ')
                : nothing
            }</span
          >
        </div>
      </dialog>`;
  }
}
