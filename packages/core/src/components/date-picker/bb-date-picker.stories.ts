import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Date picker',
  component: 'bb-date-picker',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-date-picker
      data-testid="day"
      label="Delivery day"
      value="2026-12-17"
    ></bb-date-picker>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-date-picker label="Birthday" max="2026-12-31"></bb-date-picker
      ><bb-date-picker range label="Trip" value="2026-12-09/2026-12-18"></bb-date-picker>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-date-picker data-accent="mint" label="Day" value="2026-12-17"></bb-date-picker
      ><bb-date-picker data-accent="peach" label="Day" value="2026-12-17"></bb-date-picker
      ><bb-date-picker data-accent="sky" label="Day" value="2026-12-17"></bb-date-picker>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-date-picker
        label="Day"
        error="We are closed on this day."
        value="2026-12-25"
      ></bb-date-picker
      ><bb-date-picker label="Day" disabled value="2026-12-17"></bb-date-picker>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-date-picker size="sm" label="Day" value="2026-12-17"></bb-date-picker
      ><bb-date-picker size="md" label="Day" value="2026-12-17"></bb-date-picker
      ><bb-date-picker size="lg" label="Day" value="2026-12-17"></bb-date-picker>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}><bb-date-picker label="Day" value="2026-12-17"></bb-date-picker></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-date-picker label="Day" value="2026-12-17"></bb-date-picker></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Day', value: '2026-12-17', range: false, clearable: false },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'text' },
    range: { control: 'boolean' },
    clearable: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-date-picker
      label=${args['label'] as string}
      value=${args['value'] as string}
      ?range=${args['range'] as boolean}
      ?clearable=${args['clearable'] as boolean}
    ></bb-date-picker>`,
};
