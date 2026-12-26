import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Calendar',
  component: 'bb-calendar',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () => html`<bb-calendar data-testid="day" value="2026-12-17"></bb-calendar>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-calendar value="2026-12-17"></bb-calendar
      ><bb-calendar range value="2026-12-09/2026-12-18"></bb-calendar
      ><bb-calendar plain value="2026-12-17"></bb-calendar>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-calendar data-accent="mint" range value="2026-12-09/2026-12-18"></bb-calendar
      ><bb-calendar data-accent="peach" range value="2026-12-09/2026-12-18"></bb-calendar
      ><bb-calendar data-accent="sky" range value="2026-12-09/2026-12-18"></bb-calendar>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-calendar value="2026-12-17" min="2026-12-10" max="2026-12-24"></bb-calendar
      ><bb-calendar
        value="2026-12-17"
        .isDisabled=${(day: string) => new Date(day).getUTCDay() % 6 === 0}
      ></bb-calendar>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-calendar value="2026-12-17" style="--bb-calendar-cell:34px"></bb-calendar
      ><bb-calendar value="2026-12-17" style="--bb-calendar-cell:52px"></bb-calendar>
    </div>`,
};

export const Motion = {
  render: () => html`<div style=${row}><bb-calendar value="2026-12-17"></bb-calendar></div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-calendar range value="2026-12-09/2026-12-18"></bb-calendar></div>`)}
    </div>`,
};

export const Playground = {
  args: { value: '2026-12-17', range: false, min: '', max: '' },
  argTypes: {
    value: { control: 'text' },
    range: { control: 'boolean' },
    min: { control: 'text' },
    max: { control: 'text' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-calendar
      value=${args['value'] as string}
      ?range=${args['range'] as boolean}
      min=${args['min'] as string}
      max=${args['max'] as string}
    ></bb-calendar>`,
};
