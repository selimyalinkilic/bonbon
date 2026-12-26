import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Chip',
  component: 'bb-chip',
  parameters: { layout: 'padded' },
};

export const Default = { render: () => html`<bb-chip data-testid="coffee">Coffee</bb-chip>` };

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-chip>Coffee</bb-chip><bb-chip variant="neutral">Tea</bb-chip
      ><bb-chip removable>Cocoa</bb-chip><bb-chip variant="neutral" removable>Water</bb-chip>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-chip data-accent="mint" removable>Mint</bb-chip
      ><bb-chip data-accent="peach" removable>Peach</bb-chip
      ><bb-chip data-accent="sky" removable>Sky</bb-chip>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}><bb-chip>Fixed</bb-chip><bb-chip removable>Removable</bb-chip></div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-chip size="sm" removable>Small</bb-chip><bb-chip size="md" removable>Medium</bb-chip>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      ${['Espresso', 'Latte', 'Mocha', 'Flat white'].map((name) => html`<bb-chip removable @bb-remove=${(event: Event) => (event.currentTarget as HTMLElement).remove()}>${name}</bb-chip>`)}
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-chip removable>Coffee</bb-chip> <bb-chip variant="neutral" removable>Tea</bb-chip></div>`)}
    </div>`,
};

export const Playground = {
  args: { text: 'Coffee', variant: 'accent', size: 'md', removable: true },
  argTypes: {
    text: { control: 'text' },
    variant: { control: 'inline-radio', options: ['accent', 'neutral'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    removable: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-chip
      variant=${args['variant'] as string}
      size=${args['size'] as string}
      ?removable=${args['removable'] as boolean}
      >${args['text'] as string}</bb-chip
    >`,
};
