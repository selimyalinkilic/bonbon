import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Password input',
  component: 'bb-password-input',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-password-input data-testid="password" label="Password"></bb-password-input>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-password-input label="Password"></bb-password-input
      ><bb-password-input label="New password" meter></bb-password-input
      ><bb-password-input
        label="With rules"
        meter
        rules="8 upper number symbol"
      ></bb-password-input>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-password-input data-accent="mint" label="Password"></bb-password-input
      ><bb-password-input data-accent="peach" label="Password"></bb-password-input
      ><bb-password-input data-accent="sky" label="Password"></bb-password-input>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-password-input label="Weak" meter value="abc"></bb-password-input
      ><bb-password-input
        label="Strong"
        meter
        rules="8 upper number"
        value="Plum7-Otter-Kite"
      ></bb-password-input
      ><bb-password-input label="Disabled" disabled></bb-password-input
      ><bb-password-input label="Error" error="Wrong password"></bb-password-input>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-password-input size="sm" label="sm"></bb-password-input
      ><bb-password-input size="md" label="md"></bb-password-input
      ><bb-password-input size="lg" label="lg"></bb-password-input>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-password-input
        label="Type to fill the bars"
        meter
        rules="8 upper number"
      ></bb-password-input>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-password-input label="New password" meter rules="8 upper number" value="Plum7-Otter"></bb-password-input></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'New password', meter: true, rules: '8 upper number' },
  argTypes: {
    label: { control: 'text' },
    meter: { control: 'boolean' },
    rules: { control: 'text' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-password-input
      label=${args['label'] as string}
      ?meter=${args['meter'] as boolean}
      rules=${args['rules'] as string}
    ></bb-password-input>`,
};
