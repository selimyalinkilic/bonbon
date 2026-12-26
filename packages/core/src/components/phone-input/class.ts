import { html, nothing, svg, type PropertyValues, type TemplateResult } from 'lit';

import { attachAnchor, supportsAnchorPositioning } from '../../internal/anchor.js';
import { countries, flag, sortedCountries, splitDial } from '../../internal/countries.js';
import { emitChange, emitLifecycle } from '../../internal/events.js';
import { fold } from '../../internal/intl.js';
import { editMask } from '../../internal/mask.js';
import { setPopoverOpen } from '../../internal/popover.js';
import { BbInput } from '../input/class.js';
import { listStyles } from '../select/list.styles.js';

import { cleanNational, isComplete, showNational } from './national.js';
import { strings } from './phone-input.strings.js';
import { styles } from './phone-input.styles.js';

const CHEVRON = 'M6 9l6 6 6-6';

/**
 * A phone number with its country: pick the flag, type the number, and it groups itself.
 * Ülke kodu seçilebilen telefon alanı: numara yazarken gruplanır.
 *
 * @tag bb-phone-input
 * @summary Phone number input with a searchable country picker; the value is international (E.164).
 * @state valid | invalid
 * @testid-part field label control input description error start end clear country listbox search
 * @motion country list unfolds from the field, chevron flips, field lift on focus, error shake
 * @since 0.1.0
 * @model value (input, change)
 * @attr {string} name - Form field name (from FormControlMixin)
 * @attr {boolean} disabled - Disables the field (from FormControlMixin)
 * @attr {boolean} required - The field must not be empty (from FormControlMixin)
 * @slot label - Rich label (replaces the `label` attribute)
 * @slot description - Helper text (replaces the `description` attribute)
 * @slot error - Rich error content, shown in the error live region (the `error` attribute marks the field invalid)
 * @slot start - Content before the text, such as an icon
 * @slot end - Content after the text, before the buttons
 * @csspart field - The bordered box around the control
 * @csspart label - The label
 * @csspart control - The wrapper of the native input
 * @csspart input - The native input
 * @csspart description - The helper text
 * @csspart error - The live region with the error message
 * @csspart start - The start content
 * @csspart end - The end content
 * @csspart clear - The clear button
 * @csspart country - The button with the flag and the dial code
 * @csspart listbox - The popover with the search field and the countries
 * @csspart search - The search field of the countries
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user committed the value
 * @fires {CustomEvent<undefined>} bb-clear - The user pressed the clear button
 * @fires {CustomEvent<undefined>} bb-open - The country list opened
 * @fires {CustomEvent<undefined>} bb-close - The country list closed
 */
export class BbPhoneInput extends BbInput {
  static override styles = [...BbInput.styles, listStyles, styles];
  static override strings = strings;
  static override properties = {
    country: { type: String, reflect: true },
    countries: { type: String },
    _open: { state: true },
    _query: { state: true },
    _active: { state: true },
    _plus: { state: true },
  };

  /** Chosen country (ISO 3166-1 alpha-2), for example `TR`; follows a value with a dial code. */
  declare country: string;
  /** Only these countries, in this order, for example `TR DE NL`; all of them by name without it. */
  declare countries: string;
  declare _open: boolean;
  declare _query: string;
  declare _active: number;
  /** An international number that is still too short to tell the country. */
  declare _plus: string;

  #wasOpen = false;
  #cleanup: (() => void) | undefined;

  constructor() {
    super();
    this.country = '';
    this.countries = '';
    this._open = false;
    this._query = '';
    this._active = 0;
    this._plus = '';
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._open = false;
    this.#wasOpen = false;
    this.#detach();
  }

