import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Masked input',
  component: 'bb-masked-input',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`<bb-masked-input data-testid="card" label="Card number"></bb-masked-input>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-masked-input label="Card number" value="4242424242424242"></bb-masked-input
      ><bb-masked-input format="expiry" label="Valid until" placeholder="MM / YY"></bb-masked-input
      ><bb-masked-input format="cvc" label="Security code"></bb-masked-input
      ><bb-masked-input format="iban" label="IBAN" value="GB82WEST12345698765432"></bb-masked-input
      ><bb-masked-input
        mask="AA-###-**"
        label="Your own mask"
        description="AA-###-**"
      ></bb-masked-input>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-masked-input
        data-accent="mint"
        label="Card number"
        value="378282246310005"
      ></bb-masked-input
      ><bb-masked-input
        data-accent="peach"
        label="Card number"
        value="378282246310005"
      ></bb-masked-input
      ><bb-masked-input
        data-accent="sky"
        label="Card number"
        value="378282246310005"
      ></bb-masked-input>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-masked-input label="Error" value="4242" error="This number is not valid"></bb-masked-input
      ><bb-masked-input label="Disabled" value="4242424242424242" disabled></bb-masked-input
      ><bb-masked-input label="Read only" value="4242424242424242" readonly></bb-masked-input>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-masked-input size="sm" label="sm" value="4242424242424242"></bb-masked-input
      ><bb-masked-input size="md" label="md" value="4242424242424242"></bb-masked-input
      ><bb-masked-input size="lg" label="lg" value="4242424242424242"></bb-masked-input>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-masked-input label="Type 4 or 37" description="The network pops in"></bb-masked-input>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-masked-input label="Card number" value="4242424242424242"></bb-masked-input></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Card number', format: 'card', mask: '' },
  argTypes: {
    label: { control: 'text' },
    format: { control: 'inline-radio', options: ['card', 'expiry', 'cvc', 'iban'] },
    mask: { control: 'text' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-masked-input
      label=${args['label'] as string}
      format=${args['format'] as string}
      mask=${args['mask'] as string}
    ></bb-masked-input>`,
};
