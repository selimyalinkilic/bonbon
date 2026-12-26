import { html, isServer, nothing, svg, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { BonbonElement } from '../../internal/base.js';
import { emit } from '../../internal/events.js';
import { toNumber } from '../../internal/number.js';

import { stepStyles, styles } from './stepper.styles.js';
import { strings } from './stepper.strings.js';

/**
 * One step of a `bb-stepper`, which tells it its number and its state.
 * Adımlardan biri.
 *
 * @tag bb-step
 * @summary Numbered step with a heading, a description and a line to the next one.
 * @state active | inactive | complete | invalid
 * @testid-part marker line description
 * @motion the tick draws on, the line fills, the current marker lifts
 * @since 0.1.0
 * @slot - The heading of the step
 * @slot description - A few words more
 * @slot icon - Replaces the number
 * @csspart marker - The circle with the number or the tick
 * @csspart line - The line to the next step
 * @csspart description - The words under the heading
 * @cssprop --bb-step-size - Size of the circle
 */
export class BbStep extends BonbonElement {
  static override styles = [BonbonElement.styles, stepStyles];
  static override strings = strings;
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override properties = {
    invalid: { type: Boolean, reflect: true },
    description: { type: String },
    _index: { state: true },
    _state: { state: true },
    _reachable: { state: true },
  };

  /** Something in this step has to be corrected. */
  declare invalid: boolean;
  /** A few words under the heading. */
  declare description: string;
  /** Set by the stepper. */
  declare _index: number;
  declare _state: 'active' | 'inactive' | 'complete';
  declare _reachable: boolean;

  constructor() {
    super();
    this.invalid = false;
    this.description = '';
    this._index = 0;
    this._state = 'inactive';
    this._reachable = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Client only: the SSR markup carries no role on a custom element.
    if (!isServer && !this.hasAttribute('role')) this.setAttribute('role', 'listitem');
  }

  protected override willUpdate(): void {
    this.setState(this.invalid ? 'invalid' : this.#now);
  }

  /** The markup of the server comes before the stepper could tell. */
  get #now(): BbStep['_state'] {
    return this.served ? 'inactive' : this._state;
  }

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const active = this.#now === 'active';
    const done = this.#now === 'complete';
    const mark = done && !this.invalid;
    const icon = (path: string, name: string) =>
      html`<svg class=${name} viewBox="0 0 24 24">
        ${svg`<path d=${path} pathLength="1"></path>`}
      </svg>`;
    const said = [
      this.invalid && this.t('error'),
      done && this.t('done'),
      active && this.t('current'),
    ].filter(Boolean);
    const content = html`<span part="marker" aria-hidden="true" data-testid=${testid('marker')}
        >${
          this.invalid
            ? icon('M12 6v7M12 17.5v.01', 'alert')
            : mark
              ? icon('M5 12.5l4.5 4.5L19 7.5', 'check')
              : html`<slot name="icon">${this.served ? '' : this._index + 1}</slot>`
        }</span
      >
      <span class="text"
        ><span class="heading"><slot></slot></span
        ><span part="description" data-testid=${testid('description')}
          ><slot name="description">${this.description}</slot></span
        >${said.length > 0 ? html`<span class="sr">, ${said.join(', ')}</span>` : nothing}</span
      >`;
    return html`${
        this._reachable && !this.served && !active
          ? html`<button class="row" type="button">${content}</button>`
          : html`<div class="row" aria-current=${ifDefined(active ? 'step' : undefined)}>
              ${content}
            </div>`
      }<span part="line" aria-hidden="true" data-testid=${testid('line')}></span>`;
  }
}

/**
 * Shows how far somebody is in a task with several steps.
 * Birkaç adımlı bir işte nerede olduğunu gösterir.
 *
 * @tag bb-stepper
 * @summary Progress through numbered steps, side by side or below each other; done ones can be opened again.
 * @state idle | complete
 * @testid-part base
 * @motion that of bb-step
 * @since 0.1.0
 * @slot - The `bb-step` elements
 * @csspart base - The row or column of steps
 * @fires {CustomEvent<{ step: number }>} bb-step-change - Cancelable; the user chose another step
 */
export class BbStepper extends BonbonElement {
  static override styles = [BonbonElement.styles, styles];
  static override strings = strings;
  static override properties = {
    step: { type: Number, reflect: true },
    orientation: { type: String, reflect: true },
    navigable: { type: String, reflect: true },
    label: { type: String },
  };

  /** Current step, from 1; one more than there are steps means everything is done. */
  declare step: number;
  /** Direction: `horizontal` or `vertical`. */
  declare orientation: 'horizontal' | 'vertical';
  /** Which steps can be clicked: `none`, `done` or `all`. */
  declare navigable: 'none' | 'done' | 'all';
  /** Accessible name of the list. */
  declare label: string;

  constructor() {
    super();
    this.step = 1;
    this.orientation = 'horizontal';
    this.navigable = 'none';
    this.label = '';
    if (!isServer) this.addEventListener('click', this.#onClick);
  }

  get #steps(): BbStep[] {
    return [...this.querySelectorAll<BbStep>(':scope > bb-step')];
  }

  readonly #sync = (): void => {
    const steps = this.#steps;
    const current = toNumber(this.step, 1) - 1;
    for (const [i, step] of steps.entries()) {
      step._index = i;
      step._state = i < current ? 'complete' : i === current ? 'active' : 'inactive';
      step._reachable = this.navigable === 'all' || (this.navigable === 'done' && i < current);
      step.toggleAttribute('data-last', i === steps.length - 1);
      step.toggleAttribute('data-vertical', this.orientation === 'vertical');
    }
    this.setState(steps.length > 0 && current >= steps.length ? 'complete' : 'idle');
  };

  protected override willUpdate(): void {
    if (this.served) this.setState('idle');
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.#sync();
  }

  readonly #onClick = (event: Event): void => {
    const at = this.#steps.findIndex((step) => step.contains(event.target as Node));
    const step = this.#steps[at];
    // Only a click on the button of the step, not beside it.
    const button = event
      .composedPath()
      .some((node) => node instanceof HTMLButtonElement && node.getRootNode() === step?.shadowRoot);
    if (!step || !button) return;
    if (emit(this, 'bb-step-change', { step: at + 1 }, { cancelable: true })) this.step = at + 1;
  };

  override render() {
    return html`<div
      part="base"
      role=${ifDefined(this.served ? undefined : 'list')}
      aria-label=${ifDefined(this.served ? undefined : this.label || this.t('label'))}
      data-testid=${ifDefined(this.testIdFor('base'))}
    >
      <slot @slotchange=${this.#sync}></slot>
    </div>`;
  }
}
