import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emitChange } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { RovingFocus } from '../../internal/roving-focus.js';
import { placeIndicator } from '../../motion/indicator.js';

import { strings } from './segmented.strings.js';
import { allStyles, segmentStyles } from './segmented.styles.js';

/**
 * One option of a `bb-segmented`; the group owns the selection, focus and form value.
 * Segment seçicinin tek seçeneği.
 *
 * @tag bb-segment
 * @summary Option of a segmented control; the label inverts when it is selected.
 * @state active | inactive
 * @testid-part segment segment-label
 * @motion label color swap
 * @since 0.1.0
 * @attr {boolean} disabled - Disables this option
 * @slot - Visible label
 * @csspart segment - The padded option surface
 * @csspart segment-label - The label wrapper
 * @cssprop --bb-segment-padding-block - Block padding of the option
 * @cssprop --bb-segment-padding-inline - Inline padding of the option
 * @cssprop --bb-segment-font-size - Label font size
 */
export class BbSegment extends BonbonElement {
  static override styles = [BonbonElement.styles, segmentStyles];
  static override properties = {
    value: { type: String },
    disabled: { type: Boolean, reflect: true },
    checked: { type: Boolean, reflect: true },
    groupDisabled: { type: Boolean, attribute: false },
  };

  /** Value of the option; the group submits the value of the active segment. */
  declare value: string;
  declare disabled: boolean;
  /** Set by the group; read it, change the group's `value` instead. */
  declare checked: boolean;
  /** @internal Mirrors `disabled` of the parent group. */
  declare groupDisabled: boolean;

  constructor() {
    super();
    this.value = '';
    this.disabled = false;
    this.checked = false;
    this.groupDisabled = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Client only: the SSR markup stays free of a role that html-validate wants on a native input.
    if (!isServer && !this.hasAttribute('role')) this.setAttribute('role', 'radio');
  }

