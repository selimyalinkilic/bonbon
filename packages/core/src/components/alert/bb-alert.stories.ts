import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Alert',
  component: 'bb-alert',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-alert data-testid="news" heading="New version">Reload the page to get it.</bb-alert>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-alert heading="New version">Reload the page to get it.</bb-alert
      ><bb-alert variant="success">Your order is on its way.</bb-alert
      ><bb-alert variant="warning" heading="Almost full">You used 9 of 10 GB.</bb-alert
      ><bb-alert variant="error" heading="Payment failed"
        >Your card was declined.<button slot="action">Try again</button></bb-alert
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-alert closable data-accent="mint">The accent colors the close button on hover.</bb-alert>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-alert>Stays</bb-alert><bb-alert closable>Can be closed</bb-alert>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-alert style="max-inline-size:20rem" heading="Narrow" closable
        >The text wraps, and actions move below it.</bb-alert
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-alert closable heading="Close me">What follows moves up.</bb-alert>
      <p>The next paragraph.</p>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(18rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-alert closable heading="New version">Reload the page.</bb-alert><br /><bb-alert variant="error">Payment failed.</bb-alert></div>`)}
    </div>`,
};

export const Playground = {
  args: {
    variant: 'info',
    heading: 'New version',
    text: 'Reload the page to get it.',
    closable: true,
    live: false,
  },
  argTypes: {
    variant: { control: 'select', options: ['info', 'success', 'warning', 'error'] },
    heading: { control: 'text' },
    text: { control: 'text' },
    closable: { control: 'boolean' },
    live: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-alert
      variant=${args['variant'] as string}
      heading=${args['heading'] as string}
      ?closable=${args['closable'] as boolean}
      ?live=${args['live'] as boolean}
      >${args['text'] as string}</bb-alert
    >`,
};
