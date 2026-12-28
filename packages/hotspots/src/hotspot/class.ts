import { BonbonElement, HostLabelMixin, Popup, toNumber } from 'bonbon-ui/internal';
import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';

import { strings } from './hotspot.strings.js';
import { styles } from './hotspot.styles.js';

const percent = (value: unknown): string => `${Math.min(100, Math.max(0, toNumber(value, 50)))}%`;

/**
 * A point on the picture of `bb-hotspots` that opens a small box.
 *
 * @tag bb-hotspot
 * @summary A point at `x` and `y` percent of the picture that opens a small box with its content.
 * @state open | closed
 * @testid-part point popover
 * @motion the plus turns into a cross, the box pops from the side of the point
 * @since 0.1.0
 * @slot - What the box shows
 * @slot marker - A number or an icon in the point, in place of the plus
 * @csspart anchor - The place of the point that the box is put against
 * @csspart point - The button on the picture
 * @csspart dot - The round shape that is seen of the button
 * @csspart popover - The box
 * @cssprop --bb-hotspot-size - Size of the point
 * @cssprop --bb-hotspot-max-inline-size - Widest the box may grow
 * @cssprop --bb-hotspot-padding - Inner padding of the box
 * @fires {CustomEvent<undefined>} bb-open - The box opened
 * @fires {CustomEvent<undefined>} bb-close - The box closed
 */
export class BbHotspot extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    x: { type: Number, reflect: true },
    y: { type: Number, reflect: true },
    label: { type: String },
    open: { type: Boolean, reflect: true },
    placement: { type: String, reflect: true },
  };

  /** Percent of the width of the picture, from the left. */
  declare x: number;
  /** Percent of the height of the picture, from the top. */
  declare y: number;
  /** Name of the point and of its box, such as "Table lamp, $48". */
  declare label: string;
  /** Whether the box is shown. */
  declare open: boolean;
  /** Where the box opens; it flips when there is no room. */
  declare placement:
    'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'top-end' | 'left' | 'right';

  readonly #popup = new Popup(this, {
    surface: 'popover',
    // The button is in the shadow root and says itself what it opens; this follows its clicks.
    haspopup: 'dialog',
    onTrigger: () => this.show(),
    focusInside: () => this.#focusInside(),
    returnTo: () => this.#point,
  });

  constructor() {
    super();
    this.x = 50;
    this.y = 50;
    this.label = '';
    this.open = false;
    this.placement = 'bottom';
    if (isServer) return;
    this.addEventListener('keydown', this.#onKeydown);
    this.addEventListener('focusout', this.#onFocusOut);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#popup.disconnect();
  }

  /** Open the box; the focus goes inside. */
  show(): void {
    this.open = true;
  }

  /** Close the box; the focus returns to the point if it was inside. */
  close(): void {
    this.#popup.close();
  }

  /** Focus the point. */
  override focus(options?: FocusOptions): void {
    this.#point?.focus(options);
  }

  get #point(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="point"]');
  }

  #focusInside(): void {
    const wanted = this.querySelector<HTMLElement>('[autofocus]');
    (wanted ?? this.#popup.surface)?.focus({ preventScroll: true });
  }

  readonly #onKeydown = (event: KeyboardEvent): void => {
    // A list or menu inside handles its own Escape first.
    if (event.key !== 'Escape' || event.defaultPrevented || !this.open) return;
    event.preventDefault();
    event.stopPropagation();
    this.close();
  };

  readonly #onFocusOut = (event: FocusEvent): void => {
    // Null when the window loses the focus or the click hit nothing focusable: not a move.
    const to = event.relatedTarget;
    if (this.open && to instanceof Node && !this.contains(to)) this.open = false;
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open')) this.setState(this.open ? 'open' : 'closed');
  }

  protected override firstUpdated(): void {
    if (!isServer) this.#popup.connect();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (isServer || !changed.has('open') || !this.#popup.sync()) return;
    void this.trackMotion();
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const name = this.label || this.ariaLabel || this.t('label');
    // The name of the button is its content, so that a number in the marker is part of it.
    // Left and top in every direction of writing: a picture is not mirrored.
    const place = styleMap({ '--_left': percent(this.x), '--_top': percent(this.y) });
    return html`<span part="anchor" style=${place}
        ><button
          part="point"
          type="button"
          aria-haspopup="dialog"
          aria-expanded=${this.open ? 'true' : 'false'}
          data-testid=${testid('point')}
        >
          <span part="dot"
            ><slot name="marker"
              ><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></slot
          ></span>
          <span class="name">${name}</span>
        </button></span
      >
      <div
        part="popover"
        popover="auto"
        role="dialog"
        tabindex="-1"
        aria-label=${name}
        data-testid=${testid('popover')}
      >
        <slot></slot>
      </div>`;
  }
}