  get #code(): string {
    const first = countries(this.countries)[0]?.code ?? 'US';
    const home = this.countries ? first : this.language.startsWith('tr') ? 'TR' : first;
    return this.country.toUpperCase() || home;
  }

  get #dial(): string {
    return countries(this.#code)[0]?.dial ?? '';
  }

  /** The number without the dial code. */
  get #national(): string {
    const dial = `+${this.#dial}`;
    return this.value.startsWith(dial) ? this.value.slice(dial.length) : '';
  }

  protected override get kind(): BbInput['type'] {
    return 'tel';
  }

  protected override get hints() {
    return { autocomplete: 'tel', inputmode: 'tel' };
  }

  protected override get shown(): string {
    return this._plus || showNational(this.#national, this.#code);
  }

  #compose(national: string): string {
    return national ? `+${this.#dial}${national}` : '';
  }

  /** Take a whole international number: the country follows it. */
  #takeInternational(digits: string): string {
    const found = splitDial(digits, this.#code);
    if (!found) return '';
    this.country = found.country.code;
    return this.#compose(cleanNational(found.national, found.country.code));
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value') && this.value) {
      const digits = this.value.replace(/\D/g, '');
      this.value = /^\s*(\+|00)/.test(this.value)
        ? this.#takeInternational(digits.replace(/^00/, ''))
        : this.#compose(cleanNational(digits, this.#code));
      this._plus = '';
    }
    super.willUpdate(changed);
  }

  protected override read(input: HTMLInputElement, event: Event): string {
    const text = input.value.trim();
    if (/^(\+|00)/.test(text)) {
      const digits = text.replace(/\D/g, '').replace(/^00/, '');
      const found = splitDial(digits, this.#code);
      // `+1` may still become `+1 242`: wait for a few digits more.
      if (found && found.national.length > 3) {
        this._plus = '';
        const value = this.#takeInternational(digits);
        input.value = showNational(this.#nationalOf(value), this.#code);
        return value;
      }
      this._plus = text;
      return '';
    }
    this._plus = '';
    const code = this.#code;
    return this.#compose(
      editMask(
        input,
        event,
        this.#national,
        (part) => cleanNational(part, code),
        (raw) => showNational(raw, code),
      ),
    );
  }

  #nationalOf(value: string): string {
    return value.slice(this.#dial.length + 1);
  }

  protected override check(): string | undefined {
    return isComplete(this.#national, this.#code) ? undefined : this.t('incomplete');
  }

  #list() {
    const lang = this.language;
    const query = fold(this._query, lang).replace(/^\+/, '');
    return sortedCountries(this.countries, lang).filter(
      ({ code, dial, name }) =>
        dial.startsWith(query) || code.toLowerCase() === query || fold(name, lang).includes(query),
    );
  }

  #part(name: string): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(`[part~="${name}"]`);
  }

  #detach(): void {
    this.#cleanup?.();
    this.#cleanup = undefined;
  }

  #show(): void {
    if (this.disabled || this.readonly || this._open) return;
    this._query = '';
    this._active = Math.max(
      0,
      this.#list().findIndex(({ code }) => code === this.#code),
    );
    this._open = true;
  }

  #hide(focus: 'country' | 'input' | undefined): void {
    if (focus) this.#part(focus)?.focus();
    this._open = false;
  }

  #choose(code: string | undefined): void {
    if (!code) return;
    const national = this.#national;
    const changed = code !== this.#code;
    this.country = code;
    this.#hide('input');
    if (!changed || !national) return;
    this.value = this.#compose(cleanNational(national, code));
    this.syncForm();
    emitChange(this);
  }

  protected override firstUpdated(): void {
    if (!supportsAnchorPositioning()) this.setAttribute('data-anchor', 'js');
    else this.#part('listbox')?.style.setProperty('position-try-fallbacks', 'flip-block');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const popover = this.#part('listbox');
    const field = this.#part('field');
    if (!popover || !field) return;
    if (this._open) popover.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' });
    if (this._open === this.#wasOpen) return;
    this.#wasOpen = this._open;
    if (this._open) {
      this.removeAttribute('data-positioned');
      setPopoverOpen(popover, true);
      if (this.hasAttribute('data-anchor')) popover.style.minInlineSize = `${field.offsetWidth}px`;
      popover.querySelector('[data-active]')?.scrollIntoView({ block: 'center' });
      emitLifecycle(this, 'bb-open');
      void attachAnchor(field, popover, { placement: 'bottom-start', offset: 6 }).then((stop) => {
        if (!this._open) {
          stop();
          return;
        }
        this.#cleanup = stop;
        requestAnimationFrame(() => {
          const above = popover.getBoundingClientRect().top < field.getBoundingClientRect().top;
          this.setAttribute('data-side', above ? 'top' : 'bottom');
          this.setAttribute('data-positioned', '');
          this.#part('search')?.focus({ preventScroll: true });
        });
      });
    } else {
      this.#detach();
      setPopoverOpen(popover, false);
      emitLifecycle(this, 'bb-close');
    }
    void this.trackMotion();
  }

  readonly #onButtonKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    this.#show();
  };

  readonly #onSearchKeydown = (event: KeyboardEvent): void => {
    if (event.isComposing) return;
    const last = this.#list().length - 1;
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10 };
    const step = steps[event.key];
    if (step !== undefined) this._active = Math.max(0, Math.min(last, this._active + step));
    else if (event.key === 'Enter') this.#choose(this.#list()[this._active]?.code);
    else if (event.key === 'Escape') this.#hide('country');
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  readonly #onSearch = (event: Event): void => {
    // Searching is no input of the host.
    event.stopPropagation();
    this._query = (event.target as HTMLInputElement).value;
    this._active = 0;
  };

  readonly #onPick = (event: Event): void => {
    const row = (event.target as Element).closest<HTMLElement>('[data-code]');
    this.#choose(row?.dataset['code']);
  };

  readonly #onToggle = (event: Event): void => {
    // A click beside the list or Escape closes the popover natively.
    if ((event as ToggleEvent).newState === 'closed' && this._open) this.#hide(undefined);
  };

  #closing = false;

  protected override renderStart(): TemplateResult {
    const code = this.#code;
    const name = sortedCountries(code, this.language)[0]?.name ?? code;
    return html`<button
        part="country"
        type="button"
        aria-haspopup="listbox"
        aria-expanded=${this._open ? 'true' : 'false'}
        aria-label="${this.t('country')}: ${name} +${this.#dial}"
        ?disabled=${this.disabled || this.readonly}
        data-testid=${this.testid('country')}
        @pointerdown=${() => (this.#closing = this._open)}
        @click=${() => {
          // The popover closed on the press already; the click must not open it again.
          if (!this.#closing) this.#show();
          this.#closing = false;
        }}
        @keydown=${this.#onButtonKeydown}
      >
        <span class="flag" aria-hidden="true">${flag(code)}</span><span>+${this.#dial}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${CHEVRON}></path>`}</svg>
      </button>
      ${super.renderStart()}`;
  }

  protected override renderBelow(): TemplateResult {
    const list = this._open ? this.#list() : [];
    return html`<div
      part="listbox"
      popover="auto"
      data-testid=${this.testid('listbox')}
      @toggle=${this.#onToggle}
    >
      ${
        this._open
          ? html`<input
                part="search"
                type="text"
                role="combobox"
                autocomplete="off"
                spellcheck="false"
                aria-label=${this.t('search')}
                aria-autocomplete="list"
                aria-expanded="true"
                aria-controls="countries"
                aria-activedescendant=${list[this._active] ? `c-${list[this._active]!.code}` : nothing}
                placeholder=${this.t('search')}
                data-testid=${this.testid('search')}
                .value=${this._query}
                @input=${this.#onSearch}
                @change=${(event: Event) => event.stopPropagation()}
                @keydown=${this.#onSearchKeydown}
              />
              <div
                class="options"
                id="countries"
                role="listbox"
                aria-label=${this.t('country')}
                tabindex="-1"
                @click=${this.#onPick}
                @keydown=${this.#onSearchKeydown}
              >
                ${list.map(
                  ({ code, dial, name }, i) =>
                    html`<div
                      class="option"
                      role="option"
                      id="c-${code}"
                      data-code=${code}
                      ?data-active=${i === this._active}
                      aria-selected=${code === this.#code ? 'true' : 'false'}
                    >
                      <span class="flag" aria-hidden="true">${flag(code)}</span><span>${name}</span
                      ><span>+${dial}</span>
                    </div>`,
                )}
              </div>
              ${list.length === 0 ? html`<div class="empty" role="status">${this.t('empty')}</div>` : nothing}`
          : nothing
      }
    </div>`;
  }
}
