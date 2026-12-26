import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import {
  attachAnchor,
  supportsAnchorPositioning,
  type AnchorOptions,
} from '../../internal/anchor.js';
import { BonbonElement } from '../../internal/base.js';
import { emitChange, emitLifecycle } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { startOf } from '../../internal/chosen.js';
import { uniqueId } from '../../internal/id.js';
import { setPopoverOpen } from '../../internal/popover.js';
import { Typeahead } from '../../internal/typeahead.js';
import { formValues, splitValues, toggleValue } from '../../internal/values.js';

import { listStyles } from './list.styles.js';
import { optionStyles, styles } from './select.styles.js';
import { strings } from './select.strings.js';

const CHEVRON = 'M6 9l6 6 6-6';

/**
 * One choice of a `bb-select` or `bb-combobox`, which owns selection, focus and the ARIA wiring.
 *
 * @tag bb-option
 * @summary Option (role option) of a bb-select or bb-combobox list, with a check that draws on when selected.
 * @state selected | unselected
 * @testid-part option check
 * @motion check draws on, background fade
 * @since 0.1.0
 * @attr {boolean} disabled - The option cannot be chosen
 * @slot - The option label
 * @slot start - Content before the label, such as an icon
 * @csspart option - The row
 * @csspart check - The check mark of the selected option
 */
export class BbOption extends BonbonElement {
  static override styles = [BonbonElement.styles, optionStyles];
  static override properties = {
    value: { type: String },
    disabled: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
  };

  /** The value submitted when this option is chosen. */
  declare value: string;
  declare disabled: boolean;
  /** Set by the list it is in; change the `value` of that instead. */
  declare selected: boolean;

  constructor() {
    super();
    this.value = '';
    this.disabled = false;
    this.selected = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Client only: the SSR markup carries no role on a custom element.
    if (isServer) return;
    if (!this.hasAttribute('role')) this.setAttribute('role', 'option');
    this.id ||= uniqueId('bb-option');
  }

