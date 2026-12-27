/** How each field looks; the form and the preview in the builder draw it with the same code. */
import 'bonbon-ui/checkbox';
import 'bonbon-ui/date-picker';
import 'bonbon-ui/field-group';
import 'bonbon-ui/input';
import 'bonbon-ui/number-field';
import 'bonbon-ui/radio';
import 'bonbon-ui/select';
import 'bonbon-ui/textarea';
import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import type { Answer, Answers, Field } from '../schema.js';

type Control = HTMLElement & {
  value?: string | number | null;
  checked?: boolean;
  validationMessage?: string;
};

const below = (id: string, text: string, className: string) =>
  text ? html`<p id=${id} class=${className}>${text}</p>` : nothing;

/** One field with its label, its help and what is wrong with it. */
export function fieldOf(
  field: Field,
  answer: Answer | undefined,
  error = '',
  disabled = false,
): TemplateResult {
  const { name, help = '', required = false, options = [] } = field;
  const label = required ? `${field.label} *` : field.label;
  const text = typeof answer === 'string' ? answer : '';
  const placeholder = field.placeholder ?? '';
  switch (field.type) {
    case 'heading':
      return html`<div class="heading">
        <h3>${label}</h3>
        ${help ? html`<p>${help}</p>` : nothing}
      </div>`;
    case 'textarea':
      return html`<bb-textarea
        name=${name}
        label=${label}
        description=${help}
        placeholder=${placeholder}
        ?required=${required}
        ?disabled=${disabled}
        .value=${text}
      ></bb-textarea>`;
    case 'number':
      return html`<bb-number-field
        name=${name}
        label=${label}
        description=${help}
        placeholder=${placeholder}
        min=${ifDefined(field.min)}
        max=${ifDefined(field.max)}
        ?required=${required}
        ?disabled=${disabled}
        .value=${typeof answer === 'number' ? answer : null}
      ></bb-number-field>`;
    case 'date':
      return html`<bb-date-picker
        name=${name}
        label=${label}
        description=${help}
        ?required=${required}
        ?disabled=${disabled}
        .value=${text}
      ></bb-date-picker>`;
    case 'select':
      return html`<div class="with-help">
        <bb-select
          name=${name}
          label=${label}
          ?required=${required}
          ?disabled=${disabled}
          .value=${text}
        >
          ${options.map((one) => html`<bb-option value=${one}>${one}</bb-option>`)}
        </bb-select>
        ${below(`${name}-help`, help, 'help')}${below(`${name}-error`, error, 'error')}
      </div>`;
    case 'radio':
      return html`<bb-field-group label=${label} description=${help} error=${error}>
        <bb-radio-group name=${name} ?required=${required} ?disabled=${disabled} .value=${text}>
          ${options.map((one) => html`<bb-radio value=${one}>${one}</bb-radio>`)}
        </bb-radio-group>
      </bb-field-group>`;
    case 'checks': {
      const chosen = Array.isArray(answer) ? answer : [];
      return html`<bb-field-group label=${label} description=${help} error=${error}>
        ${options.map(
          (one) =>
            html`<bb-checkbox
              data-of=${name}
              value=${one}
              ?disabled=${disabled}
              .checked=${chosen.includes(one)}
              >${one}</bb-checkbox
            >`,
        )}
      </bb-field-group>`;
    }
    case 'checkbox':
      return html`<div class="with-help">
        <bb-checkbox
          name=${name}
          ?required=${required}
          ?disabled=${disabled}
          .checked=${answer === true}
          >${label}${help ? html`<span slot="description">${help}</span>` : nothing}</bb-checkbox
        >
        ${below(`${name}-error`, error, 'error')}
      </div>`;
    default:
      return html`<bb-input
        name=${name}
        type=${field.type === 'email' ? 'email' : 'text'}
        autocomplete=${ifDefined(field.type === 'email' ? 'email' : undefined)}
        label=${label}
        description=${help}
        placeholder=${placeholder}
        ?required=${required}
        ?disabled=${disabled}
        .value=${text}
      ></bb-input>`;
  }
}

/** The element of a field, or the first one of `checks`. */
export const controlOf = (root: ParentNode, field: Field): Control | null =>
  root.querySelector<Control>(
    field.type === 'checks' ? `[data-of="${field.name}"]` : `[name="${field.name}"]`,
  );

/** What the elements of the page hold now. */
export function readAnswers(root: ParentNode, fields: readonly Field[]): Answers {
  const answers: Answers = {};
  for (const field of fields) {
    if (field.type === 'heading') continue;
    if (field.type === 'checks') {
      const boxes = [...root.querySelectorAll<Control>(`[data-of="${field.name}"]`)];
      answers[field.name] = boxes
        .filter((box) => box.checked)
        .map((box) => box.getAttribute('value') ?? '');
      continue;
    }
    const control = controlOf(root, field);
    if (!control) continue;
    answers[field.name] =
      field.type === 'checkbox'
        ? !!control.checked
        : (control.value ?? (field.type === 'number' ? null : ''));
  }
  return answers;
}
