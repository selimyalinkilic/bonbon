import { html, isServer, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { isRtl } from '../../internal/dir.js';
import { emitChange } from '../../internal/events.js';
import { RovingFocus } from '../../internal/roving-focus.js';
import type { BbButton } from '../button/class.js';

import { strings } from './toolbar.strings.js';
import { groupStyles, styles } from './toolbar.styles.js';

/** Bonbon controls and native ones; a divider or a text is none. */
const CONTROLS =
  'bb-button, bb-select, bb-switch, bb-checkbox, bb-chip, bb-input, bb-number-field, bb-theme-toggle, button, a[href], input, select';
/** In these the arrows belong to the text or to the value. */
const KEEPS_ARROWS = 'bb-input, bb-number-field, input:not([type="checkbox"], [type="button"])';

/**
 * A row of buttons that belong together, with one tab stop.
 * Birlikte duran düğmeler için araç çubuğu.
 *
 * @tag bb-toolbar
 * @summary Toolbar around your own controls: Tab enters once, the arrows move inside.
 * @state idle
 * @testid-part base
 * @motion that of the controls inside
 * @since 0.1.0
 * @slot - Buttons, `bb-toggle-group`, `bb-divider` and other controls
 * @csspart base - The box with the role toolbar
 */
export class BbToolbar extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    label: { type: String },
    orientation: { type: String, reflect: true },
    plain: { type: Boolean, reflect: true },
  };

  /** Accessible name: what the controls are for. */
  declare label: string;
  /** Direction: `horizontal` or `vertical`. */
  declare orientation: 'horizontal' | 'vertical';
  /** Without a box of its own. */
  declare plain: boolean;

  readonly #roving = new RovingFocus({
    items: () => this.#controls,
    isRtl: () => isRtl(this),
  });
  readonly #vertical = new RovingFocus({ items: () => this.#controls, orientation: 'vertical' });

  constructor() {
    super();
    this.label = '';
    this.orientation = 'horizontal';
    this.plain = false;
    if (isServer) return;
    this.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if ((event.target as Element).closest(KEEPS_ARROWS)) return;
      (this.orientation === 'vertical' ? this.#vertical : this.#roving).handleKeydown(event);
    });
    this.addEventListener('focusin', (event) => {
      const used = this.#controls.find((control) => control.contains(event.target as Node));
      if (used) this.#roving.update(used);
    });
  }

  get #controls(): HTMLElement[] {
    return [...this.querySelectorAll<HTMLElement>(CONTROLS)].filter(
      (control) => !control.matches('[disabled], [hidden]'),
    );
  }

  protected override willUpdate(): void {
    this.setState('idle');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.#roving.update();
  }

  override render() {
    return html`<div
      part="base"
      role="toolbar"
      aria-label=${ifDefined(this.label || undefined)}
      aria-orientation=${ifDefined(this.orientation === 'vertical' ? 'vertical' : undefined)}
      data-testid=${ifDefined(this.testIdFor('base'))}
    >
      <slot @slotchange=${() => this.#roving.update()}></slot>
    </div>`;
  }
}

/**
 * Buttons of which one or several can be on, such as bold and italic.
 * Biri ya da birkaçı açık olabilen düğmeler.
 *
 * @tag bb-toggle-group
 * @summary Group of toggle buttons with a value of its own; one at a time or several.
 * @state idle
 * @testid-part base
 * @motion that of bb-button
 * @since 0.1.0
 * @model value (input, change)
 * @slot - `bb-button` elements, each with a `value`
 * @csspart base - The box with the role group
 * @fires {Event} input - The user changed the value
 * @fires {Event} change - The user changed the value
 */
export class BbToggleGroup extends BonbonElement {
  static override styles = [BonbonElement.styles, groupStyles];
  static override strings = strings;
  static override properties = {
    value: { type: String },
    multiple: { type: Boolean, reflect: true },
    label: { type: String },
    orientation: { type: String, reflect: true },
  };

  /** Value of the button that is on; with `multiple` several with spaces between. */
  declare value: string;
  /** More than one button can be on. */
  declare multiple: boolean;
  /** Accessible name. */
  declare label: string;
  /** Direction: `horizontal` or `vertical`. */
  declare orientation: 'horizontal' | 'vertical';

  constructor() {
    super();
    this.value = '';
    this.multiple = false;
    this.label = '';
    this.orientation = 'horizontal';
    if (!isServer) this.addEventListener('click', this.#onClick);
  }

  get #buttons(): BbButton[] {
    return [...this.querySelectorAll<BbButton>('bb-button[value]')];
  }

  get #values(): string[] {
    return this.value.split(/\s+/).filter(Boolean);
  }

  readonly #sync = (): void => {
    const on = this.#values;
    for (const button of this.#buttons) button.pressed = on.includes(valueOf(button));
  };

  readonly #onClick = (event: Event): void => {
    const button = (event.target as Element).closest<BbButton>('bb-button[value]');
    if (!button || button.disabled || !this.contains(button)) return;
    const value = valueOf(button);
    const values = this.#values;
    const rest = values.filter((other) => other !== value);
    if (rest.length === values.length) rest.push(value);
    // In the order of the buttons, whichever was pressed first.
    const next = this.multiple
      ? this.#buttons.map(valueOf).filter((other) => rest.includes(other))
      : values.includes(value)
        ? []
        : [value];
    this.value = next.join(' ');
    this.#sync();
    emitChange(this);
  };

  protected override willUpdate(): void {
    this.setState('idle');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.#sync();
  }

  override render() {
    return html`<div
      part="base"
      role="group"
      aria-label=${ifDefined(this.label || undefined)}
      data-testid=${ifDefined(this.testIdFor('base'))}
    >
      <slot @slotchange=${this.#sync}></slot>
    </div>`;
  }
}

const valueOf = (button: Element): string => button.getAttribute('value') ?? '';
