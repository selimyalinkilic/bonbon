import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Stepper',
  component: 'bb-stepper',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-stepper data-testid="order" step="2"
      ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
      ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-stepper step="3" navigable="done"
        ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
        ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
      ><bb-stepper step="2" orientation="vertical"
        ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
        ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-stepper data-accent="mint" step="2"
        ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
        ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
      ><bb-stepper data-accent="peach" step="2"
        ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
        ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
      ><bb-stepper data-accent="sky" step="2"
        ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
        ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-stepper step="3"
        ><bb-step>Cart</bb-step><bb-step invalid description="The code is missing">Address</bb-step
        ><bb-step>Payment</bb-step></bb-stepper
      ><bb-stepper step="5"
        ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
        ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-stepper step="2" style="--bb-step-size:28px"
        ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
        ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
      ><bb-stepper step="2" style="--bb-step-size:56px"
        ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
        ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-stepper step="2" navigable="all"
        ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
        ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
      >
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-stepper step="2"
              ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
              ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { step: 2, orientation: 'horizontal', navigable: 'done' },
  argTypes: {
    step: { control: 'number' },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    navigable: { control: 'inline-radio', options: ['none', 'done', 'all'] },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-stepper
      step=${args['step'] as number}
      orientation=${args['orientation'] as string}
      navigable=${args['navigable'] as string}
      ><bb-step>Cart</bb-step><bb-step description="Where to">Address</bb-step
      ><bb-step>Payment</bb-step><bb-step>Done</bb-step></bb-stepper
    >`,
};
