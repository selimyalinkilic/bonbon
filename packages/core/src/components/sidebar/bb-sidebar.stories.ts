import { html } from 'lit';

import './index.js';
import '../badge/index.js';
import '../icon/index.js';

const row =
  'display:flex;flex-wrap:wrap;gap:var(--bb-space-5);block-size:26rem;margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/Sidebar',
  component: 'bb-sidebar',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-sidebar data-testid="it" collapsible label="Shop"
      ><bb-sidebar-group label="Shop"
        ><bb-sidebar-item href="#orders" current
          ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
            >3</bb-badge
          ></bb-sidebar-item
        ><bb-sidebar-item href="#customers"
          ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
        ></bb-sidebar-group
      ><bb-sidebar-group label="Account"
        ><bb-sidebar-item href="#settings"
          ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
        ><bb-sidebar-item disabled
          ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
        ></bb-sidebar-group
      ></bb-sidebar
    >`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-sidebar collapsible label="Shop"
        ><bb-sidebar-group label="Shop"
          ><bb-sidebar-item href="#orders" current
            ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
              >3</bb-badge
            ></bb-sidebar-item
          ><bb-sidebar-item href="#customers"
            ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
          ></bb-sidebar-group
        ><bb-sidebar-group label="Account"
          ><bb-sidebar-item href="#settings"
            ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
          ><bb-sidebar-item disabled
            ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
          ></bb-sidebar-group
        ></bb-sidebar
      ><bb-sidebar collapsible collapsed label="Shop, folded"
        ><bb-sidebar-group label="Shop"
          ><bb-sidebar-item href="#orders" current
            ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
              >3</bb-badge
            ></bb-sidebar-item
          ><bb-sidebar-item href="#customers"
            ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
          ></bb-sidebar-group
        ><bb-sidebar-group label="Account"
          ><bb-sidebar-item href="#settings"
            ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
          ><bb-sidebar-item disabled
            ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
          ></bb-sidebar-group
        ></bb-sidebar
      >
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-sidebar data-accent="mint" label="mint"
        ><bb-sidebar-group label="Shop"
          ><bb-sidebar-item href="#orders" current
            ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
              >3</bb-badge
            ></bb-sidebar-item
          ><bb-sidebar-item href="#customers"
            ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
          ></bb-sidebar-group
        ><bb-sidebar-group label="Account"
          ><bb-sidebar-item href="#settings"
            ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
          ><bb-sidebar-item disabled
            ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
          ></bb-sidebar-group
        ></bb-sidebar
      ><bb-sidebar data-accent="peach" label="peach"
        ><bb-sidebar-group label="Shop"
          ><bb-sidebar-item href="#orders" current
            ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
              >3</bb-badge
            ></bb-sidebar-item
          ><bb-sidebar-item href="#customers"
            ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
          ></bb-sidebar-group
        ><bb-sidebar-group label="Account"
          ><bb-sidebar-item href="#settings"
            ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
          ><bb-sidebar-item disabled
            ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
          ></bb-sidebar-group
        ></bb-sidebar
      ><bb-sidebar data-accent="sky" label="sky"
        ><bb-sidebar-group label="Shop"
          ><bb-sidebar-item href="#orders" current
            ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
              >3</bb-badge
            ></bb-sidebar-item
          ><bb-sidebar-item href="#customers"
            ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
          ></bb-sidebar-group
        ><bb-sidebar-group label="Account"
          ><bb-sidebar-item href="#settings"
            ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
          ><bb-sidebar-item disabled
            ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
          ></bb-sidebar-group
        ></bb-sidebar
      >
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-sidebar label="Shop"
        ><bb-sidebar-group label="Shop"
          ><bb-sidebar-item href="#orders" current
            ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
              >3</bb-badge
            ></bb-sidebar-item
          ><bb-sidebar-item href="#customers"
            ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
          ></bb-sidebar-group
        ><bb-sidebar-group label="Account"
          ><bb-sidebar-item href="#settings"
            ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
          ><bb-sidebar-item disabled
            ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
          ></bb-sidebar-group
        ></bb-sidebar
      >
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-sidebar style="--bb-sidebar-size:12rem" label="Narrow"
        ><bb-sidebar-group label="Shop"
          ><bb-sidebar-item href="#orders" current
            ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
              >3</bb-badge
            ></bb-sidebar-item
          ><bb-sidebar-item href="#customers"
            ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
          ></bb-sidebar-group
        ><bb-sidebar-group label="Account"
          ><bb-sidebar-item href="#settings"
            ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
          ><bb-sidebar-item disabled
            ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
          ></bb-sidebar-group
        ></bb-sidebar
      ><bb-sidebar label="Normal"
        ><bb-sidebar-group label="Shop"
          ><bb-sidebar-item href="#orders" current
            ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
              >3</bb-badge
            ></bb-sidebar-item
          ><bb-sidebar-item href="#customers"
            ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
          ></bb-sidebar-group
        ><bb-sidebar-group label="Account"
          ><bb-sidebar-item href="#settings"
            ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
          ><bb-sidebar-item disabled
            ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
          ></bb-sidebar-group
        ></bb-sidebar
      >
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-sidebar collapsible label="Shop"
        ><bb-sidebar-group label="Shop"
          ><bb-sidebar-item href="#orders" current
            ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
              >3</bb-badge
            ></bb-sidebar-item
          ><bb-sidebar-item href="#customers"
            ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
          ></bb-sidebar-group
        ><bb-sidebar-group label="Account"
          ><bb-sidebar-item href="#settings"
            ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
          ><bb-sidebar-item disabled
            ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
          ></bb-sidebar-group
        ></bb-sidebar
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
            <bb-sidebar label=${theme} collapsible
              ><bb-sidebar-group label="Shop"
                ><bb-sidebar-item href="#orders" current
                  ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
                    >3</bb-badge
                  ></bb-sidebar-item
                ><bb-sidebar-item href="#customers"
                  ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
                ></bb-sidebar-group
              ><bb-sidebar-group label="Account"
                ><bb-sidebar-item href="#settings"
                  ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
                ><bb-sidebar-item disabled
                  ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
                ></bb-sidebar-group
              ></bb-sidebar
            >
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { label: 'Shop', collapsible: true, collapsed: false },
  argTypes: {
    label: { control: 'text' },
    collapsible: { control: 'boolean' },
    collapsed: { control: 'boolean' },
  },
  render: (args: Record<string, unknown>) =>
    html`<bb-sidebar
      ?collapsible=${args['collapsible'] as boolean}
      ?collapsed=${args['collapsed'] as boolean}
      label=${args['label'] as string}
      ><bb-sidebar-group label="Shop"
        ><bb-sidebar-item href="#orders" current
          ><bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end"
            >3</bb-badge
          ></bb-sidebar-item
        ><bb-sidebar-item href="#customers"
          ><bb-icon slot="icon" name="user"></bb-icon>Customers</bb-sidebar-item
        ></bb-sidebar-group
      ><bb-sidebar-group label="Account"
        ><bb-sidebar-item href="#settings"
          ><bb-icon slot="icon" name="settings"></bb-icon>Settings</bb-sidebar-item
        ><bb-sidebar-item disabled
          ><bb-icon slot="icon" name="bell"></bb-icon>Reports</bb-sidebar-item
        ></bb-sidebar-group
      ></bb-sidebar
    >`,
};
