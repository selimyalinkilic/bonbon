import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Rating',
  component: 'bb-rating',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`<bb-rating data-testid="stars" label="How was it?" value="3"></bb-rating>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-rating label="Give one" value="4"></bb-rating
      ><bb-rating label="Average" readonly value="3.5"></bb-rating>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-rating data-accent="mint" label="Rating" value="4"></bb-rating
      ><bb-rating data-accent="peach" label="Rating" value="4"></bb-rating
      ><bb-rating data-accent="sky" label="Rating" value="4"></bb-rating>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-rating label="Off" disabled value="2"></bb-rating><bb-rating label="None yet"></bb-rating>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-rating size="sm" label="Rating" value="3"></bb-rating
      ><bb-rating size="md" label="Rating" value="3"></bb-rating
      ><bb-rating size="lg" label="Rating" value="3"></bb-rating>
    </div>`,
};

export const Motion = {
  render: () => html`<div style=${row}><bb-rating label="Rating" value="1"></bb-rating></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-rating label="Rating" value="4"></bb-rating></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Your rating', value: 3, max: 5, readonly: false, size: 'md' },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'number' },
    max: { control: 'number' },
    readonly: { control: 'boolean' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-rating
      label=${args['label'] as string}
      .value=${args['value'] as number}
      max=${args['max'] as number}
      ?readonly=${args['readonly'] as boolean}
      size=${args['size'] as string}
    ></bb-rating>`,
};
