import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Sticker',
  component: 'bb-sticker',
  parameters: { layout: 'padded' },
};

export const Default = { render: () => html`<bb-sticker data-testid="new">New</bb-sticker>` };

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-sticker shape="burst"></bb-sticker><bb-sticker shape="flower"></bb-sticker
      ><bb-sticker shape="seal"></bb-sticker><bb-sticker shape="star"></bb-sticker
      ><bb-sticker shape="sparkle"></bb-sticker><bb-sticker shape="heart"></bb-sticker
      ><bb-sticker shape="bolt"></bb-sticker><bb-sticker shape="cloud"></bb-sticker
      ><bb-sticker shape="circle"></bb-sticker>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-sticker data-accent="mint" shape="flower">Hi</bb-sticker
      ><bb-sticker data-accent="peach" shape="flower">Hi</bb-sticker
      ><bb-sticker data-accent="sky" shape="flower">Hi</bb-sticker>
    </div>`,
};

export const States = {
  render: () => html`<div style=${row}><bb-sticker spin shape="seal">Fresh</bb-sticker></div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-sticker size="sm">New</bb-sticker><bb-sticker size="md">New</bb-sticker
      ><bb-sticker size="lg">New</bb-sticker>
    </div>`,
};

export const Motion = {
  render: () => html`<div style=${row}><bb-sticker spin>Sale</bb-sticker></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-sticker shape="flower">New</bb-sticker></div>`)}
    </div>`,
};

export const Playground = {
  args: { shape: 'burst', size: 'md', spin: false },
  argTypes: {
    shape: {
      control: 'select',
      options: ['burst', 'flower', 'seal', 'star', 'sparkle', 'heart', 'bolt', 'cloud', 'circle'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    spin: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-sticker
      shape=${args['shape'] as string}
      size=${args['size'] as string}
      ?spin=${args['spin'] as boolean}
      >New</bb-sticker
    >`,
};
