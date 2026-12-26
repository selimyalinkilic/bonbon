import { html } from 'lit';

import './index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Sortable',
  component: 'bb-sortable',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-sortable data-testid="tasks" label="Tasks"
      ><div>Water the plants</div>
      <div>Buy milk</div>
      <div>Call home</div>
      <div>Write a letter</div></bb-sortable
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-sortable label="Tasks"
        ><div>Water the plants</div>
        <div>Buy milk</div>
        <div>Call home</div>
        <div>Write a letter</div></bb-sortable
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-sortable label="mint" data-accent="mint"
        ><div>Water the plants</div>
        <div>Buy milk</div>
        <div>Call home</div>
        <div>Write a letter</div></bb-sortable
      ><bb-sortable label="peach" data-accent="peach"
        ><div>Water the plants</div>
        <div>Buy milk</div>
        <div>Call home</div>
        <div>Write a letter</div></bb-sortable
      ><bb-sortable label="sky" data-accent="sky"
        ><div>Water the plants</div>
        <div>Buy milk</div>
        <div>Call home</div>
        <div>Write a letter</div></bb-sortable
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-sortable label="Fixed" disabled
        ><div>Water the plants</div>
        <div>Buy milk</div>
        <div>Call home</div>
        <div>Write a letter</div></bb-sortable
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-sortable label="Mixed"
        ><div>One line</div>
        <div>Two<br />lines</div>
        <div>Three<br />lines<br />here</div></bb-sortable
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-sortable label="Tasks"
        ><div>Water the plants</div>
        <div>Buy milk</div>
        <div>Call home</div>
        <div>Write a letter</div></bb-sortable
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
            <bb-sortable label=${theme}
              ><div>Water the plants</div>
              <div>Buy milk</div>
              <div>Call home</div>
              <div>Write a letter</div></bb-sortable
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { disabled: false },
  argTypes: { disabled: { control: 'boolean' } },
  render: (args: Record<string, unknown>) =>
    html`<bb-sortable label="Tasks" ?disabled=${args['disabled'] as boolean}
      ><div>Water the plants</div>
      <div>Buy milk</div>
      <div>Call home</div>
      <div>Write a letter</div></bb-sortable
    >`,
};
