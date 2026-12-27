import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Signature',
  component: 'bb-signature',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`<bb-signature data-testid="sign" label="Your signature"></bb-signature>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}><bb-signature label="Drawing only" no-typing></bb-signature></div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-signature data-accent="mint" label="Signature"></bb-signature
      ><bb-signature data-accent="peach" label="Signature"></bb-signature>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-signature label="Off" disabled></bb-signature
      ><bb-signature label="Needed" required></bb-signature>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-signature label="Low" style="--bb-signature-size:6rem"></bb-signature>
    </div>`,
};

export const Motion = {
  render: () => html`<div style=${row}><bb-signature label="Your signature"></bb-signature></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-signature label="Your signature"></bb-signature></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Your signature', noTyping: false, required: false, disabled: false },
  argTypes: {
    label: { control: 'text' },
    noTyping: { control: 'boolean' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-signature
      label=${args['label'] as string}
      ?no-typing=${args['noTyping'] as boolean}
      ?required=${args['required'] as boolean}
      ?disabled=${args['disabled'] as boolean}
    ></bb-signature>`,
};
