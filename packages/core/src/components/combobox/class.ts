import { html, isServer, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';

import { attachAnchor, supportsAnchorPositioning } from '../../internal/anchor.js';
import { BonbonElement } from '../../internal/base.js';
import { emit, emitChange, emitLifecycle } from '../../internal/events.js';
import { FormControlMixin } from '../../internal/form-mixin.js';
import { HostLabelMixin } from '../../internal/host-label.js';
import { startOf } from '../../internal/chosen.js';
import { uniqueId } from '../../internal/id.js';
import { fold } from '../../internal/intl.js';
import { setPopoverOpen } from '../../internal/popover.js';
import { formValues, splitValues, toggleValue } from '../../internal/values.js';
import '../chip/index.js';
import { styles as fieldStyles } from '../input/input.styles.js';
import type { BbOption } from '../select/class.js';
import { listStyles } from '../select/list.styles.js';

import { strings } from './combobox.strings.js';
import { styles } from './combobox.styles.js';

const ALERT = 'M12 8v5M12 17h.01M12 3l10 18H2L12 3z';
const CHEVRON = 'M6 9l6 6 6-6';
const CLEAR = 'M6 6l12 12M18 6L6 18';

const icon = (path: string) =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${path}></path>`}</svg>`;

/**
 * A text field that filters a list of `bb-option`s while you type.
 *
 * @tag bb-combobox
 * @summary Form-associated combobox (APG list autocomplete): type to filter, then pick an option.
 * @state open | closed
 * @testid-part field label control tags input clear toggle listbox empty start description error
 * @motion list unfolds from the field, options stagger in, chevron flips, error shake, clear pop
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the field (from FormControlMixin)
 * @attr {boolean} required - An option must be chosen (from FormControlMixin)
 * @slot - The `bb-option` elements
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot description - Helper text (replaces the `description` attribute)
 * @slot error - Rich error content, shown in the error live region (the `error` attribute marks the field invalid)
 * @slot start - Content before the text; without it the icon of the chosen option shows
 * @slot empty - Shown in the list when nothing matches (replaces the built-in text)
 * @csspart field - The bordered box around the control
 * @csspart label - The label
 * @csspart control - The wrapper of the native input
 * @csspart tags - The chips of the chosen options, with `multiple`
 * @csspart input - The native input
 * @csspart clear - The clear button
 * @csspart toggle - The button with the arrow that opens the list
 * @csspart listbox - The popover with the options
 * @csspart empty - The message shown when nothing matches
 * @csspart start - The start content
 * @csspart description - The helper text
 * @csspart error - The live region with the error message
 * @fires {Event} input - The user chose another option or removed the choice
 * @fires {Event} change - The user chose another option or removed the choice
 * @fires {CustomEvent<undefined>} bb-clear - The user pressed the clear button
 * @fires {CustomEvent<undefined>} bb-open - The list opened
 * @fires {CustomEvent<undefined>} bb-close - The list closed
 */
export class BbCombobox extends FormControlMixin(HostLabelMixin(BonbonElement)) {
  static override styles = [BonbonElement.styles, fieldStyles, listStyles, styles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };
  static override properties = {
    value: { type: String },
    multiple: { type: Boolean, reflect: true },
    label: { type: String, reflect: true },
    description: { type: String, reflect: true },
    error: { type: String, reflect: true },
    placeholder: { type: String },
    size: { type: String, reflect: true },
    clearable: { type: Boolean, reflect: true },
    _open: { state: true },
    _text: { state: true },
    _icon: { state: true },
    _chosen: { state: true },
    _said: { state: true },
    _count: { state: true },
    _typed: { state: true },
    _touched: { state: true },
    _focused: { state: true },
  };

  /** Value of the chosen option, with `multiple` several with commas between; empty when nothing is chosen. */
  declare value: string;
  /** Several options can be chosen; each becomes a chip in the field. */
  declare multiple: boolean;
  /** Visible label (use the `label` slot for rich content). */
  declare label: string;
  /** Helper text under the field. */
  declare description: string;
  /** External error message; makes the field invalid (custom error). */
  declare error: string;
  /** Placeholder text. */
  declare placeholder: string;
  /** Field size: sm, md or lg. */
  declare size: 'sm' | 'md' | 'lg';
  /** Show a clear button while an option is chosen. */
  declare clearable: boolean;
  declare _open: boolean;
  declare _text: string;
  declare _icon: Node[];
  /** The chips. */
  declare _chosen: { value: string; label: string }[];
  /** The last chip that came or went, for the status region. */
  declare _said: string;
  /** Options that match the typed text. */
  declare _count: number;
  /** The text is a search and not the label of the chosen option. */
  declare _typed: boolean;
  declare _touched: boolean;
  declare _focused: boolean;

  readonly #id = uniqueId('bb-combobox');
  #defaultValue: string | undefined;
  #message = '';
  #active: BbOption | undefined;
  #wasOpen = false;
  #cleanup: (() => void) | undefined;
  #generation = 0;
  #initialised = false;

  constructor() {
    super();
    this.value = '';
    this.multiple = false;
    this.label = '';
    this.description = '';
    this.error = '';
    this.placeholder = '';
    this.size = 'md';
    this.clearable = false;
    this._open = false;
    this._text = '';
    this._icon = [];
    this._chosen = [];
    this._said = '';
    this._count = 0;
    this._typed = false;
    this._touched = false;
    this._focused = false;
    if (!isServer) {
      // Options are light-DOM children, so their events reach the host.
      this.addEventListener('click', this.#onListClick);
      this.addEventListener('pointerover', this.#onListPointerOver);
      // A failed form submit fires `invalid`: show our inline message instead of a native bubble.
      this.addEventListener('invalid', (event) => {
        event.preventDefault();
        this._touched = true;
      });
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#defaultValue ??= this.value;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#detach();
    this.#wasOpen = false;
    this._open = false;
  }

  /** The chosen values, one or several. */
  get values(): string[] {
    if (this.multiple) return splitValues(this.value);
    return this.value === '' ? [] : [this.value];
  }

  get #input(): HTMLInputElement | null {
    return this.shadowRoot?.querySelector('input') ?? null;
  }

  #part(name: string): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`);
  }

  #options(): BbOption[] {
    return Array.from(this.querySelectorAll<BbOption>(':scope > bb-option'));
  }

  /** The options the keys can reach. */
  #reachable(): BbOption[] {
    return this.#options().filter((o) => !o.disabled && !o.hidden && !('filtered' in o.dataset));
  }

  #fold(text: string): string {
    return fold(text, this.language);
  }

  override focus(options?: FocusOptions): void {
    (this.#input ?? this).focus?.(options);
  }

  override onFormReset(): void {
    this.value = this.#defaultValue ?? '';
    this._touched = false;
    this.#showChosen();
  }

  override onFormStateRestore(state: unknown): void {
    if (typeof state === 'string') this.value = state;
  }

  /** Mirror the value onto the options and, unless the user is typing, the text. */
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
    this._chosen = this.multiple
      ? values.map((value) => ({
          value,
          label: options.find((o) => o.value === value)?.label || value,
        }))
      : [];
    if (!this._typed) this.#showChosen();
  }

  /** Put the label of the chosen option back into the field; chips leave it empty. */
  #showChosen(): void {
    this._typed = false;
    const chosen =
      this.multiple || this.value === ''
        ? undefined
        : this.#options().find((o) => o.value === this.value);
    this._text = chosen?.label ?? '';
    this._icon = startOf(chosen);
  }

  /** Hide the options without the typed text; all of them show until something is typed. */
  #filter(): void {
    const query = this._typed ? this.#fold(this._text) : '';
    let count = 0;
    for (const option of this.#options()) {
      const match = !option.hidden && this.#fold(option.label).includes(query);
      option.toggleAttribute('data-filtered', !match);
      if (match) option.style.setProperty('--bb-i', String(count++));
    }
    this._count = count;
  }

  #validate(): void {
    let flags: ValidityStateFlags = {};
    let message = '';
    if (this.error) {
      flags = { customError: true };
      message = this.error;
    } else if (this.required && this.value === '') {
      flags = { valueMissing: true };
      message = this.t('required');
    }
    this.#message = message;
    this.setValidity(flags, message || undefined, this.#input ?? undefined);
  }

  /** Before `input` and `change`: their handlers read the form, and the next render is too late. */
  #syncForm(): void {
    this.#validate();
    const value = this.multiple ? formValues(this.name, this.values) : this.value;
    this.setFormValue(value, this.value);
  }

  get #shownError(): string {
    return this.error || (this._touched ? this.#message : '');
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('disabled') && this.disabled) this._open = false;
    if (changed.has('value') || changed.has('multiple')) {
      this._typed = false;
      // First: it may adopt the value of an option marked `selected`, which `data-value` must show.
      if (!this.served) this.#syncOptions();
      if (this.value) this.setAttribute('data-value', this.value);
      else this.removeAttribute('data-value');
    }
    this.#syncForm();
    this.setState(this._open ? 'open' : 'closed');
    this.setCustomState('open', this._open);
    const invalid = Boolean(this.#shownError);
    this.setCustomState('invalid', invalid);
    this.toggleAttribute('data-invalid', invalid);
    this.toggleAttribute('data-empty', this._text === '' && !(this.multiple && this.value));
    this.toggleAttribute('data-focused', this._focused);
  }

  protected override firstUpdated(): void {
    const listbox = this.#part('listbox');
    // Client only: on the server the validator would ask for a native <select>.
    listbox?.setAttribute('role', 'listbox');
    if (!supportsAnchorPositioning()) this.setAttribute('data-anchor', 'js');
    // Set from script: the CSS baseline gate does not list `position-try-fallbacks` yet.
    else listbox?.style.setProperty('position-try-fallbacks', 'flip-block');
    this.#syncOptions();
  }

  protected override updated(): void {
    const listbox = this.#part('listbox');
    // Client only, like the role it belongs to.
    if (this.multiple) listbox?.setAttribute('aria-multiselectable', 'true');
    else listbox?.removeAttribute('aria-multiselectable');
    const field = this.#part('field');
    if (this._open === this.#wasOpen || !listbox || !field) return;
    this.#wasOpen = this._open;
    if (this._open) {
      const generation = ++this.#generation;
      this.removeAttribute('data-positioned');
      this.setAttribute('data-side', 'bottom');
      setPopoverOpen(listbox, true);
      document.addEventListener('pointerdown', this.#onOutside);
      if (this.hasAttribute('data-anchor')) listbox.style.minInlineSize = `${field.offsetWidth}px`;
      emitLifecycle(this, 'bb-open');
      void attachAnchor(field, listbox, { placement: 'bottom-start', offset: 6 }).then(
        (cleanup) => {
          if (generation !== this.#generation || !this._open) {
            cleanup();
            return;
          }
          this.#cleanup = cleanup;
          requestAnimationFrame(() => {
            if (generation !== this.#generation || !this._open) return;
            const above = listbox.getBoundingClientRect().top < field.getBoundingClientRect().top;
            this.setAttribute('data-side', above ? 'top' : 'bottom');
            this.setAttribute('data-positioned', '');
          });
        },
      );
    } else {
      this.#detach();
      setPopoverOpen(listbox, false);
      this.#setActive(undefined);
      this.removeAttribute('data-positioned');
      emitLifecycle(this, 'bb-close');
    }
    void this.trackMotion();
  }

  #detach(): void {
    this.#generation += 1;
    this.#cleanup?.();
    this.#cleanup = undefined;
    document.removeEventListener('pointerdown', this.#onOutside);
  }

  /** Mark the active option (visual) and point `aria-activedescendant` at it. */
  #setActive(active: BbOption | undefined): void {
    this.#active = active;
    for (const option of this.#options()) option.toggleAttribute('data-active', option === active);
    const input = this.#input as
      (HTMLInputElement & { ariaActiveDescendantElement: Element | null }) | null;
    if (input) {
      // Cross-root reference: the input is in the shadow tree, the options in the light DOM.
      input.ariaActiveDescendantElement = active ?? null;
      if (!active) input.removeAttribute('aria-activedescendant');
    }
    active?.scrollIntoView({ block: 'nearest' });
  }

  /** Open with every option, the chosen one active; `edge` takes the first or last without one. */
  #show(edge?: 'first' | 'last'): void {
    if (this.disabled || this._open) return;
    this._open = true;
    this.#filter();
    const reachable = this.#reachable();
    const start =
      reachable.find((o) => o.selected) ?? (edge && reachable.at(edge === 'first' ? 0 : -1));
    // The popover is shown in `updated`; the active option is only a pointer until then.
    void this.updateComplete.then(() => {
      if (this._open && !this._typed) this.#setActive(start);
    });
  }

  #move(by: number): void {
    const reachable = this.#reachable();
    if (reachable.length === 0) return;
    const at = this.#active ? reachable.indexOf(this.#active) : -1;
    const last = reachable.length - 1;
    const to = at < 0 ? (by > 0 ? 0 : last) : Math.min(Math.max(at + by, 0), last);
    this.#setActive(reachable[to]);
  }

  /** Take `value`, show its label and close. */
  #commit(value: string): void {
    const changed = value !== this.value;
    this.value = value;
    this.#showChosen();
    this._open = false;
    if (!changed) return;
    this.#syncForm();
    emitChange(this);
  }

  /** Add an option to the choice, or take it out again; the list stays as it is. */
  #toggle(value: string): void {
    const label = this.#options().find((o) => o.value === value)?.label || value;
    this.value = toggleValue(this.value, value);
    this._said = this.t(this.values.includes(value) ? 'added' : 'removed').replace('{tag}', label);
    // The search is over: every option shows again, with the same one active.
    this.#showChosen();
    if (this._open) this.#filter();
    this.#active?.scrollIntoView({ block: 'nearest' });
    this.#syncForm();
    emitChange(this);
  }

  /** What Enter, Tab or a click does with an option. */
  #pick(option: BbOption): void {
    if (this.multiple) this.#toggle(option.value);
    else this.#commit(option.value);
  }

  /** The user is done: an emptied field removes the choice, a full label picks its option. */
  #settle(): void {
    const text = this.#fold(this._text);
    if (this.multiple) this.#showChosen();
    else if (this._typed) {
      const exact = this.#options().find((o) => !o.disabled && this.#fold(o.label) === text);
      this.#commit(text === '' ? '' : (exact?.value ?? this.value));
    }
    this._open = false;
  }

  readonly #onInput = (event: Event): void => {
    // `input` of the host means another value; typing only searches.
    event.stopPropagation();
    this._text = (event.target as HTMLInputElement).value;
    this._typed = true;
    this._said = '';
    this._open = true;
    this.#filter();
    // The first match is ready for Enter; an emptied field has none, it removes the choice.
    this.#setActive(this._text.trim() === '' ? undefined : this.#reachable()[0]);
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    // The clear button is in the field too, and has keys of its own.
    if (event.target !== this.#input) return;
    if (event.isComposing || event.ctrlKey || event.metaKey) return;
    const { key, altKey } = event;
    if (key === 'Backspace' && this.multiple && this._text === '') {
      const last = this.values.at(-1);
      if (last && !event.repeat) this.#toggle(last);
      return;
    }
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      const down = key === 'ArrowDown';
      if (!this._open) this.#show(altKey ? undefined : down ? 'first' : 'last');
      else if (!altKey) this.#move(down ? 1 : -1);
      else if (!down) this.#settle();
      return;
    }
    if (!this._open) {
      if (key !== 'Enter') return;
      this.#settle();
      this.form?.requestSubmit();
      return;
    }
    switch (key) {
      case 'PageDown':
      case 'PageUp':
        event.preventDefault();
        this.#move(key === 'PageDown' ? 10 : -10);
        return;
      case 'Enter':
        event.preventDefault();
        if (this.#active) this.#pick(this.#active);
        else if (this._count > 0) this.#settle();
        return;
      case 'Escape':
        event.preventDefault();
        this.#showChosen();
        this._open = false;
        return;
      case 'Tab':
        // Choose the active option and let the focus move on.
        if (this.#active && !this.multiple) this.#commit(this.#active.value);
        return;
      default:
    }
  };

  readonly #onInputClick = (): void => {
    if (this._open) return;
    // Typing then replaces the chosen label.
    if (!this._typed) this.#input?.select();
    this.#show();
  };

  readonly #onFieldClick = (event: Event): void => {
    if (event.target !== event.currentTarget || this.disabled) return;
    this.focus();
    this.#onInputClick();
  };

  readonly #onToggle = (): void => {
    if (this._open) {
      this.#settle();
      return;
    }
    this.focus();
    this.#show();
  };

  readonly #onClear = (): void => {
    this.#commit('');
    emit(this, 'bb-clear');
    this.focus();
  };

  readonly #onRemove = (event: Event): void => {
    event.stopPropagation();
    // The last one takes the focus with it.
    if (this.values.length === 1) this.focus();
    this.#toggle((event.currentTarget as HTMLElement).dataset['value']!);
  };

  readonly #onBlur = (): void => {
    this._focused = false;
    this._touched = true;
    this.#settle();
  };

  /** On a phone a tap beside the field may leave the focus in it. */
  readonly #onOutside = (event: Event): void => {
    if (!event.composedPath().includes(this)) this.#settle();
  };

  #optionOf(event: Event): BbOption | undefined {
    const option = (event.target as Element | null)?.closest?.('bb-option') as BbOption | null;
    return option && option.parentElement === this && !option.disabled ? option : undefined;
  }

  readonly #onListClick = (event: MouseEvent): void => {
    const option = this.#optionOf(event);
    if (option) this.#pick(option);
  };

  readonly #onListPointerOver = (event: PointerEvent): void => {
    const option = this.#optionOf(event);
    if (option && option !== this.#active) this.#setActive(option);
  };

  readonly #onOptionsSlot = (): void => {
    this.#syncOptions();
    if (this._open) this.#filter();
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const ids = { label: `${this.#id}-l`, desc: `${this.#id}-d`, error: `${this.#id}-e` };
    const shown = this.#shownError;
    const name = this.ariaLabel || undefined;
    const keepFocus = (event: Event) => event.preventDefault();
    const none = this._count === 0;
    const status = this._open && this._typed;
    const said = none ? this.t('empty') : this.t('count').replace('{n}', String(this._count));
    return html`<div class="root">
      <label part="label" id=${ids.label} for=${this.#id} data-testid=${testid('label')}
        ><slot name="label">${this.label}</slot></label
      >
      <div
        part="field"
        data-testid=${testid('field')}
        @click=${this.#onFieldClick}
        @keydown=${this.#onKeydown}
      >
        <span part="start" data-testid=${testid('start')}
          ><slot name="start">${this._typed ? null : this._icon}</slot></span
        >
        <span class="row"
          >${
            this._chosen.length > 0
              ? html`<span
                  part="tags"
                  role="group"
                  aria-label=${this.t('chosen')}
                  data-testid=${testid('tags')}
                  >${repeat(
                    this._chosen,
                    ({ value }) => value,
                    ({ value, label }) =>
                      html`<bb-chip
                        size="sm"
                        data-value=${value}
                        ?removable=${!this.disabled}
                        @bb-remove=${this.#onRemove}
                        >${label}</bb-chip
                      >`,
                  )}</span
                >`
              : null
          }<span part="control" data-testid=${testid('control')}
            ><input
              part="input"
              id=${this.#id}
              data-testid=${testid('input')}
              type="text"
              role="combobox"
              autocomplete="off"
              autocapitalize="none"
              spellcheck="false"
              .value=${live(this._text)}
              placeholder=${ifDefined((this._chosen.length === 0 && this.placeholder) || undefined)}
              ?required=${this.required}
              ?disabled=${this.disabled}
              aria-autocomplete="list"
              aria-expanded=${this._open ? 'true' : 'false'}
              aria-controls="listbox"
              aria-label=${ifDefined(name)}
              aria-invalid=${shown ? 'true' : 'false'}
              aria-describedby="${ids.desc} ${ids.error}"
              aria-errormessage=${ifDefined(shown ? ids.error : undefined)}
              @input=${this.#onInput}
              @click=${this.#onInputClick}
              @focus=${() => (this._focused = true)}
              @blur=${this.#onBlur} /></span
        ></span>
        ${
          this.clearable && this.value !== '' && !this.disabled
            ? html`<button
                part="clear"
                type="button"
                aria-label=${this.t('clear')}
                data-testid=${testid('clear')}
                @click=${this.#onClear}
              >
                ${icon(CLEAR)}
              </button>`
            : null
        }
        <button
          part="toggle"
          type="button"
          tabindex="-1"
          aria-label=${this.t('toggle')}
          aria-expanded=${this._open ? 'true' : 'false'}
          aria-controls="listbox"
          data-testid=${testid('toggle')}
          ?disabled=${this.disabled}
          @mousedown=${keepFocus}
          @click=${this.#onToggle}
        >
          ${icon(CHEVRON)}
        </button>
      </div>
      <div
        part="listbox"
        id="listbox"
        popover="manual"
        aria-label=${ifDefined(name)}
        aria-labelledby=${ifDefined(this._open && !name ? ids.label : undefined)}
        data-testid=${testid('listbox')}
        @mousedown=${keepFocus}
      >
        <slot @slotchange=${this.#onOptionsSlot}></slot>
        <div part="empty" ?hidden=${!none} data-testid=${testid('empty')}>
          <slot name="empty">${this.t('empty')}</slot>
        </div>
      </div>
      <div class="status" role="status">${status ? said : this._said}</div>
      <div part="description" id=${ids.desc} data-testid=${testid('description')}>
        <slot name="description">${this.description}</slot>
      </div>
      <div class="error-wrap">
        <div part="error" id=${ids.error} aria-live="polite" data-testid=${testid('error')}>
          ${shown ? html`${icon(ALERT)}<span>${shown}</span>` : null}<slot name="error"></slot>
        </div>
      </div>
    </div>`;
  }
}
