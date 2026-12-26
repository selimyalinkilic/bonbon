import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Download button',
  component: 'bb-download-button',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`<bb-download-button data-testid="it" href="/report.pdf"></bb-download-button>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-download-button href="/report.pdf"></bb-download-button
      ><bb-download-button href="/report.pdf" variant="ghost"></bb-download-button
      ><bb-download-button href="/report.pdf" icon-only></bb-download-button>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-download-button data-accent="mint" href="/report.pdf"></bb-download-button
      ><bb-download-button data-accent="peach" href="/report.pdf"></bb-download-button
      ><bb-download-button data-accent="sky" href="/report.pdf"></bb-download-button>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-download-button href="/report.pdf" disabled></bb-download-button>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-download-button size="sm" href="/report.pdf"></bb-download-button
      ><bb-download-button size="md" href="/report.pdf"></bb-download-button
      ><bb-download-button size="lg" href="/report.pdf"></bb-download-button>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}><bb-download-button href="/report.pdf"></bb-download-button></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-download-button href="/report.pdf"></bb-download-button></div>`)}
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
    html`<bb-download-button
      href="/report.pdf"
      variant=${args['variant'] as string}
      size=${args['size'] as string}
      ?icon-only=${args['iconOnly'] as boolean}
    ></bb-download-button>`,
};
