import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Badge',
  component: 'bb-badge',
  parameters: { layout: 'fullscreen' },
};

export const Default = {
  render: () => html`<bb-badge data-testid="status">New</bb-badge>`,
};

export const Variants = {
  render: () => html`
    <div style=${row}>
      <bb-badge>Featured</bb-badge>
      <bb-badge variant="neutral">Draft</bb-badge>
      <bb-badge variant="info">Info: new version available</bb-badge>
      <bb-badge variant="success">Success: payment received</bb-badge>
      <bb-badge variant="warning">Warning: stock is low</bb-badge>
      <bb-badge variant="error">Error: payment failed</bb-badge>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-badge accent="lilac">Lilac</bb-badge>
      <bb-badge accent="mint">Mint</bb-badge>
      <bb-badge accent="peach">Peach</bb-badge>
      <bb-badge accent="sky">Sky</bb-badge>
      <bb-badge accent="butter">Butter</bb-badge>
      <bb-badge accent="pink">Pink</bb-badge>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-badge dot variant="success">Online</bb-badge>
      <bb-badge pulse variant="error">Live now</bb-badge>
      <bb-badge live data-testid="live">3 new messages</bb-badge>
    </div>
  `,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-badge size="sm">Small</bb-badge>
      <bb-badge size="md">Medium</bb-badge>
    </div>
  `,
};

export const Motion = {
  render: () => html`
    <div style=${row}>
      ${['mechanical', 'soft', 'calm'].map(
        (m) => html`<bb-badge pulse data-motion=${m} variant="info">${m}</bb-badge>`,
      )}
    </div>
  `,
};

export const DarkMode = {
  render: () => html`
    <div style=${row}>
      ${['light', 'dark'].map(
        (t) =>
          html`<div
            data-theme=${t}
            style="display:flex;gap:var(--bb-space-3);padding:var(--bb-space-4);background:var(--bb-bg)"
          >
            <bb-badge>Featured</bb-badge>
            <bb-badge variant="neutral">Draft</bb-badge>
            <bb-badge variant="success" dot>Success</bb-badge>
            <bb-badge variant="error">Error</bb-badge>
          </div>`,
      )}
    </div>
  `,
};

export const Playground = {
  args: { variant: 'accent', size: 'md', dot: false, pulse: false, label: 'New' },
  argTypes: {
    variant: {
      control: 'select',
      options: ['accent', 'neutral', 'info', 'success', 'warning', 'error'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    dot: { control: 'boolean' },
    pulse: { control: 'boolean' },
    label: { control: 'text' },
  },
  render: (args: { variant: string; size: string; dot: boolean; pulse: boolean; label: string }) =>
    html`<bb-badge variant=${args.variant} size=${args.size} ?dot=${args.dot} ?pulse=${args.pulse}
      >${args.label}</bb-badge
    >`,
};
