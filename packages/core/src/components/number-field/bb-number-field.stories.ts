import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Number field',
  component: 'bb-number-field',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`
    <bb-number-field data-testid="cups" label="Cups" value="2" min="0" max="12"></bb-number-field>
  `,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-number-field label="Weight" value="1.5" min="0" step="0.5"
        ><span slot="end">kg</span></bb-number-field
      >
      <bb-number-field label="Price" value="1250" min="0" step="50"
        ><span slot="start">$</span></bb-number-field
      >
      <bb-number-field label="Temperature" value="-4" description="Below zero works too"
        ><span slot="end">°C</span></bb-number-field
      >
      <bb-number-field label="Any decimal" value="0.125" step="0" min="0"></bb-number-field>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-number-field data-accent="mint" label="Mint" value="1"></bb-number-field>
      <bb-number-field data-accent="peach" label="Peach" value="2"></bb-number-field>
      <bb-number-field data-accent="sky" label="Sky" value="3"></bb-number-field>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-number-field label="Empty" placeholder="0"></bb-number-field>
      <bb-number-field label="At the limit" value="5" max="5"></bb-number-field>
      <bb-number-field label="Error" value="40" error="We have 12 left"></bb-number-field>
      <bb-number-field label="Read-only" value="3" readonly></bb-number-field>
      <bb-number-field label="Disabled" value="3" disabled></bb-number-field>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-number-field size="sm" label="Small" value="1"></bb-number-field>
      <bb-number-field size="md" label="Medium" value="2"></bb-number-field>
      <bb-number-field size="lg" label="Large" value="3"></bb-number-field>
    </div>
  `,
};

/** Only the digits that change roll: up when the number grows, down when it shrinks. */
export const Motion = {
  render: () => html`
    <div style=${row}>
      <bb-number-field label="Press or hold" value="98"></bb-number-field>
      <bb-number-field label="Large steps" value="950" step="25"></bb-number-field>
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
            <bb-number-field label="Cups (${theme})" value="2"></bb-number-field>
            <bb-number-field label="Error (${theme})" value="40" error="Too many"></bb-number-field>
          </div>`,
      )}
    </div>
  `,
};

export const Playground = {
  args: {
    label: 'Cups',
    description: '',
    error: '',
    placeholder: '',
    value: 2,
    min: 0,
    max: 12,
    step: 1,
    size: 'md',
    required: false,
    readonly: false,
    disabled: false,
  },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    error: { control: 'text' },
    placeholder: { control: 'text' },
    value: { control: 'number' },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    required: { control: 'boolean' },
    readonly: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-number-field
      label=${args['label'] as string}
      description=${args['description'] as string}
      error=${args['error'] as string}
      placeholder=${args['placeholder'] as string}
      value=${args['value'] as number}
      min=${args['min'] as number}
      max=${args['max'] as number}
      step=${args['step'] as number}
      size=${args['size'] as string}
      ?required=${args['required'] as boolean}
      ?readonly=${args['readonly'] as boolean}
      ?disabled=${args['disabled'] as boolean}
    ></bb-number-field>
  `,
};