  /** @internal True when this segment cannot be selected. */
  get isDisabled(): boolean {
    return this.disabled || this.groupDisabled;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('checked')) {
      this.setState(this.checked ? 'active' : 'inactive');
      this.setAttribute('aria-checked', String(this.checked));
    }
    if (changed.has('disabled') || changed.has('groupDisabled')) {
      if (this.isDisabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<span part="segment" data-testid=${testid('segment')}
      ><span part="segment-label" data-testid=${testid('segment-label')}><slot></slot></span
    ></span>`;
  }
}

/**
 * A single-choice segmented control whose ink indicator slides to the selection.
 * Tek seçim için segment seçici: koyu bir gösterge seçenekten seçeneğe yaylanarak kayar.
 *
 * @tag bb-segmented
 * @summary Form-associated radio group rendered as a segmented control with a sliding indicator.
 * @state none (the selection is reflected as `data-value`)
 * @testid-part base indicator
 * @motion indicator slide (translate + inline-size), label color swap
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables every segment (from FormControlMixin)
 * @attr {boolean} required - A value must be selected for the form to be valid (from FormControlMixin)
 * @attr {string} size - `sm`, `md` (default) or `lg`
 * @slot - The `bb-segment` options (any number)
 * @csspart base - The padded track that holds the segments and the indicator
 * @csspart indicator - The sliding pill under the selected segment
 * @fires {Event} input - The user selected another segment
 * @fires {Event} change - The user selected another segment (after `input`)
 */
export class BbSegmented extends FormControlMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, ...allStyles];
  static override strings = strings;
  static override properties = {
    value: { type: String, reflect: true },
    size: { type: String, reflect: true },
  };

  /** Value of the selected segment; empty when none is selected. */
  declare value: string;
  /** Control size: `sm`, `md` or `lg`. */
  declare size: 'sm' | 'md' | 'lg';
  #defaultValue: string | undefined;
  #observer: ResizeObserver | undefined;
  readonly #roving = new RovingFocus({
    orientation: 'both',
    items: () => this.#segments().filter((s) => !s.isDisabled),
    isRtl: () => !isServer && getComputedStyle(this).direction === 'rtl',
  });

  constructor() {
    super();
    this.value = '';
    this.size = 'md';
    if (!isServer) {
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKeydown);
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultValue ??= this.value;
    if (!isServer && !this.hasAttribute('role')) this.setAttribute('role', 'radiogroup');
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.#observer = undefined;
  }

  #segments(): BbSegment[] {
    return Array.from(this.querySelectorAll<BbSegment>('bb-segment')).filter(
      (s) => s.closest('bb-segmented') === this,
    );
  }

  #select(segment: BbSegment): void {
    if (segment.isDisabled || segment.value === this.value) return;
    this.value = segment.value;
    this.#syncForm();
    emitChange(this);
  }

  readonly #onClick = (event: Event): void => {
    const segment = (event.target as Element | null)?.closest?.('bb-segment') as BbSegment | null;
    if (!segment || segment.closest('bb-segmented') !== this) return;
    if (this.disabled || segment.isDisabled) {
      event.preventDefault();
      return;
    }
    this.#select(segment);
    segment.focus();
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    const segment = (event.target as Element | null)?.closest?.('bb-segment') as BbSegment | null;
    if (!segment) return;
    if (event.key === ' ') {
      event.preventDefault();
      this.#select(segment);
    } else if (this.#roving.handleKeydown(event)) {
      const focused = this.#segments().find((s) => s.matches(':focus'));
      if (focused) this.#select(focused);
    }
  };

  override onFormReset(): void {
    this.value = this.#defaultValue ?? '';
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = state;
  }

  protected override firstUpdated(): void {
    if (isServer) return;
    const base = this.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
    if (!base) return;
    // Fonts, new segments and container resizes move the segments; keep the indicator under them.
    this.#observer = new ResizeObserver(() => this.#place());
    this.#observer.observe(base);
  }

  /**
   * A segment written with `checked` and no group value sets the initial value. Read it before the
   * first `#sync`, which clears `checked` on every segment and so removes the attribute.
   */
  #adoptPreset(): void {
    if (this.value) return;
    const preset = this.#segments().find((s) => s.hasAttribute('checked'));
    if (!preset) return;
    this.value = preset.value;
    this.#defaultValue = preset.value;
  }

  /** Before `input` and `change` too: their handlers read the form, and the next render is too late. */
  #syncForm(): void {
    this.setFormValue(this.value || null, this.value);
    this.setValidity(
      this.required && !this.value ? { valueMissing: true } : {},
      this.t('required'),
      this.shadowRoot?.querySelector<HTMLElement>('[part~="base"]') ?? undefined,
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!isServer && changed.has('value')) this.#adoptPreset();
    if (changed.has('value')) {
      if (this.value) this.setAttribute('data-value', this.value);
      else this.removeAttribute('data-value');
    }
    if (changed.has('disabled')) {
      if (this.disabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
    if (changed.has('required')) {
      if (this.required) this.setAttribute('aria-required', 'true');
      else this.removeAttribute('aria-required');
    }
    if (changed.has('value') || changed.has('required')) this.#syncForm();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('value') || changed.has('disabled')) this.#sync();
  }

  /** Push the group state into the segments, re-arm the roving tabindex, move the indicator. */
  #sync(): void {
    const segments = this.#segments();
    for (const segment of segments) {
      segment.groupDisabled = this.disabled;
      segment.checked = segment.value === this.value && this.value !== '';
      segment.setAttribute('tabindex', '-1');
    }
    if (!this.disabled) {
      const enabled = segments.filter((s) => !s.isDisabled);
      const stop = enabled.find((s) => s.checked) ?? enabled[0];
      if (stop) stop.setAttribute('tabindex', '0');
    }
    this.#place();
  }

  #place(): void {
    const base = this.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
    if (!base) return;
    const active = this.#segments().find((s) => s.checked);
    placeIndicator(base, active);
    // Slide only after the first placement, so the indicator does not travel in from the edge.
    if (active && !this.hasAttribute('data-ready')) {
      requestAnimationFrame(() => this.setAttribute('data-ready', ''));
    }
  }

  #onSlotChange(): void {
    this.#adoptPreset();
    this.#sync();
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<span part="base" data-testid=${testid('base')}
      ><span part="indicator" data-testid=${testid('indicator')}></span
      ><slot @slotchange=${this.#onSlotChange}></slot
    ></span>`;
  }
}
