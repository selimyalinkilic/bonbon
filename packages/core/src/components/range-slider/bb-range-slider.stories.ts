import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Range slider',
  component: 'bb-range-slider',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-range-slider
      data-testid="it"
      label="Price"
      value="20/80"
      show-value
    ></bb-range-slider>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-range-slider label="Price" value="20/80" show-value></bb-range-slider
      ><bb-range-slider
        label="Price"
        value="20/80"
        show-value
        unit="kilometer"
        description="Counted from the shop."
      ></bb-range-slider>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-range-slider data-accent="mint" label="Price" value="20/80" show-value></bb-range-slider
      ><bb-range-slider data-accent="peach" label="Price" value="20/80" show-value></bb-range-slider
      ><bb-range-slider data-accent="sky" label="Price" value="20/80" show-value></bb-range-slider>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-range-slider label="Price" value="20/80" show-value></bb-range-slider
      ><bb-range-slider label="Price" value="20/80" show-value disabled></bb-range-slider>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-range-slider size="sm" label="Price" value="20/80" show-value></bb-range-slider
      ><bb-range-slider size="md" label="Price" value="20/80" show-value></bb-range-slider
      ><bb-range-slider size="lg" label="Price" value="20/80" show-value></bb-range-slider>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-range-slider label="Price" value="20/80" show-value></bb-range-slider>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div
      style="display:grid;grid-template-columns:repeat(auto-fit, minmax(min(100%, 20rem), 1fr))"
    >
      ${['light', 'dark'].map(
        (theme) =>
          html`<div
            data-theme=${theme}
            style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"
          >
            <bb-range-slider label="Price" value="20/80" show-value></bb-range-slider>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { disabled: false },
  argTypes: { disabled: { control: 'boolean' } },
  render: (args: Record<string, unknown>) =>
    html`<bb-range-slider
      ?disabled=${args['disabled'] as boolean}
      label="Price"
      value="20/80"
      show-value
    ></bb-range-slider>`,
};
