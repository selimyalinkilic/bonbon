import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/QR code',
  component: 'bb-qr-code',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`<bb-qr-code data-testid="code" value="https://example.com"></bb-qr-code>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-qr-code value="https://example.com" look="round"></bb-qr-code
      ><bb-qr-code value="https://example.com" framed></bb-qr-code>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-qr-code
        value="https://example.com"
        framed
        style="--bb-qr-code-background:var(--bb-mint)"
      ></bb-qr-code
      ><bb-qr-code
        value="https://example.com"
        framed
        style="--bb-qr-code-background:var(--bb-butter)"
      ></bb-qr-code>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-qr-code value="https://example.com"></bb-qr-code
      ><bb-qr-code framed .value=${'a'.repeat(3000)} label="Too long"></bb-qr-code>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-qr-code value="https://example.com" style="--bb-qr-code-size:6rem"></bb-qr-code
      ><bb-qr-code value="https://example.com" style="--bb-qr-code-size:18rem"></bb-qr-code>
    </div>`,
};

export const Motion = {
  render: () => html`<div style=${row}><bb-qr-code value="https://example.com"></bb-qr-code></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-qr-code value="https://example.com"></bb-qr-code></div>`)}
    </div>`,
};

export const Playground = {
  args: { value: 'https://example.com', look: 'square', level: 'medium', framed: true },
  argTypes: {
    value: { control: 'text' },
    look: { control: 'inline-radio', options: ['square', 'round'] },
    level: { control: 'inline-radio', options: ['low', 'medium', 'quartile', 'high'] },
    framed: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-qr-code
      value=${args['value'] as string}
      look=${args['look'] as string}
      level=${args['level'] as string}
      ?framed=${args['framed'] as boolean}
    ></bb-qr-code>`,
};
