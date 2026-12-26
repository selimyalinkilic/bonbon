import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Copy button',
  component: 'bb-copy-button',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`<bb-copy-button data-testid="it" value="npm i bonbon-ui"></bb-copy-button>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-copy-button value="npm i bonbon-ui"></bb-copy-button
      ><bb-copy-button value="npm i bonbon-ui" variant="ghost"></bb-copy-button
      ><bb-copy-button value="npm i bonbon-ui" icon-only></bb-copy-button>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-copy-button data-accent="mint" value="npm i bonbon-ui"></bb-copy-button
      ><bb-copy-button data-accent="peach" value="npm i bonbon-ui"></bb-copy-button
      ><bb-copy-button data-accent="sky" value="npm i bonbon-ui"></bb-copy-button>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-copy-button value="npm i bonbon-ui" disabled></bb-copy-button>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-copy-button size="sm" value="npm i bonbon-ui"></bb-copy-button
      ><bb-copy-button size="md" value="npm i bonbon-ui"></bb-copy-button
      ><bb-copy-button size="lg" value="npm i bonbon-ui"></bb-copy-button>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}><bb-copy-button value="npm i bonbon-ui"></bb-copy-button></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-copy-button value="npm i bonbon-ui"></bb-copy-button></div>`)}
    </div>`,
};

export const Playground = {
  args: { variant: 'solid', size: 'md', iconOnly: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['solid', 'ghost'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    iconOnly: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-copy-button
      value="npm i bonbon-ui"
      variant=${args['variant'] as string}
      size=${args['size'] as string}
      ?icon-only=${args['iconOnly'] as boolean}
    ></bb-copy-button>`,
};
