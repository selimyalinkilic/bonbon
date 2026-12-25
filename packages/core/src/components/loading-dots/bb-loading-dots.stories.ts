import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Loading Dots',
  component: 'bb-loading-dots',
};

export const Default = {
  render: () => html`<bb-loading-dots data-testid="loading"></bb-loading-dots>`,
};

export const Sizes = {
  render: () => html`
    <div style=${row}>
      <bb-loading-dots size="sm"></bb-loading-dots>
      <bb-loading-dots size="md"></bb-loading-dots>
      <bb-loading-dots size="lg"></bb-loading-dots>
    </div>
  `,
};

export const Accents = {
  render: () => html`
    <div style=${row}>
      <bb-loading-dots data-accent="mint"></bb-loading-dots>
      <bb-loading-dots data-accent="peach"></bb-loading-dots>
      <bb-loading-dots data-accent="sky"></bb-loading-dots>
      <bb-loading-dots data-accent="butter"></bb-loading-dots>
      <bb-loading-dots data-accent="pink"></bb-loading-dots>
    </div>
  `,
};

export const States = {
  render: () => html`
    <div style=${row}>
      <bb-loading-dots></bb-loading-dots>
      <bb-loading-dots label="Fetching records"></bb-loading-dots>
      <bb-loading-dots lang="en"></bb-loading-dots>
    </div>
  `,
};

export const Motion = {
  render: () => html`
    <div style=${row}>
      <bb-loading-dots data-motion="mechanical"></bb-loading-dots>
      <bb-loading-dots data-motion="soft"></bb-loading-dots>
      <bb-loading-dots data-motion="calm"></bb-loading-dots>
      <bb-loading-dots data-motion="reduced"></bb-loading-dots>
    </div>
  `,
};

const panel = (theme: 'light' | 'dark') => html`
  <div
    data-theme=${theme}
    style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
  >
    <bb-loading-dots
      label=${theme === 'light' ? 'Loading in the light theme' : 'Loading in the dark theme'}
    ></bb-loading-dots>
  </div>
`;

/** Light and dark side by side, so both themes are compared at a glance. */
export const DarkMode = {
  render: () => html`
    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(12rem, 1fr))">
      ${panel('light')} ${panel('dark')}
    </div>
  `,
};

export const Playground = {
  args: { size: 'md', label: '' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    label: { control: 'text' },
  },
  render: (args: Record<string, unknown>) => html`
    <bb-loading-dots
      size=${args['size'] as string}
      label=${(args['label'] as string) || ''}
    ></bb-loading-dots>
  `,
};
