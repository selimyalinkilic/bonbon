import { html } from 'lit';

import './index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Command',
  component: 'bb-command',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-command data-testid="commands"
        ><button
          value="new"
          data-group="File"
          data-shortcut="Mod+N"
          data-keywords="create document"
        >
          New file</button
        ><button value="open" data-group="File">Open file</button
        ><button value="theme" data-group="View" data-keywords="night dark">Change the theme</button
        ><button value="off" data-group="View" disabled>Full screen</button
        ><a href="#help" data-group="Help">Help pages</a></bb-command
      >
      <p>Press Ctrl+K, or Command+K on a Mac.</p>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-command hotkey="j"
        ><button
          value="new"
          data-group="File"
          data-shortcut="Mod+N"
          data-keywords="create document"
        >
          New file</button
        ><button value="open" data-group="File">Open file</button
        ><button value="theme" data-group="View" data-keywords="night dark">Change the theme</button
        ><button value="off" data-group="View" disabled>Full screen</button
        ><a href="#help" data-group="Help">Help pages</a></bb-command
      >
      <p>Opens with Ctrl+J.</p>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}><p>The marked command has the accent color of the page.</p></div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-command hotkey="i"></bb-command>
      <p>Ctrl+I opens one without commands.</p>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-command hotkey="j" style="--bb-command-width:24rem"
        ><button
          value="new"
          data-group="File"
          data-shortcut="Mod+N"
          data-keywords="create document"
        >
          New file</button
        ><button value="open" data-group="File">Open file</button
        ><button value="theme" data-group="View" data-keywords="night dark">Change the theme</button
        ><button value="off" data-group="View" disabled>Full screen</button
        ><a href="#help" data-group="Help">Help pages</a></bb-command
      >
      <p>Ctrl+J opens a narrow one.</p>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-command
        ><button
          value="new"
          data-group="File"
          data-shortcut="Mod+N"
          data-keywords="create document"
        >
          New file</button
        ><button value="open" data-group="File">Open file</button
        ><button value="theme" data-group="View" data-keywords="night dark">Change the theme</button
        ><button value="off" data-group="View" disabled>Full screen</button
        ><a href="#help" data-group="Help">Help pages</a></bb-command
      >
      <p>It opens like a dialog.</p>
    </div>`,
};

export const DarkMode = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(20rem, 1fr))">
      ${['light', 'dark'].map((theme) => html`<div data-theme=${theme} style="padding:var(--bb-space-5);background:var(--bb-bg);color:var(--bb-ink)"><p>Open the palette of the default story.</p></div>`)}
    </div>`,
};

export const Playground = {
  args: { open: false, hotkey: 'k', label: 'Commands' },
  argTypes: {
    open: { control: 'boolean' },
    hotkey: { control: 'text' },
    label: { control: 'text' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-command
      ?open=${args['open'] as boolean}
      hotkey=${args['hotkey'] as string}
      label=${args['label'] as string}
      ><button value="new" data-group="File" data-shortcut="Mod+N" data-keywords="create document">
        New file</button
      ><button value="open" data-group="File">Open file</button
      ><button value="theme" data-group="View" data-keywords="night dark">Change the theme</button
      ><button value="off" data-group="View" disabled>Full screen</button
      ><a href="#help" data-group="Help">Help pages</a></bb-command
    >`,
};
