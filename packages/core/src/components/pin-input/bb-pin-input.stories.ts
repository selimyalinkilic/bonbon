import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Pin input',
  component: 'bb-pin-input',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`<bb-pin-input data-testid="code" label="Code from the SMS"></bb-pin-input>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-pin-input label="Six digits" value="123"></bb-pin-input
      ><bb-pin-input label="PIN" length="4" masked value="12"></bb-pin-input
      ><bb-pin-input label="Letters too" length="5" letters value="A7K"></bb-pin-input>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-pin-input data-accent="mint" label="Code" length="4" value="1234"></bb-pin-input
      ><bb-pin-input data-accent="peach" label="Code" length="4" value="1234"></bb-pin-input
      ><bb-pin-input data-accent="sky" label="Code" length="4" value="1234"></bb-pin-input>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-pin-input label="Error" length="4" value="1234" error="This code is wrong"></bb-pin-input
      ><bb-pin-input label="Disabled" length="4" value="12" disabled></bb-pin-input>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-pin-input size="sm" length="4" label="sm" value="12"></bb-pin-input
      ><bb-pin-input size="md" length="4" label="md" value="12"></bb-pin-input
      ><bb-pin-input size="lg" length="4" label="lg" value="12"></bb-pin-input>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}><bb-pin-input label="Type: the characters pop in"></bb-pin-input></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-pin-input label="Code" length="4" value="12"></bb-pin-input></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Code', length: 6, letters: false, masked: false },
  argTypes: {
    label: { control: 'text' },
    length: { control: 'number' },
    letters: { control: 'boolean' },
    masked: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-pin-input
      label=${args['label'] as string}
      length=${args['length'] as number}
      ?letters=${args['letters'] as boolean}
      ?masked=${args['masked'] as boolean}
    ></bb-pin-input>`,
};