  /** The visible text (the `start` slot is not part of it). */
  get label(): string {
    let text = '';
    for (const node of this.childNodes) {
      // A comment's textContent is its own data: Lit leaves a `?lit$...$` marker per binding.
      if (node.nodeType === Node.COMMENT_NODE) continue;
      if (node instanceof Element && node.getAttribute('slot') === 'start') continue;
      text += node.textContent ?? '';
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('selected')) {
      this.setState(this.selected ? 'selected' : 'unselected');
      this.setAttribute('aria-selected', String(this.selected));
    }
    if (changed.has('disabled')) {
      if (this.disabled) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    return html`<span part="option" data-testid=${testid('option')}
      ><slot name="start"></slot><span class="text"><slot></slot></span
      ><svg part="check" viewBox="0 0 24 24" aria-hidden="true" data-testid=${testid('check')}>
        ${svg`<path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"></path>`}
      </svg></span
    >`;
  }
}

/**
 * A select-only combobox: a button that opens a listbox of `bb-option`s.
 *
 * @tag bb-select
 * @summary Form-associated select (APG select-only combobox) whose list is a popover anchored to the trigger.
 * @state open | closed
 * @testid-part trigger icon value count chevron listbox
 * @motion list unfolds from the trigger (clip-path and scale-y), options stagger in, chevron flips, check draws on
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the select (from FormControlMixin)
 * @attr {boolean} required - A value must be chosen (from FormControlMixin)
 * @slot - The `bb-option` elements
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot start - Content before the value; without it the icon of the chosen option shows
 * @csspart trigger - The button that shows the value and opens the list
 * @csspart icon - A copy of the `start` content of the chosen option
 * @csspart value - The selected label or the placeholder
 * @csspart count - How many options are chosen, with `multiple` and more than one
 * @csspart chevron - The arrow that flips while open
 * @csspart listbox - The popover with the options
 * @cssprop --bb-select-block-size - Height of the trigger
 * @fires {Event} input - The user chose another option
 * @fires {Event} change - The user chose another option
 * @fires {CustomEvent<undefined>} bb-open - The list opened
 * @fires {CustomEvent<undefined>} bb-close - The list closed
 */
export class BbSelect extends FormControlMixin(HostLabelMixin(BonbonElement)) {
  static override styles = [BonbonElement.styles, styles, listStyles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties = {
    value: { type: String },
    multiple: { type: Boolean, reflect: true },
    label: { type: String },
    placeholder: { type: String },
    size: { type: String, reflect: true },
    placement: { type: String, reflect: true },
    _open: { state: true },
    _text: { state: true },
    _icon: { state: true },
    _hasLabelSlot: { state: true },
  };

  /** Value of the chosen option, with `multiple` several with commas between; empty when nothing is chosen. */
  declare value: string;
  /** Several options can be chosen; the list stays open while choosing. */
  declare multiple: boolean;
  /** Visible label (use the `label` slot for rich content). */
  declare label: string;
  /** Shown while nothing is chosen. */
  declare placeholder: string;
  /** Trigger size: sm, md or lg. */
  declare size: 'sm' | 'md' | 'lg';
  /** Where the list opens: bottom-start, bottom-end, top-start or top-end (it flips near an edge). */
  declare placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  declare _open: boolean;
  declare _text: string;
  declare _icon: Node[];
  declare _hasLabelSlot: boolean;

  readonly #typeahead = new Typeahead({ lang: () => this.language });
  #defaultValue: string | undefined;
  #active = -1;
  #wasOpen = false;
  #suppressClick = false;
  #cleanup: (() => void) | undefined;
  #generation = 0;
  #initialised = false;

  constructor() {
    super();
    this.value = '';
    this.multiple = false;
    this.label = '';
    this.placeholder = '';
    this.size = 'md';
    this.placement = 'bottom-start';
    this._open = false;
    this._text = '';
    this._icon = [];
    this._hasLabelSlot = false;
    if (!isServer) {
      // Options are light-DOM children, so their events reach the host.
      this.addEventListener('click', this.#onListClick);
      this.addEventListener('pointerover', this.#onListPointerOver);
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultValue ??= this.value;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#cleanup?.();
    this.#cleanup = undefined;
    this.#wasOpen = false;
    this.#typeahead.reset();
  }

  /** The chosen values, one or several. */
  get values(): string[] {
    if (this.multiple) return splitValues(this.value);
    return this.value === '' ? [] : [this.value];
  }

  get #trigger(): HTMLButtonElement | null {
    return this.renderRoot.querySelector<HTMLButtonElement>('[part~="trigger"]');
  }

  get #listbox(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="listbox"]');
  }

  #options(): BbOption[] {
    return Array.from(this.querySelectorAll<BbOption>(':scope > bb-option'));
  }

  #enabled(): BbOption[] {
    return this.#options().filter((o) => !o.disabled);
  }

  override onFormReset(): void {
    this.value = this.#defaultValue ?? '';
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = state;
  }

  /** Mirror the value onto the options, the display text and the form. */
  #syncOptions(): void {
    const options = this.#options();
    if (!this.#initialised && options.length > 0) {
      this.#initialised = true;
      // An option marked `selected` in markup sets the initial value.
      const preset = options
        .filter((o) => o.hasAttribute('selected') && !o.disabled)
        .slice(0, this.multiple ? undefined : 1);
      if (preset.length > 0 && this.value === '') {
        this.value = preset.map((o) => o.value).join(',');
        this.#defaultValue = this.value;
      }
    }
    const { values } = this;
    for (const option of options) option.selected = values.includes(option.value);
    const chosen = options.filter((o) => o.selected);
    this._text = chosen.map((o) => o.label).join(', ');
    this._icon = chosen.length === 1 ? startOf(chosen[0]) : [];
    options.forEach((option, i) => option.style.setProperty('--bb-i', String(i)));
  }

  #syncForm(): void {
    const value = this.multiple ? formValues(this.name, this.values) : this.value;
    this.setFormValue(value, this.value);
    if (this.required && this.value === '') {
      this.setValidity({ valueMissing: true }, this.t('required'), this.#trigger ?? undefined);
    } else {
      this.setValidity({});
    }
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('_open')) this.setState(this._open ? 'open' : 'closed');
    if (changed.has('value') || changed.has('multiple')) {
      // First: it may adopt the value of an option marked `selected`, which `data-value` must show.
      if (!this.served) this.#syncOptions();
      if (this.value) this.setAttribute('data-value', this.value);
      else this.removeAttribute('data-value');
    }
    this.toggleAttribute('data-empty', this._text === '');
    this.setCustomState('open', this._open);
    const formed = ['value', 'multiple', 'name', 'required', 'disabled'] as const;
    if (!isServer && formed.some((key) => changed.has(key))) this.#syncForm();
    if (changed.has('disabled') && this.disabled) this._open = false;
  }

  protected override firstUpdated(): void {
    if (isServer) return;
    if (!supportsAnchorPositioning()) this.setAttribute('data-anchor', 'js');
    // Set from script: the CSS baseline gate does not list `position-try-fallbacks` yet.
    else
      this.#listbox?.style.setProperty(
        'position-try-fallbacks',
        'flip-block, flip-inline, flip-block flip-inline',
      );
    // Client only: the SSR markup keeps the native button (no role the validator would flag).
    this.#trigger?.setAttribute('role', 'combobox');
    this.#listbox?.setAttribute('role', 'listbox');
    this.#syncOptions();
    this.#syncForm();
  }

  protected override updated(changed: PropertyValues<this>): void {
    // Client only, like the role it belongs to.
    if (this.multiple) this.#listbox?.setAttribute('aria-multiselectable', 'true');
    else this.#listbox?.removeAttribute('aria-multiselectable');
    if (isServer || !changed.has('_open') || this._open === this.#wasOpen) return;
    this.#wasOpen = this._open;
    const listbox = this.#listbox;
    const trigger = this.#trigger;
    if (!listbox || !trigger) return;
    const generation = ++this.#generation;
    if (this._open) {
      this.removeAttribute('data-positioned');
      this.setAttribute('data-side', this.placement.startsWith('top') ? 'top' : 'bottom');
      setPopoverOpen(listbox, true);
      emitLifecycle(this, 'bb-open');
      if (this.hasAttribute('data-anchor')) {
        listbox.style.minInlineSize = `${trigger.offsetWidth}px`;
      }
      const placement = this.placement as AnchorOptions['placement'];
      void attachAnchor(trigger, listbox, { placement, offset: 6 }).then((cleanup) => {
        if (generation !== this.#generation || !this._open) {
          cleanup();
          return;
        }
        this.#cleanup = cleanup;
        requestAnimationFrame(() => {
          this.setAttribute('data-positioned', '');
          this.#measureSide();
        });
      });
    } else {
      this.#cleanup?.();
      this.#cleanup = undefined;
      setPopoverOpen(listbox, false);
      this.#setActive(-1);
      this.#typeahead.reset();
      this.removeAttribute('data-positioned');
      emitLifecycle(this, 'bb-close');
    }
    void this.trackMotion();
  }

  /** Which side of the trigger the list really opened on (it flips near the viewport edge). */
  #measureSide(): void {
    const trigger = this.#trigger;
    const listbox = this.#listbox;
    if (!trigger || !listbox || !this._open) return;
    const side =
      listbox.getBoundingClientRect().top >= trigger.getBoundingClientRect().bottom - 1
        ? 'bottom'
        : 'top';
    if (this.getAttribute('data-side') !== side) this.setAttribute('data-side', side);
  }

  /** Mark the active option (visual) and point `aria-activedescendant` at it. */
  #setActive(index: number): void {
    const options = this.#options();
    this.#active = index;
    for (const [i, option] of options.entries()) option.toggleAttribute('data-active', i === index);
    const trigger = this.#trigger;
    const active = options[index];
    if (trigger) {
      // Cross-root reference: the trigger is in the shadow tree, the options in the light DOM.
      (
        trigger as HTMLElement & { ariaActiveDescendantElement: Element | null }
      ).ariaActiveDescendantElement = active ?? null;
      if (!active) trigger.removeAttribute('aria-activedescendant');
    }
    active?.scrollIntoView({ block: 'nearest' });
  }

  #openList(target: 'selected' | 'first' | 'last' | BbOption = 'selected'): void {
    if (this.disabled || this._open) return;
    this._open = true;
    const options = this.#options();
    let index = options.findIndex((o) => o.selected && !o.disabled);
    if (target === 'first' || index < 0) index = options.findIndex((o) => !o.disabled);
    if (target === 'last') index = options.findLastIndex((o) => !o.disabled);
    if (typeof target === 'object') index = options.indexOf(target);
    // The popover is shown in `updated`; the active option is only a pointer until then.
    void this.updateComplete.then(() => this.#setActive(index));
  }

  #closeList(): void {
    this._open = false;
  }

  #move(delta: number | 'first' | 'last'): void {
    const options = this.#options();
    const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
    if (enabled.length === 0) return;
    let pos = enabled.indexOf(this.#active);
    if (delta === 'first') pos = 0;
    else if (delta === 'last') pos = enabled.length - 1;
    else if (pos < 0) pos = delta > 0 ? 0 : enabled.length - 1;
    else pos = Math.min(Math.max(pos + delta, 0), enabled.length - 1);
    this.#setActive(enabled[pos]!);
  }

  #commit(option: BbOption | undefined): void {
    if (!option || option.disabled) return;
    const value = this.multiple ? toggleValue(this.value, option.value) : option.value;
    const changed = value !== this.value;
    this.value = value;
    if (!this.multiple) this._open = false;
    if (changed) {
      this.#syncForm(); // handlers read the form, and the next render is too late
      emitChange(this);
    }
  }

  readonly #onTriggerPointerDown = (): void => {
    // Light dismiss closes the list on pointerdown; the click that follows must not reopen it.
    this.#suppressClick = this._open;
  };

  readonly #onTriggerClick = (): void => {
    if (this.#suppressClick) {
      this.#suppressClick = false;
      return;
    }
    if (this._open) this.#closeList();
    else this.#openList();
  };

  readonly #onToggle = (event: Event): void => {
    // Light dismiss and Escape close the popover natively; keep our state in step.
    if ((event as ToggleEvent).newState === 'closed' && this._open) this._open = false;
  };

  readonly #onListClick = (event: MouseEvent): void => {
    const option = (event.target as Element | null)?.closest?.('bb-option') as BbOption | null;
    if (option && option.parentElement === this) this.#commit(option);
  };

  readonly #onListPointerOver = (event: PointerEvent): void => {
    const option = (event.target as Element | null)?.closest?.('bb-option') as BbOption | null;
    if (!option || option.disabled) return;
    const index = this.#options().indexOf(option);
    if (index >= 0 && index !== this.#active) this.#setActive(index);
  };

  readonly #onTriggerKeyup = (event: KeyboardEvent): void => {
    // A button clicks on Space keyup; the keydown already acted.
    if (event.key === ' ') event.preventDefault();
  };

  readonly #onTriggerKeydown = (event: KeyboardEvent): void => {
    if (this.disabled || event.ctrlKey || event.metaKey) return;
    const { key } = event;
    if (!this._open) {
      switch (key) {
        case 'ArrowDown':
        case 'ArrowUp':
        case 'Enter':
        case ' ':
          event.preventDefault();
          this.#openList();
          return;
        case 'Home':
          event.preventDefault();
          this.#openList('first');
          return;
        case 'End':
          event.preventDefault();
          this.#openList('last');
          return;
        default:
          break;
      }
      if (key.length === 1 && !event.altKey) {
        // Typeahead on a closed select changes the value like a native select does.
        const options = this.#enabled();
        const labels = options.map((o) => o.label);
        const current = options.findIndex((o) => o.selected);
        const hit = this.#typeahead.match(key, labels, current);
        if (hit >= 0) {
          event.preventDefault();
          if (this.multiple) this.#openList(options[hit]);
          else this.#commit(options[hit]);
        }
      }
      return;
    }
    switch (key) {
      case 'ArrowDown':
        event.preventDefault();
        if (event.altKey) return;
        this.#move(1);
        return;
      case 'ArrowUp':
        event.preventDefault();
        if (!event.altKey) this.#move(-1);
        else if (this.multiple) this.#closeList();
        else this.#commit(this.#options()[this.#active]);
        return;
      case 'Home':
        event.preventDefault();
        this.#move('first');
        return;
      case 'End':
        event.preventDefault();
        this.#move('last');
        return;
      case 'PageDown':
        event.preventDefault();
        this.#move(10);
        return;
      case 'PageUp':
        event.preventDefault();
        this.#move(-10);
        return;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.#commit(this.#options()[this.#active]);
        return;
      case 'Escape':
        event.preventDefault();
        this.#closeList();
        return;
      case 'Tab':
        // Choose the active option and let focus move on.
        if (this.#active >= 0 && !this.multiple) this.#commit(this.#options()[this.#active]);
        else this.#closeList();
        return;
      default:
        break;
    }
    if (key.length === 1 && !event.altKey) {
      const options = this.#options();
      const enabledIdx = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
      const labels = enabledIdx.map((i) => options[i]!.label);
      const hit = this.#typeahead.match(key, labels, enabledIdx.indexOf(this.#active));
      if (hit >= 0) {
        event.preventDefault();
        this.#setActive(enabledIdx[hit]!);
      }
    }
  };

  readonly #onTriggerBlur = (): void => {
    if (this._open) this._open = false;
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const labelled = Boolean(this.label) || this._hasLabelSlot;
    const name = this.ariaLabel || undefined;
    const count = this.multiple ? this.values.length : 0;
    const shown = this._text || this.placeholder || this.t('placeholder');
    return html`<div class="root">
      <span class="label" id="label" ?hidden=${!labelled}
        ><slot name="label" @slotchange=${this.#onLabelSlot}>${this.label || nothing}</slot></span
      >
      <button
        part="trigger"
        id="trigger"
        type="button"
        aria-label=${ifDefined(name)}
        aria-haspopup="listbox"
        aria-expanded=${this._open ? 'true' : 'false'}
        aria-controls="listbox"
        aria-labelledby=${name ? 'trigger value' : labelled ? 'label value' : 'value'}
        ?disabled=${this.disabled}
        data-testid=${testid('trigger')}
        @pointerdown=${this.#onTriggerPointerDown}
        @click=${this.#onTriggerClick}
        @keydown=${this.#onTriggerKeydown}
        @keyup=${this.#onTriggerKeyup}
        @blur=${this.#onTriggerBlur}
      >
        <slot name="start"
          >${this._icon.length > 0 ? html`<span part="icon" data-testid=${testid('icon')}>${this._icon}</span>` : nothing}</slot
        >
        <span part="value" id="value" data-testid=${testid('value')}>${shown}</span>
        ${count > 1 ? html`<span part="count" aria-hidden="true" data-testid=${testid('count')}>${count}</span>` : nothing}
        <svg part="chevron" viewBox="0 0 24 24" aria-hidden="true" data-testid=${testid('chevron')}>
          ${svg`<path d=${CHEVRON}></path>`}
        </svg>
      </button>
      <div
        part="listbox"
        id="listbox"
        popover="auto"
        aria-label=${ifDefined(name)}
        aria-labelledby=${ifDefined(labelled && !name ? 'label' : undefined)}
        data-testid=${testid('listbox')}
        @toggle=${this.#onToggle}
        @mousedown=${(e: Event) => e.preventDefault()}
      >
        <slot @slotchange=${this.#onOptionsSlot}></slot>
      </div>
    </div>`;
  }

  readonly #onOptionsSlot = (): void => this.#syncOptions();

  readonly #onLabelSlot = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    this._hasLabelSlot = slot.assignedNodes({ flatten: true }).length > 0;
  };
}
