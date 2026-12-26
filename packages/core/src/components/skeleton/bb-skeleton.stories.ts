import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Skeleton',
  component: 'bb-skeleton',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`<bb-skeleton data-testid="bones" lines="3"></bb-skeleton>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-skeleton></bb-skeleton><bb-skeleton lines="3"></bb-skeleton
      ><bb-skeleton shape="circle"></bb-skeleton><bb-skeleton shape="block"></bb-skeleton>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-skeleton data-accent="mint" lines="2"></bb-skeleton
      ><bb-skeleton data-accent="peach" lines="2"></bb-skeleton
      ><bb-skeleton data-accent="sky" lines="2"></bb-skeleton>
    </div>`,
};

export const States = {
  render: () => html`<div style=${row}><bb-skeleton lines="2"></bb-skeleton></div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-skeleton shape="circle" style="inline-size:32px"></bb-skeleton
      ><bb-skeleton shape="block" style="block-size:4rem;inline-size:12rem"></bb-skeleton
      ><bb-skeleton style="font-size:2rem;inline-size:50%"></bb-skeleton>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-skeleton shape="block" data-motion="mechanical"></bb-skeleton
      ><bb-skeleton shape="block" data-motion="calm"></bb-skeleton>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-skeleton shape="circle"></bb-skeleton><bb-skeleton lines="3"></bb-skeleton></div>`)}
    </div>`,
};

export const Playground = {
  args: { shape: 'text', lines: 3 },
  argTypes: {
    shape: { control: 'inline-radio', options: ['text', 'circle', 'block'] },
    lines: { control: 'number' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-skeleton
      shape=${args['shape'] as string}
      lines=${args['lines'] as number}
    ></bb-skeleton>`,
};
