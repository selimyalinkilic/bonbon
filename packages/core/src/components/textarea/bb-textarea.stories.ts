import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';
const long =
  'The box was dented on one side, but the cups inside were fine. Next time please leave it with the neighbor on the first floor.';

export default {
  title: 'Components/Textarea',
  component: 'bb-textarea',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`
    <bb-textarea
      data-testid="note"
      label="Note for the courier"
      description="It grows as you write"
      placeholder="Leave it at the door"
    ></bb-textarea>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-textarea label="Grows with the text" value=${long}></bb-textarea>
      <bb-textarea label="Grows up to 3 lines" rows="2" max-rows="3" value=${long}></bb-textarea>
      <bb-textarea label="Drag the corner" resize="vertical"></bb-textarea>
      <bb-textarea label="Always 2 lines" resize="none" rows="2" value=${long}></bb-textarea>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-textarea data-accent="mint" label="Mint" rows="2"></bb-textarea>
      <bb-textarea data-accent="peach" label="Peach" rows="2"></bb-textarea>
      <bb-textarea data-accent="sky" label="Sky" rows="2"></bb-textarea>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-textarea label="Counter" counter maxlength="120" value="Thank you!"></bb-textarea>
      <bb-textarea label="Error" error="Tell us a little more" counter value="Bad"></bb-textarea>
      <bb-textarea label="Required" required description="Cannot be empty"></bb-textarea>
      <bb-textarea label="Read-only" readonly value="Can only be read"></bb-textarea>
      <bb-textarea label="Disabled" disabled value="Cannot be changed"></bb-textarea>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-textarea size="sm" label="Small" rows="2"></bb-textarea>
      <bb-textarea size="md" label="Medium" rows="2"></bb-textarea>
      <bb-textarea size="lg" label="Large" rows="2"></bb-textarea>
    </div>
  `,
};

/** Focus lifts the field, an error shakes it once and slides the message down. */
export const Motion = {
  render: () => html`
    <div style=${row}>
      <bb-textarea label="Focus" placeholder="Click, the field lifts"></bb-textarea>
      <bb-textarea label="Error" error="This text is too short"></bb-textarea>
    </div>
  `,
};

export const DarkMode = {
  render: () => html`
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-textarea label="Note (${theme})" counter value="Thank you!"></bb-textarea>
            <bb-textarea label="Error (${theme})" error="Not enough text"></bb-textarea>
          </div>`,
      )}
    </div>
  `,
};

export const Playground = {
  args: {
    label: 'Note',
    description: '',
    placeholder: 'Write something',
    error: '',
    size: 'md',
    rows: 3,
    maxRows: 0,
    resize: 'auto',
    counter: true,
    maxlength: 200,
    required: false,
    disabled: false,
    readonly: false,
  },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    placeholder: { control: 'text' },
    error: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    rows: { control: 'number' },
    maxRows: { control: 'number' },
    resize: { control: 'inline-radio', options: ['auto', 'vertical', 'none'] },
    counter: { control: 'boolean' },
    maxlength: { control: 'number' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-textarea
      label=${args['label'] as string}
      description=${args['description'] as string}
      placeholder=${args['placeholder'] as string}
      error=${args['error'] as string}
      size=${args['size'] as string}
      rows=${args['rows'] as number}
      max-rows=${args['maxRows'] as number}
      resize=${args['resize'] as string}
      maxlength=${args['maxlength'] as number}
      ?counter=${args['counter'] as boolean}
      ?required=${args['required'] as boolean}
      ?disabled=${args['disabled'] as boolean}
      ?readonly=${args['readonly'] as boolean}
    ></bb-textarea>
  `,
};
