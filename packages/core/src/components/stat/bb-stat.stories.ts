import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Stat',
  component: 'bb-stat',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-stat data-testid="it" label="Orders" value="1,284" change="12%"
      >Compared with last week</bb-stat
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-stat label="Orders" value="1,284" change="12%">Compared with last week</bb-stat
      ><bb-stat label="Orders" value="1,284" change="12%" framed>Compared with last week</bb-stat
      ><bb-stat label="Orders" value="1,284" change="12%" trend="down" tone="good"
        >Fewer returns are good</bb-stat
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-stat data-accent="mint" label="Orders" value="1,284" change="12%"
        >Compared with last week</bb-stat
      ><bb-stat data-accent="peach" label="Orders" value="1,284" change="12%"
        >Compared with last week</bb-stat
      ><bb-stat data-accent="sky" label="Orders" value="1,284" change="12%"
        >Compared with last week</bb-stat
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-stat label="Orders" value="1,284" change="12%">Compared with last week</bb-stat
      ><bb-stat label="Orders" value="1,284" change="12%" trend="down"
        >Compared with last week</bb-stat
      ><bb-stat label="Orders" value="1,284" change="12%" trend="flat"
        >Compared with last week</bb-stat
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-stat size="sm" label="Orders" value="1,284" change="12%">Compared with last week</bb-stat
      ><bb-stat size="md" label="Orders" value="1,284" change="12%">Compared with last week</bb-stat
      ><bb-stat size="lg" label="Orders" value="1,284" change="12%"
        >Compared with last week</bb-stat
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-stat label="Orders" value="1,284" change="12%">Compared with last week</bb-stat>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div
      style="display:grid;grid-template-columns:repeat(auto-fit, minmax(min(100%, 20rem), 1fr))"
    >
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-stat label="Orders" value="1,284" change="12%">Compared with last week</bb-stat>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { framed: true, trend: 'up' },
  argTypes: {
    framed: { control: 'boolean' },
    trend: { control: 'inline-radio', options: ['up', 'down', 'flat'] },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-stat
      trend=${args['trend'] as string}
      ?framed=${args['framed'] as boolean}
      label="Orders"
      value="1,284"
      change="12%"
      >Compared with last week</bb-stat
    >`,
};
