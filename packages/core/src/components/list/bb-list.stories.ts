import { html } from 'lit';

import './index.js';
import '../badge/index.js';
import '../switch/index.js';

const row = 'display:grid;gap:var(--bb-space-5);margin-block-end:var(--bb-space-5)';

export default {
  title: 'Components/List',
  component: 'bb-list',
  parameters: { layout: 'padded' },
};

export const Default = {
  render: () =>
    html`<bb-list data-testid="it" label="Settings">
      <bb-list-item href="#profile" description="Name, picture and address" current
        >Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item
      >
      <bb-list-item interactive description="How we reach you">Notifications</bb-list-item>
      <bb-list-item description="Shown in the app only"
        >Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch
      ></bb-list-item>
    </bb-list>`,
};

export const Variants = {
  render: () =>
    html`<div style=${row}>
      <bb-list label="Settings">
        <bb-list-item href="#profile" description="Name, picture and address" current
          >Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item
        >
        <bb-list-item interactive description="How we reach you">Notifications</bb-list-item>
        <bb-list-item description="Shown in the app only"
          >Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch
        ></bb-list-item> </bb-list
      ><bb-list label="Settings" plain>
        <bb-list-item href="#profile" description="Name, picture and address" current
          >Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item
        >
        <bb-list-item interactive description="How we reach you">Notifications</bb-list-item>
        <bb-list-item description="Shown in the app only"
          >Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch
        ></bb-list-item>
      </bb-list>
    </div>`,
};

export const Accents = {
  render: () =>
    html`<div style=${row}>
      <bb-list data-accent="mint" label="Settings">
        <bb-list-item href="#profile" description="Name, picture and address" current
          >Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item
        >
        <bb-list-item interactive description="How we reach you">Notifications</bb-list-item>
        <bb-list-item description="Shown in the app only"
          >Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch
        ></bb-list-item> </bb-list
      ><bb-list data-accent="peach" label="Settings">
        <bb-list-item href="#profile" description="Name, picture and address" current
          >Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item
        >
        <bb-list-item interactive description="How we reach you">Notifications</bb-list-item>
        <bb-list-item description="Shown in the app only"
          >Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch
        ></bb-list-item> </bb-list
      ><bb-list data-accent="sky" label="Settings">
        <bb-list-item href="#profile" description="Name, picture and address" current
          >Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item
        >
        <bb-list-item interactive description="How we reach you">Notifications</bb-list-item>
        <bb-list-item description="Shown in the app only"
          >Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch
        ></bb-list-item>
      </bb-list>
    </div>`,
};

export const States = {
  render: () =>
    html`<div style=${row}>
      <bb-list label="Settings">
        <bb-list-item href="#profile" description="Name, picture and address" current
          >Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item
        >
        <bb-list-item interactive disabled description="How we reach you"
          >Notifications</bb-list-item
        >
        <bb-list-item description="Shown in the app only"
          >Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch
        ></bb-list-item>
      </bb-list>
    </div>`,
};

export const Sizes = {
  render: () =>
    html`<div style=${row}>
      <bb-list label="Settings">
        <bb-list-item href="#profile" description="Name, picture and address" current
          >Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item
        >
        <bb-list-item interactive description="How we reach you">Notifications</bb-list-item>
        <bb-list-item description="Shown in the app only"
          >Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch
        ></bb-list-item>
      </bb-list>
    </div>`,
};

export const Motion = {
  render: () =>
    html`<div style=${row}>
      <bb-list label="Settings">
        <bb-list-item href="#profile" description="Name, picture and address" current
          >Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item
        >
        <bb-list-item interactive description="How we reach you">Notifications</bb-list-item>
        <bb-list-item description="Shown in the app only"
          >Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch
        ></bb-list-item>
      </bb-list>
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
            <bb-list label="Settings">
              <bb-list-item href="#profile" description="Name, picture and address" current
                >Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item
              >
              <bb-list-item interactive description="How we reach you">Notifications</bb-list-item>
              <bb-list-item description="Shown in the app only"
                >Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch
              ></bb-list-item>
            </bb-list>
          </div>`,
      )}
    </div>`,
};

export const Playground = {
  args: { plain: false },
  argTypes: { plain: { control: 'boolean' } },
  render: (args: Record<string, unknown>) =>
    html`<bb-list ?plain=${args['plain'] as boolean} label="Settings">
      <bb-list-item href="#profile" description="Name, picture and address" current
        >Profile<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item
      >
      <bb-list-item interactive description="How we reach you">Notifications</bb-list-item>
      <bb-list-item description="Shown in the app only"
        >Language<bb-switch slot="end" aria-label="Follow the system"></bb-switch
      ></bb-list-item>
    </bb-list>`,
};
