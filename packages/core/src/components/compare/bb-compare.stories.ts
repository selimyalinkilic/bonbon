import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Compare',
  component: 'bb-compare',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-compare
      data-testid="it"
      label="Room before and after"
      before-label="Before"
      after-label="After"
      ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
      <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div
    ></bb-compare>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-compare label="Room before and after" before-label="Before" after-label="After"
        ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
        <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div></bb-compare
      ><bb-compare
        label="Room before and after"
        before-label="Before"
        after-label="After"
        value="20"
        ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
        <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div
      ></bb-compare>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-compare
        data-accent="mint"
        label="Room before and after"
        before-label="Before"
        after-label="After"
        ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
        <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div></bb-compare
      ><bb-compare
        data-accent="peach"
        label="Room before and after"
        before-label="Before"
        after-label="After"
        ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
        <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div></bb-compare
      ><bb-compare
        data-accent="sky"
        label="Room before and after"
        before-label="Before"
        after-label="After"
        ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
        <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div
      ></bb-compare>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-compare label="Room before and after" before-label="Before" after-label="After" value="0"
        ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
        <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div></bb-compare
      ><bb-compare
        label="Room before and after"
        before-label="Before"
        after-label="After"
        value="100"
        ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
        <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div
      ></bb-compare>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-compare label="Room before and after" before-label="Before" after-label="After"
        ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
        <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div
      ></bb-compare>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-compare label="Room before and after" before-label="Before" after-label="After"
        ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
        <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div
      ></bb-compare>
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
            <bb-compare label="Room before and after" before-label="Before" after-label="After"
              ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
              <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div
            ></bb-compare>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { value: 50 },
  argTypes: { value: { control: { type: 'range', min: 0, max: 100 } } },
  render: (args: Record<string, unknown>) =>
    html`<bb-compare
      value=${args['value'] as string}
      label="Room before and after"
      before-label="Before"
      after-label="After"
      ><div slot="before" style="block-size:12rem;background:var(--bb-butter)"></div>
      <div slot="after" style="block-size:12rem;background:var(--bb-sky)"></div
    ></bb-compare>`,
};
