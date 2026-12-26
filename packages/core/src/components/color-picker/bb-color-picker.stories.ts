import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Color picker',
  component: 'bb-color-picker',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-color-picker data-testid="color" label="Color" value="#cdb4ff"></bb-color-picker>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-color-picker label="Yours" value="#b5ead7"></bb-color-picker
      ><bb-color-picker
        label="Ours"
        swatches="#ff8fab #8338ec #06d6a0"
        value="#8338ec"
      ></bb-color-picker>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-color-picker data-accent="mint" label="Color" value="#ffc8dd"></bb-color-picker
      ><bb-color-picker data-accent="peach" label="Color" value="#ffc8dd"></bb-color-picker
      ><bb-color-picker data-accent="sky" label="Color" value="#ffc8dd"></bb-color-picker>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-color-picker label="Empty"></bb-color-picker
      ><bb-color-picker label="Wrong" error="Too bright." value="#fdffb6"></bb-color-picker
      ><bb-color-picker label="Off" disabled value="#bde0fe"></bb-color-picker>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-color-picker size="sm" label="Color" value="#cdb4ff"></bb-color-picker
      ><bb-color-picker size="md" label="Color" value="#cdb4ff"></bb-color-picker
      ><bb-color-picker size="lg" label="Color" value="#cdb4ff"></bb-color-picker>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}><bb-color-picker label="Color" value="#cdb4ff"></bb-color-picker></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-color-picker label="Color" value="#cdb4ff"></bb-color-picker></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Color', value: '#cdb4ff', clearable: false },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'color' },
    clearable: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-color-picker
      label=${args['label'] as string}
      value=${args['value'] as string}
      ?clearable=${args['clearable'] as boolean}
    ></bb-color-picker>`,
};
