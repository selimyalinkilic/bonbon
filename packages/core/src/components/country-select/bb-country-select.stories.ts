import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Country select',
  component: 'bb-country-select',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`<bb-country-select data-testid="country" label="Country"></bb-country-select>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-country-select label="Chosen" value="TR"></bb-country-select
      ><bb-country-select
        label="Only a few"
        countries="NL BE LU"
        value="NL"
        clearable
      ></bb-country-select>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-country-select data-accent="mint" label="Country" value="TR"></bb-country-select
      ><bb-country-select data-accent="peach" label="Country" value="TR"></bb-country-select
      ><bb-country-select data-accent="sky" label="Country" value="TR"></bb-country-select>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-country-select label="Error" error="Please choose a country"></bb-country-select
      ><bb-country-select label="Disabled" value="DE" disabled></bb-country-select>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-country-select size="sm" label="sm" value="JP"></bb-country-select
      ><bb-country-select size="md" label="md" value="JP"></bb-country-select
      ><bb-country-select size="lg" label="lg" value="JP"></bb-country-select>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}><bb-country-select label="Open the list"></bb-country-select></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-country-select label="Country" value="TR"></bb-country-select></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Country', value: 'TR', countries: '' },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'text' },
    countries: { control: 'text' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-country-select
      label=${args['label'] as string}
      value=${args['value'] as string}
      countries=${args['countries'] as string}
    ></bb-country-select>`,
};
