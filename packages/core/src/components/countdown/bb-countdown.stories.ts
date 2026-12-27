import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Countdown',
  component: 'bb-countdown',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-countdown data-testid="time" label="Sale ends in" seconds="273906"></bb-countdown>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-countdown seconds="93600" units="hours minutes"></bb-countdown
      ><bb-countdown seconds="300" units="minutes seconds"></bb-countdown>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-countdown data-accent="mint" seconds="4000"></bb-countdown
      ><bb-countdown data-accent="peach" seconds="4000"></bb-countdown
      ><bb-countdown data-accent="sky" seconds="4000"></bb-countdown>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-countdown></bb-countdown
      ><bb-countdown until="2020-01-01T00:00:00Z"><strong>We are open!</strong></bb-countdown>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-countdown size="sm" seconds="4000"></bb-countdown
      ><bb-countdown size="md" seconds="4000"></bb-countdown
      ><bb-countdown size="lg" seconds="4000"></bb-countdown>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-countdown label="Sale ends in" seconds="273906"></bb-countdown>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-countdown label="Sale ends in" seconds="273906"></bb-countdown></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Time left', seconds: 4000, units: '', size: 'md' },
  argTypes: {
    label: { control: 'text' },
    seconds: { control: 'number' },
    units: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-countdown
      label=${args['label'] as string}
      seconds=${args['seconds'] as number}
      units=${args['units'] as string}
      size=${args['size'] as string}
    ></bb-countdown>`,
};
