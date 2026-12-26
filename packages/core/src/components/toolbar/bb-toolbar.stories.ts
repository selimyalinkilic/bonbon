import { html } from 'lit';

import './index.js';
import '../button/index.js';
import '../divider/index.js';

const row = 'display:grid;gap:var(--bb-space-4);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Toolbar',
  component: 'bb-toolbar',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-toolbar label="Text" data-testid="text"
      ><bb-toggle-group label="Style" multiple value="bold"
        ><bb-button variant="ghost" value="bold">Bold</bb-button
        ><bb-button variant="ghost" value="italic">Italic</bb-button></bb-toggle-group
      ><bb-divider orientation="vertical"></bb-divider
      ><bb-toggle-group label="Side" value="left"
        ><bb-button variant="ghost" value="left">Left</bb-button
        ><bb-button variant="ghost" value="right">Right</bb-button></bb-toggle-group
      ><bb-button>Save</bb-button></bb-toolbar
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-toolbar label="Text"
        ><bb-toggle-group label="Style" multiple value="bold"
          ><bb-button variant="ghost" value="bold">Bold</bb-button
          ><bb-button variant="ghost" value="italic">Italic</bb-button></bb-toggle-group
        ><bb-divider orientation="vertical"></bb-divider
        ><bb-toggle-group label="Side" value="left"
          ><bb-button variant="ghost" value="left">Left</bb-button
          ><bb-button variant="ghost" value="right">Right</bb-button></bb-toggle-group
        ><bb-button>Save</bb-button></bb-toolbar
      ><bb-toolbar label="Text" plain
        ><bb-toggle-group label="Style" multiple value="bold"
          ><bb-button variant="ghost" value="bold">Bold</bb-button
          ><bb-button variant="ghost" value="italic">Italic</bb-button></bb-toggle-group
        ><bb-divider orientation="vertical"></bb-divider
        ><bb-toggle-group label="Side" value="left"
          ><bb-button variant="ghost" value="left">Left</bb-button
          ><bb-button variant="ghost" value="right">Right</bb-button></bb-toggle-group
        ><bb-button>Save</bb-button></bb-toolbar
      ><bb-toolbar label="Text" orientation="vertical"
        ><bb-toggle-group label="Style" multiple value="bold"
          ><bb-button variant="ghost" value="bold">Bold</bb-button
          ><bb-button variant="ghost" value="italic">Italic</bb-button></bb-toggle-group
        ><bb-divider orientation="vertical"></bb-divider
        ><bb-toggle-group label="Side" value="left"
          ><bb-button variant="ghost" value="left">Left</bb-button
          ><bb-button variant="ghost" value="right">Right</bb-button></bb-toggle-group
        ><bb-button>Save</bb-button></bb-toolbar
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <div data-accent="mint">
        <bb-toolbar label="Text"
          ><bb-toggle-group label="Style" multiple value="bold"
            ><bb-button variant="ghost" value="bold">Bold</bb-button
            ><bb-button variant="ghost" value="italic">Italic</bb-button></bb-toggle-group
          ><bb-divider orientation="vertical"></bb-divider
          ><bb-toggle-group label="Side" value="left"
            ><bb-button variant="ghost" value="left">Left</bb-button
            ><bb-button variant="ghost" value="right">Right</bb-button></bb-toggle-group
          ><bb-button>Save</bb-button></bb-toolbar
        >
      </div>
      <div data-accent="peach">
        <bb-toolbar label="Text"
          ><bb-toggle-group label="Style" multiple value="bold"
            ><bb-button variant="ghost" value="bold">Bold</bb-button
            ><bb-button variant="ghost" value="italic">Italic</bb-button></bb-toggle-group
          ><bb-divider orientation="vertical"></bb-divider
          ><bb-toggle-group label="Side" value="left"
            ><bb-button variant="ghost" value="left">Left</bb-button
            ><bb-button variant="ghost" value="right">Right</bb-button></bb-toggle-group
          ><bb-button>Save</bb-button></bb-toolbar
        >
      </div>
      <div data-accent="sky">
        <bb-toolbar label="Text"
          ><bb-toggle-group label="Style" multiple value="bold"
            ><bb-button variant="ghost" value="bold">Bold</bb-button
            ><bb-button variant="ghost" value="italic">Italic</bb-button></bb-toggle-group
          ><bb-divider orientation="vertical"></bb-divider
          ><bb-toggle-group label="Side" value="left"
            ><bb-button variant="ghost" value="left">Left</bb-button
            ><bb-button variant="ghost" value="right">Right</bb-button></bb-toggle-group
          ><bb-button>Save</bb-button></bb-toolbar
        >
      </div>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-toolbar label="Off"
        ><bb-button disabled>Cut</bb-button><bb-button>Copy</bb-button></bb-toolbar
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-toolbar label="Small"
        ><bb-button size="sm">Cut</bb-button><bb-button size="sm">Copy</bb-button></bb-toolbar
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-toolbar label="Text"
        ><bb-toggle-group label="Style" multiple value="bold"
          ><bb-button variant="ghost" value="bold">Bold</bb-button
          ><bb-button variant="ghost" value="italic">Italic</bb-button></bb-toggle-group
        ><bb-divider orientation="vertical"></bb-divider
        ><bb-toggle-group label="Side" value="left"
          ><bb-button variant="ghost" value="left">Left</bb-button
          ><bb-button variant="ghost" value="right">Right</bb-button></bb-toggle-group
        ><bb-button>Save</bb-button></bb-toolbar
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
            <bb-toolbar label="Text"
              ><bb-toggle-group label="Style" multiple value="bold"
                ><bb-button variant="ghost" value="bold">Bold</bb-button
                ><bb-button variant="ghost" value="italic">Italic</bb-button></bb-toggle-group
              ><bb-divider orientation="vertical"></bb-divider
              ><bb-toggle-group label="Side" value="left"
                ><bb-button variant="ghost" value="left">Left</bb-button
                ><bb-button variant="ghost" value="right">Right</bb-button></bb-toggle-group
              ><bb-button>Save</bb-button></bb-toolbar
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { orientation: 'horizontal', plain: false },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    plain: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-toolbar
      label="Text"
      orientation=${args['orientation'] as string}
      ?plain=${args['plain'] as boolean}
      ><bb-toggle-group label="Style" multiple value="bold"
        ><bb-button variant="ghost" value="bold">Bold</bb-button
        ><bb-button variant="ghost" value="italic">Italic</bb-button></bb-toggle-group
      ><bb-divider orientation="vertical"></bb-divider
      ><bb-toggle-group label="Side" value="left"
        ><bb-button variant="ghost" value="left">Left</bb-button
        ><bb-button variant="ghost" value="right">Right</bb-button></bb-toggle-group
      ><bb-button>Save</bb-button></bb-toolbar
    >`,
};
