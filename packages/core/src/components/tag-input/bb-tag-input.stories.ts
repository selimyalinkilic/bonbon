import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);align-items:flex-start;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Tag input',
  component: 'bb-tag-input',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-tag-input data-testid="tags" label="Keywords" value="tea,coffee"></bb-tag-input>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-tag-input label="Empty" placeholder="Type and press Enter"></bb-tag-input
      ><bb-tag-input
        label="Many"
        value="tea,coffee,cocoa,lemonade,water,orange juice"
        clearable
      ></bb-tag-input
      ><bb-tag-input label="At most three" max="3" value="one,two,three"></bb-tag-input>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-tag-input data-accent="mint" label="Keywords" value="tea,coffee"></bb-tag-input
      ><bb-tag-input data-accent="peach" label="Keywords" value="tea,coffee"></bb-tag-input
      ><bb-tag-input data-accent="sky" label="Keywords" value="tea,coffee"></bb-tag-input>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-tag-input label="Error" value="tea" error="Two are needed"></bb-tag-input
      ><bb-tag-input label="Disabled" value="tea,coffee" disabled></bb-tag-input
      ><bb-tag-input label="Read only" value="tea,coffee" readonly></bb-tag-input>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-tag-input size="sm" label="sm" value="tea"></bb-tag-input
      ><bb-tag-input size="md" label="md" value="tea"></bb-tag-input
      ><bb-tag-input size="lg" label="lg" value="tea"></bb-tag-input>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-tag-input label="Add and remove" value="tea,coffee,cocoa"></bb-tag-input>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><bb-tag-input label="Keywords" value="tea,coffee"></bb-tag-input></div>`)}
    </div>`,
};

export const Playground = {
  args: { label: 'Keywords', value: 'tea,coffee', max: 0 },
  argTypes: { label: { control: 'text' }, value: { control: 'text' }, max: { control: 'number' } },
  render: (args: Record<string, unknown>) =>
    html`<bb-tag-input
      label=${args['label'] as string}
      value=${args['value'] as string}
      max=${args['max'] as number}
    ></bb-tag-input>`,
};
