import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Breadcrumbs',
  component: 'bb-breadcrumbs',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-breadcrumbs label="Example 1" data-testid="way"
      ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
      ><a href="#beans">Beans</a></bb-breadcrumbs
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-breadcrumbs label="Example 2" separator="chevron"
        ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
        ><a href="#beans">Beans</a></bb-breadcrumbs
      ><bb-breadcrumbs label="Example 3" separator="slash"
        ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
        ><a href="#beans">Beans</a></bb-breadcrumbs
      ><bb-breadcrumbs label="Example 4" separator="dot"
        ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
        ><a href="#beans">Beans</a></bb-breadcrumbs
      ><bb-breadcrumbs label="Example 5" max="2"
        ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
        ><a href="#beans">Beans</a></bb-breadcrumbs
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-breadcrumbs label="Example 6" data-accent="mint"
        ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
        ><a href="#beans">Beans</a></bb-breadcrumbs
      ><bb-breadcrumbs label="Example 7" data-accent="peach"
        ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
        ><a href="#beans">Beans</a></bb-breadcrumbs
      ><bb-breadcrumbs label="Example 8" data-accent="sky"
        ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
        ><a href="#beans">Beans</a></bb-breadcrumbs
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-breadcrumbs label="Example 9" max="3"
        ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
        ><a href="#beans">Beans</a></bb-breadcrumbs
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-breadcrumbs label="Example 10" style="font-size:0.8rem"
        ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
        ><a href="#beans">Beans</a></bb-breadcrumbs
      ><bb-breadcrumbs label="Example 11" style="max-inline-size:12rem"
        ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
        ><a href="#beans">Beans</a></bb-breadcrumbs
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-breadcrumbs label="Example 12"
        ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
        ><a href="#beans">Beans</a></bb-breadcrumbs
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
            <bb-breadcrumbs label=${theme} max="3"
              ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
              ><a href="#beans">Beans</a></bb-breadcrumbs
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { separator: 'chevron', max: 0 },
  argTypes: {
    separator: { control: 'inline-radio', options: ['chevron', 'slash', 'dot'] },
    max: { control: 'number' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-breadcrumbs separator=${args['separator'] as string} max=${args['max'] as number}
      ><a href="#home">Home</a><a href="#shop">Shop</a><a href="#coffee">Coffee</a
      ><a href="#beans">Beans</a></bb-breadcrumbs
    >`,
};
