import { html } from 'lit';

import './index.js';
import '../card/index.js';
import '../kbd/index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:center;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Context menu',
  component: 'bb-context-menu',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-context-menu data-testid="it" label="File"
      ><bb-card slot="area" tabindex="0"><p>Right-click here</p></bb-card
      ><bb-menu-item value="open">Open</bb-menu-item
      ><bb-menu-item value="rename">Rename<bb-kbd slot="end" keys="F2"></bb-kbd></bb-menu-item>
      <hr />
      <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item></bb-context-menu
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-context-menu label="File"
        ><bb-card slot="area" tabindex="0"><p>Files</p></bb-card
        ><bb-menu-item value="open">Open</bb-menu-item
        ><bb-menu-item value="rename">Rename<bb-kbd slot="end" keys="F2"></bb-kbd></bb-menu-item>
        <hr />
        <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item></bb-context-menu
      ><bb-context-menu label="View"
        ><bb-card slot="area" tabindex="0"><p>View</p></bb-card
        ><bb-menu-item type="checkbox" checked>Show the grid</bb-menu-item
        ><bb-menu-item type="checkbox">Snap</bb-menu-item></bb-context-menu
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-context-menu data-accent="mint" label="File"
        ><bb-card slot="area" tabindex="0"><p>Mint</p></bb-card
        ><bb-menu-item value="open">Open</bb-menu-item
        ><bb-menu-item value="rename">Rename<bb-kbd slot="end" keys="F2"></bb-kbd></bb-menu-item>
        <hr />
        <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item></bb-context-menu
      ><bb-context-menu data-accent="peach" label="File"
        ><bb-card slot="area" tabindex="0"><p>Peach</p></bb-card
        ><bb-menu-item value="open">Open</bb-menu-item
        ><bb-menu-item value="rename">Rename<bb-kbd slot="end" keys="F2"></bb-kbd></bb-menu-item>
        <hr />
        <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item></bb-context-menu
      ><bb-context-menu data-accent="sky" label="File"
        ><bb-card slot="area" tabindex="0"><p>Sky</p></bb-card
        ><bb-menu-item value="open">Open</bb-menu-item
        ><bb-menu-item value="rename">Rename<bb-kbd slot="end" keys="F2"></bb-kbd></bb-menu-item>
        <hr />
        <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item></bb-context-menu
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-context-menu label="File"
        ><bb-card slot="area" tabindex="0"><p>One entry is off</p></bb-card
        ><bb-menu-item>Open</bb-menu-item
        ><bb-menu-item disabled>Restore</bb-menu-item></bb-context-menu
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-context-menu label="File"
        ><bb-card slot="area" tabindex="0"><p>A small area</p></bb-card
        ><bb-menu-item value="open">Open</bb-menu-item
        ><bb-menu-item value="rename">Rename<bb-kbd slot="end" keys="F2"></bb-kbd></bb-menu-item>
        <hr />
        <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item></bb-context-menu
      ><bb-context-menu label="File"
        ><bb-card slot="area" tabindex="0"
          ><p>A large area that takes as much room as its content needs</p></bb-card
        ><bb-menu-item value="open">Open</bb-menu-item
        ><bb-menu-item value="rename">Rename<bb-kbd slot="end" keys="F2"></bb-kbd></bb-menu-item>
        <hr />
        <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item></bb-context-menu
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-context-menu label="File"
        ><bb-card slot="area" tabindex="0"><p>Right-click here</p></bb-card
        ><bb-menu-item value="open">Open</bb-menu-item
        ><bb-menu-item value="rename">Rename<bb-kbd slot="end" keys="F2"></bb-kbd></bb-menu-item>
        <hr />
        <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item></bb-context-menu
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
            <bb-context-menu label="File"
              ><bb-card slot="area" tabindex="0"><p>Right-click here</p></bb-card
              ><bb-menu-item value="open">Open</bb-menu-item
              ><bb-menu-item value="rename"
                >Rename<bb-kbd slot="end" keys="F2"></bb-kbd
              ></bb-menu-item>
              <hr />
              <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item></bb-context-menu
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { label: 'File' },
  argTypes: { label: { control: 'text' } },
  render: (args: Record<string, unknown>) =>
    html`<bb-context-menu label=${args['label'] as string}
      ><bb-card slot="area" tabindex="0"><p>Right-click here</p></bb-card
      ><bb-menu-item value="open">Open</bb-menu-item
      ><bb-menu-item value="rename">Rename<bb-kbd slot="end" keys="F2"></bb-kbd></bb-menu-item>
      <hr />
      <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item></bb-context-menu
    >`,
};
