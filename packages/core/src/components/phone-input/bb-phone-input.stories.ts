import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Phone input',
  component: 'bb-phone-input',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-phone-input data-testid="phone" label="Phone" country="TR"></bb-phone-input>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-phone-input label="With a value" value="+905321234567"></bb-phone-input
      ><bb-phone-input label="Another country" value="+12015550123"></bb-phone-input
      ><bb-phone-input label="Only a few countries" countries="NL DE BE"></bb-phone-input>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-phone-input data-accent="mint" label="Phone" country="TR"></bb-phone-input
      ><bb-phone-input data-accent="peach" label="Phone" country="TR"></bb-phone-input
      ><bb-phone-input data-accent="sky" label="Phone" country="TR"></bb-phone-input>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-phone-input
        label="Error"
        value="+90532"
        error="The number is not complete"
      ></bb-phone-input
      ><bb-phone-input label="Disabled" value="+905321234567" disabled></bb-phone-input>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-phone-input size="sm" label="sm" country="TR"></bb-phone-input
      ><bb-phone-input size="md" label="md" country="TR"></bb-phone-input
      ><bb-phone-input size="lg" label="lg" country="TR"></bb-phone-input>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-phone-input label="Open the countries" country="TR"></bb-phone-input>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-phone-input label="Phone" value="+905321234567"></bb-phone-input></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Phone', country: 'TR', countries: '' },
  argTypes: {
    label: { control: 'text' },
    country: { control: 'text' },
    countries: { control: 'text' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-phone-input
      label=${args['label'] as string}
      country=${args['country'] as string}
      countries=${args['countries'] as string}
    ></bb-phone-input>`,
};
