import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Divider',
  component: 'bb-divider',
  parameters: { layout: 'padded' },
};

export const Default = { render: () => html`<bb-divider data-testid="line"></bb-divider>` };

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-divider></bb-divider><bb-divider variant="dashed"></bb-divider
      ><bb-divider label="or"></bb-divider
      ><bb-divider label="Yesterday" variant="dashed"></bb-divider>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-divider data-accent="mint" label="The line keeps the color of borders"></bb-divider>
    </div>`,
};

export const States = {
  render: () => html`<div style=${row}><bb-divider label="or"></bb-divider></div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <div>
        Docs<bb-divider orientation="vertical"></bb-divider>Examples<bb-divider
          orientation="vertical"
          variant="dashed"
        ></bb-divider
        >Help
      </div>
    </div>`,
};

export const Motion = {
  render: () => html`<div style=${row}><bb-divider label="Does not move"></bb-divider></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)">Above<bb-divider label="or"></bb-divider>Below</div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'or', orientation: 'horizontal', variant: 'solid' },
  argTypes: {
    label: { control: 'text' },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    variant: { control: 'inline-radio', options: ['solid', 'dashed'] },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-divider
      label=${args['label'] as string}
      orientation=${args['orientation'] as string}
      variant=${args['variant'] as string}
    ></bb-divider>`,
};
