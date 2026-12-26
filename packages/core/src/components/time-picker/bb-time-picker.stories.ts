import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Time picker',
  component: 'bb-time-picker',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-time-picker data-testid="it" label="Start" value="09:30"></bb-time-picker>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-time-picker label="24 hours" hours="24" value="21:30"></bb-time-picker
      ><bb-time-picker label="12 hours" hours="12" value="21:30"></bb-time-picker>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-time-picker label="Mint" value="09:30" data-accent="mint"></bb-time-picker
      ><bb-time-picker label="Peach" value="09:30" data-accent="peach"></bb-time-picker
      ><bb-time-picker label="Sky" value="09:30" data-accent="sky"></bb-time-picker>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-time-picker label="Empty"></bb-time-picker
      ><bb-time-picker label="Off" value="09:30" disabled></bb-time-picker
      ><bb-time-picker label="Wrong" value="09:30" error="We are closed then"></bb-time-picker>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-time-picker label="Size sm" size="sm" value="09:30"></bb-time-picker
      ><bb-time-picker label="Size md" size="md" value="09:30"></bb-time-picker
      ><bb-time-picker label="Size lg" size="lg" value="09:30"></bb-time-picker>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}><bb-time-picker label="Start" value="09:30"></bb-time-picker></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-time-picker label="Start" value="09:30"></bb-time-picker></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Start', value: '09:30', min: '', max: '', step: 5, hours: 0, disabled: false },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'text' },
    min: { control: 'text' },
    max: { control: 'text' },
    step: { control: 'number' },
    hours: { control: 'inline-radio', options: [0, 12, 24] },
    disabled: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-time-picker
      label=${args['label'] as string}
      .value=${args['value'] as string}
      min=${args['min'] as string}
      max=${args['max'] as string}
      step=${args['step'] as number}
      hours=${args['hours'] as number}
      ?disabled=${args['disabled'] as boolean}
    ></bb-time-picker>`,
};
