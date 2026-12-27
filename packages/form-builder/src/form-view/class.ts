import 'bonbon-ui/button';
import { BonbonElement, emit, HostLabelMixin } from 'bonbon-ui/internal';
import { html, nothing, type PropertyValues } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';

import { parseForm, visibleFields, type Answers, type Form } from '../schema.js';

import { controlOf, fieldOf, readAnswers } from './fields.js';
import { fieldStyles } from './fields.styles.js';
import { strings } from './form-view.strings.js';
import { styles } from './form-view.styles.js';

export type { Answers };

/**
 * The form that `bb-form-builder` made, to be filled in.
 *
 * @tag bb-form-view
 * @summary Shows the form that `bb-form-builder` made; `bb-submit` brings the answers once they are valid.
 * @state idle | loading | invalid
 * @testid-part form title submit
 * @motion none of its own
 * @since 0.1.0
 * @csspart form - The form
 * @csspart title - The title
 * @csspart submit - The button
 * @cssprop --bb-form-view-size - Most width of the form
 * @fires {CustomEvent<{ answers: Record<string, string | number | boolean | string[] | null> }>} bb-submit - All answers are valid and the button was pressed
 */
export class BbFormView extends HostLabelMixin(BonbonElement) {
  static override styles = [BonbonElement.styles, fieldStyles, styles];
  static override strings = strings;
  static override properties = {
    value: { type: String },
    label: { type: String },
    busy: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    answers: { attribute: false },
    _answers: { state: true },
    _errors: { state: true },
  };

  /** The form as JSON, the `value` of `bb-form-builder`. */
  declare value: string;
  /** Accessible name; the title of the form when empty. */
  declare label: string;
  /** The answers are being sent: the button waits. */
  declare busy: boolean;
  /** Nothing can be changed or sent. */
  declare disabled: boolean;
  declare _answers: Answers;
  declare _errors: Record<string, string>;

  #form: Form = { fields: [] };

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.busy = false;
    this.disabled = false;
    this._answers = {};
    this._errors = {};
  }

  /** What is filled in, without hidden fields; can also be set, for example to go on with a draft. */
  get answers(): Answers {
    const form = parseForm(this.value);
    return Object.fromEntries(
      visibleFields(form, this._answers)
        .filter((field) => Object.hasOwn(this._answers, field.name))
        .map((field) => [field.name, this._answers[field.name]!]),
    );
  }
  set answers(answers: Answers) {
    this._answers = { ...answers };
    this._errors = {};
  }

  /** Empty all fields. */
  reset(): void {
    this.answers = {};
    this.renderRoot?.querySelector('form')?.reset();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('value')) this.#form = parseForm(this.value);
    this.setState(
      this.busy ? 'loading' : Object.keys(this._errors).length > 0 ? 'invalid' : 'idle',
    );
  }

  /** The events of the fields stay in here; the page hears of the whole form. */
  readonly #onChange = (event: Event): void => {
    event.stopPropagation();
    const fields = visibleFields(this.#form, this._answers);
    this._answers = { ...this._answers, ...readAnswers(this.renderRoot, fields) };
    const target = event.target as HTMLElement;
    // An empty `name` is one as well.
    const name = target.dataset['of'] ?? target.getAttribute('name');
    if (!name || !this._errors[name]) return;
    this._errors = Object.fromEntries(Object.entries(this._errors).filter(([key]) => key !== name));
  };

  readonly #onSubmit = (event: Event): void => {
    event.preventDefault();
    event.stopPropagation();
    if (this.busy || this.disabled) return;
    const fields = visibleFields(this.#form, this._answers);
    this._answers = { ...this._answers, ...readAnswers(this.renderRoot, fields) };
    const errors: Record<string, string> = {};
    let first: HTMLElement | undefined;
    for (const field of fields) {
      const control = controlOf(this.renderRoot, field) as
        (HTMLElement & { checkValidity?(): boolean; validationMessage?: string }) | null;
      if (!control) continue;
      const answer = this._answers[field.name];
      const none = field.type === 'checks' && !!field.required && (answer as string[]).length === 0;
      // This also makes the fields show their own message.
      if (!none && control.checkValidity?.() !== false) continue;
      errors[field.name] = none ? this.t('required') : control.validationMessage || '';
      first ??= control;
    }
    this._errors = errors;
    if (first) first.focus();
    else emit(this, 'bb-submit', { answers: this.answers });
  };

  override render() {
    const testid = (part: string) => ifDefined(this.testIdFor(part));
    const { title, submit } = this.#form;
    return html`<form
      part="form"
      novalidate
      aria-label=${ifDefined(this.label || this.ariaLabel || title || undefined)}
      data-testid=${testid('form')}
      @submit=${this.#onSubmit}
      @input=${this.#onChange}
      @change=${this.#onChange}
    >
      ${title ? html`<h2 part="title" data-testid=${testid('title')}>${title}</h2>` : nothing}
      ${repeat(
        visibleFields(this.#form, this._answers),
        (field) => `${field.type}:${field.name}`,
        (field) =>
          fieldOf(field, this._answers[field.name], this._errors[field.name], this.disabled),
      )}
      <bb-button
        part="submit"
        type="submit"
        ?loading=${this.busy}
        ?disabled=${this.disabled}
        data-testid=${testid('submit')}
        >${submit || this.t('submit')}</bb-button
      >
    </form>`;
  }
}
